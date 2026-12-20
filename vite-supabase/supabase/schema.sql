-- =====================================================================
-- schema.sql — Supabase(PostgreSQL)에 테이블을 만드는 SQL
--
-- 사용법: Supabase 대시보드 → SQL Editor → 이 파일 내용을 붙여넣고 Run.
--
-- Supabase를 쓰면 "서버 코드"를 직접 만들지 않습니다. 대신
--   1) 테이블을 만들고
--   2) RLS(Row Level Security, 행 단위 보안) 정책으로 "누가 어떤 행을 읽고 쓸 수 있는지"를
--      DB 자체에 적어 두면
-- 브라우저가 supabase-js 로 DB에 바로 요청해도 안전합니다.
-- 즉, Node.js 서버가 하던 "로그인한 사람 것만 돌려주기"를 DB가 대신합니다.
-- =====================================================================

-- ---------- 1. 책 (노션 Book DB) ----------
create table if not exists books (
  id          uuid primary key default gen_random_uuid(),   -- 고유 id를 DB가 자동 생성
  user_id     uuid not null default auth.uid()              -- 로그인한 사용자 id를 자동으로 채움
              references auth.users on delete cascade,      -- 계정이 지워지면 그 사람 책도 삭제
  title       text not null,
  author      text not null default '',
  publisher   text not null default '',
  status      text not null default '소장'
              check (status in ('위시리스트','대여중','소장','반납완료','정리함')),  -- 허용 값 제한
  created_at  timestamptz not null default now()
);

-- ---------- 2. 읽기 작업 (노션 Reading Task DB) ----------
create table if not exists tasks (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users on delete cascade,
  book_id     uuid not null references books(id) on delete cascade,   -- 책이 지워지면 작업도 삭제
  name        text not null default '',
  status      text not null default '할 일' check (status in ('할 일','진행중','완료','중단')),
  start_date  date,
  end_date    date,
  memo        text not null default '',
  created_at  timestamptz not null default now()
);

-- ---------- 3. 리뷰 / 4. 밑줄 / 5. 일기 ----------
create table if not exists reviews (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users on delete cascade,
  book_id     uuid not null references books(id) on delete cascade,
  title       text not null default '',
  rating      smallint not null default 0 check (rating between 0 and 5),
  date        date not null default current_date,
  body        text not null default '',
  created_at  timestamptz not null default now()
);

create table if not exists quotes (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users on delete cascade,
  book_id     uuid not null references books(id) on delete cascade,
  text        text not null,
  page        text not null default '',
  memo        text not null default '',
  date        date not null default current_date,
  created_at  timestamptz not null default now()
);

create table if not exists journal (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users on delete cascade,
  book_id     uuid not null references books(id) on delete cascade,
  date        date not null default current_date,
  part        text not null default '',
  feeling     text not null default '',
  created_at  timestamptz not null default now()
);

-- ---------- 6. RLS: 내 행만 읽고 쓸 수 있게 ----------
-- RLS를 켜면 정책이 허락한 행 말고는 아무것도 보이지 않습니다(기본 거부).
-- auth.uid() = 요청을 보낸 로그인 사용자의 id.
-- 다섯 테이블에 같은 정책을 반복해서 거는 대신 DO 블록의 반복문으로 처리합니다.
do $$
declare t text;
begin
  foreach t in array array['books','tasks','reviews','quotes','journal'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists "own rows" on %I', t);
    execute format(
      'create policy "own rows" on %I for all
         using (user_id = auth.uid())          -- 읽기/수정/삭제할 수 있는 행
         with check (user_id = auth.uid())',   -- 새로 쓰는 행도 내 것이어야 함
      t);
  end loop;
end $$;

-- ---------- 7. 인덱스: book_id 로 자주 찾으므로 ----------
create index if not exists tasks_book_idx   on tasks(book_id);
create index if not exists reviews_book_idx on reviews(book_id);
create index if not exists quotes_book_idx  on quotes(book_id);
create index if not exists journal_book_idx on journal(book_id);
