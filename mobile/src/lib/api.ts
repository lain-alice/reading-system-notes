/* =====================================================================
   api.ts — 데이터 읽기/쓰기 함수 모음. 웹(vite-supabase)의 api.ts 와 똑같습니다.
   supabase-js 가 웹과 앱에서 같은 방식으로 동작하기 때문에 한 줄도 고칠 필요가 없었습니다.

   화면 컴포넌트는 Supabase를 직접 부르지 않고 이 파일의 함수만 씁니다.
   이렇게 "데이터 접근 계층"을 한 파일에 모아 두면, 나중에 저장소를 바꿀 때
   (예: Supabase → 자체 Node 서버) 이 파일만 고치면 됩니다.

   ※ 비교 포인트: Next.js 버전에서는 같은 역할을 lib/queries.ts(읽기)와
     app/actions.ts(쓰기)가 하는데, 그쪽은 "서버에서" 실행됩니다.
     여기 함수들은 전부 "브라우저에서" 실행되어 Supabase로 HTTP 요청을 보냅니다.
   ===================================================================== */
import { supabase } from "./supabase";
import type { Book, EntryKind, Journal, Library, Quote, Review, Task } from "../shared/types";

/** Supabase 응답은 { data, error } 모양. error 가 있으면 예외로 바꿔 호출한 쪽의 catch로 보냄 */
function unwrap<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

/* ---------- 읽기 ----------
   개인 독서 기록은 많아야 수백~수천 행이라, 다섯 테이블을 한 번에 다 가져와
   화면에서 계산합니다(shared/logic.ts). 단순함을 택한 설계이고,
   데이터가 아주 커지면 화면별로 필요한 것만 가져오도록 바꾸면 됩니다. */
export async function fetchLibrary(): Promise<Library> {
  // Promise.all: 다섯 요청을 동시에 보내고 모두 끝날 때까지 기다림(차례로 보내면 5배 느림)
  const [books, tasks, reviews, quotes, journal] = await Promise.all([
    supabase.from("reading_books").select("*").order("created_at", { ascending: false }),
    supabase.from("reading_tasks").select("*").order("created_at", { ascending: false }),
    supabase.from("reading_reviews").select("*"),
    supabase.from("reading_quotes").select("*"),
    supabase.from("reading_journal").select("*"),
  ]);
  // RLS 덕분에 where user_id = ... 를 쓰지 않아도 내 행만 돌아옵니다.
  return {
    books: unwrap(books) as Book[],
    tasks: unwrap(tasks) as Task[],
    reviews: unwrap(reviews) as Review[],
    quotes: unwrap(quotes) as Quote[],
    journal: unwrap(journal) as Journal[],
  };
}

/* ---------- 책 ---------- */
// Pick<Book, ...>: Book 타입에서 일부 필드만 고른 새 타입. id·created_at·user_id는 DB가 채움.
export type BookInput = Pick<Book, "title" | "author" | "publisher" | "status">;

export async function addBook(input: BookInput): Promise<Book> {
  // .select().single(): 방금 넣은 행을 돌려받음(새 id를 알아야 상세 페이지로 이동 가능)
  return unwrap(await supabase.from("reading_books").insert(input).select().single()) as Book;
}

export async function updateBook(id: string, patch: Partial<BookInput>) {
  unwrap(await supabase.from("reading_books").update(patch).eq("id", id));
}

export async function deleteBook(id: string) {
  // 연결된 작업·기록은 schema.sql 의 "on delete cascade" 때문에 DB가 함께 지웁니다.
  unwrap(await supabase.from("reading_books").delete().eq("id", id));
}

/* ---------- 읽기 작업 ---------- */
export async function addTask(bookId: string, name: string) {
  unwrap(await supabase.from("reading_tasks").insert({ book_id: bookId, name }));
}

export async function updateTask(id: string, patch: Partial<Pick<Task, "status" | "start_date" | "end_date">>) {
  unwrap(await supabase.from("reading_tasks").update(patch).eq("id", id));
}

export async function deleteTask(id: string) {
  unwrap(await supabase.from("reading_tasks").delete().eq("id", id));
}

/* ---------- 일기·밑줄·리뷰 ----------
   세 종류가 테이블만 다르고 다루는 방식은 같아서, kind → 테이블 이름 표를 두고 함수 하나로 처리 */
const TABLE: Record<EntryKind, string> = { journal: "reading_journal", quote: "reading_quotes", review: "reading_reviews" };

export async function addEntry(kind: EntryKind, values: Record<string, string | number>) {
  unwrap(await supabase.from(TABLE[kind]).insert(values));
}

export async function deleteEntry(kind: EntryKind, id: string) {
  unwrap(await supabase.from(TABLE[kind]).delete().eq("id", id));
}
