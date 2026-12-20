-- =====================================================================
-- schema.sql — SQLite 테이블 정의 (Next.js 버전)
--
-- SQLite는 "파일 하나가 DB"입니다. 별도 DB 서버 없이 data/reading.db 파일에 저장됩니다.
-- 이 파일은 lib/db.ts 가 서버 시작 때 자동으로 실행합니다(if not exists 라서 여러 번 실행해도 안전).
--
-- Supabase 버전(vite-supabase/supabase/schema.sql)과 비교해 보세요.
--  - user_id 가 없습니다: 내 컴퓨터에서 나 혼자 쓰는 앱이라 로그인/사용자 구분이 필요 없음
--  - uuid 대신 TEXT: SQLite에는 uuid 타입이 없어서 Node.js 쪽에서 만든 id 문자열을 저장
--  - 날짜도 TEXT("2026-09-05"): SQLite는 날짜 전용 타입이 없고 문자열로 저장하는 것이 관례
--  - RLS 같은 권한 규칙이 없습니다: 브라우저는 DB에 직접 닿지 않고, 항상 Next.js 서버를 거치기 때문
-- =====================================================================

create table if not exists books (
  id          text primary key,
  title       text not null,
  author      text not null default '',
  publisher   text not null default '',
  status      text not null default '소장'
              check (status in ('위시리스트','대여중','소장','반납완료','정리함')),
  created_at  text not null default (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

create table if not exists tasks (
  id          text primary key,
  book_id     text not null references books(id) on delete cascade,  -- 책 삭제 시 함께 삭제
  name        text not null default '',
  status      text not null default '할 일' check (status in ('할 일','진행중','완료','중단')),
  start_date  text,
  end_date    text,
  memo        text not null default '',
  created_at  text not null default (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

create table if not exists reviews (
  id          text primary key,
  book_id     text not null references books(id) on delete cascade,
  title       text not null default '',
  rating      integer not null default 0 check (rating between 0 and 5),
  date        text not null,
  body        text not null default '',
  created_at  text not null default (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

create table if not exists quotes (
  id          text primary key,
  book_id     text not null references books(id) on delete cascade,
  text        text not null,
  page        text not null default '',
  memo        text not null default '',
  date        text not null,
  created_at  text not null default (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

create table if not exists journal (
  id          text primary key,
  book_id     text not null references books(id) on delete cascade,
  date        text not null,
  part        text not null default '',
  feeling     text not null default '',
  created_at  text not null default (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

create index if not exists tasks_book_idx   on tasks(book_id);
create index if not exists reviews_book_idx on reviews(book_id);
create index if not exists quotes_book_idx  on quotes(book_id);
create index if not exists journal_book_idx on journal(book_id);
