/* =====================================================================
   actions.ts — 데이터 쓰기(추가·수정·삭제)를 하는 "서버 액션"

   "use server" 를 파일 맨 위에 쓰면 이 파일의 함수들은 서버에서만 실행됩니다.
   그런데도 화면의 <form action={createBook}> 처럼 브라우저 쪽에서 바로 연결할 수 있어요.
   Next.js가 뒤에서 자동으로 해 주는 일:
     1) 폼 제출 → 2) 브라우저가 서버로 POST 요청 → 3) 이 함수 실행(FormData 전달)
     4) revalidatePath 로 "이 페이지 데이터가 바뀌었다"고 알림 → 5) 새 화면을 받아 갱신
   즉 /api/books 같은 API 주소를 직접 만들지 않아도 됩니다.

   ※ 비교 포인트: Vite 버전에서는 브라우저가 supabase-js 로 DB에 직접 요청하고,
     권한은 DB의 RLS가 지켰습니다. 여기서는 브라우저가 DB에 절대 직접 닿지 않고
     항상 이 서버 함수를 거칩니다. 그래서 입력값 검사도 여기서 합니다.
   ===================================================================== */
"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import { db } from "@/lib/db";
import { BOOK_STATUSES, TASK_STATUSES, type BookStatus, type EntryKind, type Task, type TaskStatus } from "@/shared/types";
import { isClosed, isReversed, today } from "@/shared/logic";

/** FormData 에서 문자열 하나 꺼내기(없으면 ""). 서버로 오는 값은 항상 의심하고 정리합니다. */
const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

/** 데이터가 바뀐 뒤 모든 페이지의 캐시를 비워 새 데이터로 다시 그리게 함 */
const refresh = () => revalidatePath("/", "layout");

/* ---------- 책 ---------- */
export async function createBook(formData: FormData) {
  const title = str(formData, "title");
  if (!title) return;                                         // 제목은 필수
  const status = str(formData, "status") as BookStatus;
  const id = randomUUID();
  // ? 자리에 값이 들어가는 "매개변수 바인딩". 문자열을 SQL에 직접 이어 붙이면
  // SQL 인젝션 공격에 뚫리므로, 사용자 입력은 항상 이렇게 넘깁니다.
  db.prepare("insert into books (id, title, author, publisher, status) values (?, ?, ?, ?, ?)").run(
    id, title, str(formData, "author"), str(formData, "publisher"),
    BOOK_STATUSES.includes(status) ? status : "소장",
  );
  refresh();
  // 서버에서 "이 주소로 이동하라"고 응답. replace: 뒤로 가기를 눌러도 다 쓴 입력 폼으로 돌아가지 않게 함
  redirect(`/books/${id}`, RedirectType.replace);
}

// .bind(null, bookId) 로 미리 채운 인자가 앞에 오고, 폼 데이터는 마지막 인자로 들어옵니다.
export async function updateBookStatus(bookId: string, formData: FormData) {
  const status = str(formData, "status") as BookStatus;
  if (!BOOK_STATUSES.includes(status)) return;
  db.prepare("update books set status = ? where id = ?").run(status, bookId);
  refresh();
}

export async function deleteBook(bookId: string) {
  // schema.sql 의 on delete cascade 로 작업·기록도 함께 지워집니다(foreign_keys = ON 필요)
  db.prepare("delete from books where id = ?").run(bookId);
  refresh();
  redirect("/library");
}

/* ---------- 읽기 작업 ---------- */
export async function addTask(bookId: string) {
  const book = db.prepare("select title from books where id = ?").get(bookId) as { title: string } | undefined;
  if (!book) return;
  db.prepare("insert into tasks (id, book_id, name) values (?, ?, ?)").run(randomUUID(), bookId, `${book.title} 읽기`);
  refresh();
}

/** 노션의 읽기 시작/완료/그만 읽기 버튼. 상태에 맞춰 날짜를 오늘로 채웁니다. */
export async function moveTask(taskId: string, status: TaskStatus) {
  if (!TASK_STATUSES.includes(status)) return;
  const d = today();
  if (status === "진행중") {
    // 처음 시작이면 시작일을 오늘로, 되돌리는 경우 종료일을 비움
    db.prepare("update tasks set status = ?, start_date = coalesce(start_date, ?), end_date = null where id = ?").run(status, d, taskId);
  } else if (status === "완료" || status === "중단") {
    db.prepare("update tasks set status = ?, end_date = ? where id = ?").run(status, d, taskId);
  } else {
    // "읽기 전으로": 아직 시작하지 않은 상태이므로 날짜도 함께 비움
    db.prepare("update tasks set status = ?, start_date = null, end_date = null where id = ?").run(status, taskId);
  }
  refresh();
}

/** 시작일·완료일 직접 수정. 화면에서 이미 검사하지만, 서버로 오는 값은 여기서 한 번 더 확인합니다. */
export async function updateTaskDates(taskId: string, formData: FormData) {
  const task = db.prepare("select * from tasks where id = ?").get(taskId) as Task | undefined;
  if (!task || task.status === "할 일") return;
  const closed = isClosed(task);
  const start = str(formData, "start_date") || null;          // 빈 칸은 null 로 저장
  const end = closed ? str(formData, "end_date") || null : null;
  const valid = (d: string | null) => d === null || /^\d{4}-\d{2}-\d{2}$/.test(d);
  if (!valid(start) || !valid(end) || isReversed(start, end) || (!closed && !start)) return;
  db.prepare("update tasks set start_date = ?, end_date = ? where id = ?").run(start, end, taskId);
  refresh();
}

/* ---------- 일기·밑줄·리뷰 ----------
   종류마다 테이블과 컬럼이 달라서, 종류별 "어떤 컬럼을 폼의 어떤 칸에서 가져올지" 표를 둡니다.
   테이블·컬럼 이름은 이 표에 있는 값만 쓰므로 사용자가 SQL을 바꿔 넣을 수 없습니다. */
const ENTRY: Record<EntryKind, { table: string; cols: string[] }> = {
  journal: { table: "journal", cols: ["date", "part", "feeling"] },
  quote: { table: "quotes", cols: ["date", "page", "text", "memo"] },
  review: { table: "reviews", cols: ["date", "title", "rating", "body"] },
};

export async function addEntry(kind: EntryKind, bookId: string, formData: FormData) {
  const spec = ENTRY[kind];
  if (!spec) return;
  if (kind === "quote" && !str(formData, "text")) return;     // 인용문은 필수
  const values = spec.cols.map((c) => {
    if (c === "rating") return Math.min(5, Math.max(0, Number(str(formData, c)) || 0));
    if (c === "date") return str(formData, c) || today();
    return str(formData, c);
  });
  const cols = ["id", "book_id", ...spec.cols];
  const sql = `insert into ${spec.table} (${cols.join(", ")}) values (${cols.map(() => "?").join(", ")})`;
  db.prepare(sql).run(randomUUID(), bookId, ...values);
  refresh();
}

export async function deleteEntry(kind: EntryKind, id: string) {
  const spec = ENTRY[kind];
  if (!spec) return;
  db.prepare(`delete from ${spec.table} where id = ?`).run(id);
  refresh();
}
