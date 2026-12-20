/* =====================================================================
   db.ts — SQLite 연결 (서버 전용)

   이 파일은 Node.js(서버)에서만 실행됩니다. 맨 위의 import "server-only" 는
   실수로 브라우저용 코드(클라이언트 컴포넌트)에서 이 파일을 불러오면
   빌드 단계에서 오류를 내 줍니다. DB 파일 경로나 SQL이 브라우저로 새지 않게 하는 안전장치입니다.
   ===================================================================== */
import "server-only";
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

// DB 파일 위치. 환경변수로 바꿀 수 있고, 기본은 프로젝트의 data/reading.db
const FILE = process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "reading.db");

function open() {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });   // data/ 폴더가 없으면 만듦
  const db = new Database(FILE);
  db.pragma("journal_mode = WAL");   // 읽기와 쓰기가 서로 덜 막히게 하는 SQLite 모드
  db.pragma("foreign_keys = ON");    // SQLite는 기본값이 OFF! 켜야 on delete cascade 가 동작
  db.exec(fs.readFileSync(path.join(process.cwd(), "db", "schema.sql"), "utf8"));  // 테이블 준비
  return db;
}

/*
  개발 모드(next dev)에서는 파일을 저장할 때마다 모듈이 다시 실행됩니다.
  그때마다 DB를 새로 열면 연결이 쌓이므로, globalThis(프로세스 전체에서 하나뿐인 객체)에
  한 번 연 연결을 보관해 두고 재사용합니다. 흔히 쓰는 "싱글턴" 패턴입니다.
*/
const g = globalThis as unknown as { __readingDb?: Database.Database };
export const db = g.__readingDb ?? (g.__readingDb = open());
