/* =====================================================================
   types.ts — 데이터 모양(타입) 정의. 두 프로젝트가 똑같이 씁니다.

   노션 Reading System의 데이터베이스 5개를 그대로 옮겼습니다.
     Book DB          → Book
     Reading Task DB  → Task      (book_id 로 책과 연결 = 노션의 "관계" 속성)
     Reviews DB       → Review
     Quotes DB        → Quote
     Journal DB       → Journal

   TypeScript의 타입은 "이 객체에는 이런 필드가 이런 형태로 있다"는 약속입니다.
   실행 결과에는 영향이 없고, 코드를 쓸 때 오타·누락을 에디터가 잡아 줍니다.
   필드 이름은 DB 컬럼 이름과 똑같이 snake_case 로 맞췄습니다.
   (DB에서 꺼낸 행을 변환 없이 그대로 이 타입으로 쓰기 위해서)
   ===================================================================== */

/** 책 상태. 노션 Book DB의 "상태" 선택 옵션과 같은 값들 */
export const BOOK_STATUSES = ["위시리스트", "대여중", "소장", "반납완료", "정리함"] as const;
// `as const` 는 배열을 "이 다섯 글자 그대로"로 고정합니다. 덕분에 아래처럼
// 배열에서 유니언 타입('위시리스트' | '대여중' | ...)을 뽑아낼 수 있습니다.
export type BookStatus = (typeof BOOK_STATUSES)[number];

/** 읽기 작업 상태. 노션 Reading Task DB의 "상태" */
export const TASK_STATUSES = ["할 일", "진행중", "완료", "중단"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export interface Book {
  id: string;
  title: string;
  author: string;
  publisher: string;
  status: BookStatus;
  created_at: string;          // ISO 날짜시간 문자열, 예: "2026-09-09T20:33:02Z"
}

export interface Task {
  id: string;
  book_id: string;             // 어느 책의 작업인지 (Book.id)
  name: string;
  status: TaskStatus;
  start_date: string | null;   // "YYYY-MM-DD" 또는 아직 없으면 null
  end_date: string | null;
  memo: string;
  created_at: string;
}

export interface Review {
  id: string;
  book_id: string;
  title: string;               // 한 줄 평
  rating: number;              // 0~5, 0이면 별점 없음
  date: string;
  body: string;
  created_at: string;
}

export interface Quote {
  id: string;
  book_id: string;
  text: string;                // 인용문
  page: string;                // "p.123" 처럼 자유 입력이라 문자열
  memo: string;
  date: string;
  created_at: string;
}

export interface Journal {
  id: string;
  book_id: string;
  date: string;
  part: string;                // 읽은 부분
  feeling: string;             // 오늘 느낀 점
  created_at: string;
}

/** 화면에서 한꺼번에 쓰는 전체 데이터 묶음 */
export interface Library {
  books: Book[];
  tasks: Task[];
  reviews: Review[];
  quotes: Quote[];
  journal: Journal[];
}

/**
 * 일기·밑줄·리뷰를 한 목록(타임라인)에 섞어 보여줄 때 쓰는 타입.
 * `kind` 필드로 어떤 종류인지 구분합니다. 이런 형태를
 * "구별된 유니언(discriminated union)"이라고 부르는데,
 * `if (e.kind === 'quote')` 로 검사하면 그 블록 안에서 TS가
 * e 를 Quote 로 알아서 좁혀 줍니다(e.text 를 써도 오류가 나지 않음).
 */
export type Entry =
  | ({ kind: "journal" } & Journal)
  | ({ kind: "review" } & Review)
  | ({ kind: "quote" } & Quote);

export type EntryKind = Entry["kind"];

export const ENTRY_LABEL: Record<EntryKind, string> = {
  journal: "일기",
  quote: "밑줄",
  review: "리뷰",
};
