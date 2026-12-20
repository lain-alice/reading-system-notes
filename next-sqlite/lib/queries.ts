/* =====================================================================
   queries.ts — 읽기 전용 SQL (서버 전용)

   ※ 비교 포인트: Vite 버전의 fetchLibrary()(src/lib/api.ts)와 하는 일이 같습니다.
     - Vite:  브라우저 → (HTTP) → Supabase → Postgres.  await 필요, 네트워크 왕복 5번
     - Next:  서버 컴포넌트 → 같은 컴퓨터의 SQLite 파일.  better-sqlite3 는 동기 API라 await 도 필요 없음
   ===================================================================== */
import "server-only";
import { db } from "./db";
import type { Book, Journal, Library, Quote, Review, Task } from "@/shared/types";

export function getLibrary(): Library {
  // db.prepare(SQL) 로 문장을 준비하고 .all() 로 모든 행을 배열로 받습니다.
  // 결과 행의 키가 컬럼 이름이라 shared/types.ts 의 타입과 그대로 맞습니다.
  return {
    books: db.prepare("select * from books order by created_at desc").all() as Book[],
    tasks: db.prepare("select * from tasks order by created_at desc").all() as Task[],
    reviews: db.prepare("select * from reviews").all() as Review[],
    quotes: db.prepare("select * from quotes").all() as Quote[],
    journal: db.prepare("select * from journal").all() as Journal[],
  };
}
