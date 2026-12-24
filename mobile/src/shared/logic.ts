/* =====================================================================
   logic.ts — 화면에 보여줄 값을 계산하는 "순수 함수"들. 두 프로젝트 공용.

   순수 함수 = 같은 입력이면 항상 같은 출력, 바깥 상태를 바꾸지 않는 함수.
   DB나 화면과 상관없이 데이터만 받아 계산하므로
     - Vite 앱에서는 브라우저에서,
     - Next.js 앱에서는 서버에서
   똑같이 실행할 수 있습니다. 노션의 "롤업"과 "수식" 속성이 여기에 해당합니다.
   ===================================================================== */
import type { Entry, Library, Task } from "./types";

/** 오늘 날짜를 "YYYY-MM-DD"로. toISOString()은 UTC라서 한국 시간 새벽에 하루 어긋나므로 쓰지 않습니다. */
export function today(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/** "2026-09-05" → "2026.09.05" (빈 값이면 빈 문자열) */
export function formatDate(s: string | null | undefined): string {
  return s ? s.slice(0, 10).replaceAll("-", ".") : "";
}

/** "YYYY-MM-DD"를 로컬 자정의 Date로. new Date("2026-09-05")는 UTC로 해석되어 하루 밀릴 수 있어 직접 나눕니다. */
function parseDay(s: string): Date {
  const [y, m, d] = s.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** 별점 숫자 → ★★★☆☆ */
export function stars(n: number): string {
  const r = Math.round(n);
  return "★".repeat(r) + "☆".repeat(5 - r);
}

/** 읽기 작업의 기간 표시. 시작일 없이 완료일만 있는 기록도 있어서 빈 쪽은 "?"로 보여 줍니다. */
export function taskPeriod(t: Task): string {
  if (!t.start_date && !t.end_date) return "시작 전";
  return `${formatDate(t.start_date) || "?"} → ${formatDate(t.end_date)}`;
}

/** 완료일이 시작일보다 빠르면 true. "YYYY-MM-DD"는 글자 순서가 곧 날짜 순서라 그냥 비교해도 됩니다. */
export const isReversed = (start: string | null, end: string | null) => !!start && !!end && end < start;

export const isClosed = (t: Task) => t.status === "완료" || t.status === "중단";

/** 책 한 권의 평균 별점 (노션 Book DB의 "평점(숫자)" 롤업과 같은 계산) */
export function averageRating(lib: Library, bookId: string): number {
  const rated = lib.reviews.filter((r) => r.book_id === bookId && r.rating > 0);
  if (rated.length === 0) return 0;
  return rated.reduce((sum, r) => sum + r.rating, 0) / rated.length;
}

/**
 * 대시보드의 독서 진행 보드 3칸.
 * 노션 템플릿처럼 완료·중단은 종료일이 최근 31일 이내인 것만 보여줍니다.
 * (종료일이 비어 있으면 언제 끝났는지 모르므로 그대로 보여줍니다)
 */
export function boardColumns(tasks: Task[]) {
  const now = Date.now();
  const recent = (t: Task) => !t.end_date || (now - parseDay(t.end_date).getTime()) / 86_400_000 <= 31;
  return {
    todo: tasks.filter((t) => t.status === "할 일"),
    doing: tasks.filter((t) => t.status === "진행중"),
    done: tasks
      .filter((t) => isClosed(t) && recent(t))
      .sort((a, b) => (b.end_date ?? "").localeCompare(a.end_date ?? "")),
  };
}

/** 대시보드 상단 큰 숫자 세 개 */
export function headlineFigures(lib: Library) {
  const year = String(new Date().getFullYear());
  const month = today().slice(0, 7); // "2026-12"
  return {
    reading: lib.tasks.filter((t) => t.status === "진행중").length,
    finishedThisYear: lib.tasks.filter((t) => t.status === "완료" && (t.end_date ?? "").startsWith(year)).length,
    entriesThisMonth: allEntries(lib).filter((e) => e.date.startsWith(month)).length,
  };
}

/** 일기·밑줄·리뷰를 하나의 목록으로 합쳐 최신순 정렬. bookId를 주면 그 책 것만. */
export function allEntries(lib: Library, bookId?: string): Entry[] {
  const list: Entry[] = [
    ...lib.journal.map((j) => ({ kind: "journal" as const, ...j })),
    ...lib.quotes.map((q) => ({ kind: "quote" as const, ...q })),
    ...lib.reviews.map((r) => ({ kind: "review" as const, ...r })),
  ];
  return list
    .filter((e) => !bookId || e.book_id === bookId)
    .sort((a, b) => b.date.localeCompare(a.date) || b.created_at.localeCompare(a.created_at));
}

/** id → 책 을 빠르게 찾기 위한 Map. 목록을 그릴 때 매번 find 하지 않도록. */
export function bookMap(lib: Library) {
  return new Map(lib.books.map((b) => [b.id, b]));
}
