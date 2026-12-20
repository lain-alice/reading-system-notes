/* =====================================================================
   scripts/seed.mjs — 노션에서 옮긴 기록(data/notion-seed.json)을 SQLite에 넣기
   실행: npm run seed   (여러 번 실행해도 같은 id는 덮어쓰기만 하므로 중복되지 않음)

   Next.js와 상관없는 평범한 Node.js 스크립트입니다. 서버 없이도
   better-sqlite3 로 DB 파일을 직접 열어 SQL을 실행할 수 있다는 것을 보여 줍니다.
   ===================================================================== */
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const file = process.env.DATABASE_PATH ?? path.join(root, "data", "reading.db");
fs.mkdirSync(path.dirname(file), { recursive: true });

const db = new Database(file);
db.pragma("foreign_keys = ON");
db.exec(fs.readFileSync(path.join(root, "db", "schema.sql"), "utf8"));

const seed = JSON.parse(fs.readFileSync(path.join(root, "data", "notion-seed.json"), "utf8"));

/** 객체 배열을 테이블에 넣는 함수. 컬럼 목록은 첫 행의 키에서 가져옵니다. */
function upsert(table, rows) {
  if (!rows.length) return 0;
  const cols = Object.keys(rows[0]);
  // "insert or replace": 같은 id가 있으면 바꾸고, 없으면 새로 넣음
  // @title 처럼 이름 붙은 자리표시자를 쓰면 객체를 그대로 넘길 수 있습니다.
  const stmt = db.prepare(`insert or replace into ${table} (${cols.join(",")}) values (${cols.map((c) => "@" + c).join(",")})`);
  for (const r of rows) stmt.run(r);
  return rows.length;
}

// transaction: 전부 성공하거나, 하나라도 실패하면 전부 취소. 반쯤 들어간 상태를 막음
const run = db.transaction(() => {
  // 순서 중요: tasks 가 books 를 참조하므로 books 를 먼저
  for (const t of ["books", "tasks", "reviews", "quotes", "journal"]) {
    console.log(`${t}: ${upsert(t, seed[t] ?? [])}개`);
  }
});
run();
console.log("완료 →", file);
