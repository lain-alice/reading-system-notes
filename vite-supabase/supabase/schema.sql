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
--
-- 테이블 이름이 reading_ 으로 시작하는 이유: 무료 플랜의 활성 프로젝트가 2개까지라
-- monthly-bills 프로젝트 하나를 다른 앱(bills, hobby_*)과 같이 쓰기 때문입니다.
-- 로그인 계정도 그 앱들과 공유됩니다.
-- =====================================================================

-- ---------- 1. 책 (노션 Book DB) ----------
create table if not exists reading_books (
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
create table if not exists reading_tasks (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users on delete cascade,
  book_id     uuid not null references reading_books(id) on delete cascade,   -- 책이 지워지면 작업도 삭제
  name        text not null default '',
  status      text not null default '할 일' check (status in ('할 일','진행중','완료','중단')),
  start_date  date,
  end_date    date,
  memo        text not null default '',
  created_at  timestamptz not null default now()
);

-- ---------- 3. 리뷰 / 4. 밑줄 / 5. 일기 ----------
create table if not exists reading_reviews (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users on delete cascade,
  book_id     uuid not null references reading_books(id) on delete cascade,
  title       text not null default '',
  rating      smallint not null default 0 check (rating between 0 and 5),
  date        date not null default current_date,
  body        text not null default '',
  created_at  timestamptz not null default now()
);

create table if not exists reading_quotes (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users on delete cascade,
  book_id     uuid not null references reading_books(id) on delete cascade,
  text        text not null,
  page        text not null default '',
  memo        text not null default '',
  date        date not null default current_date,
  created_at  timestamptz not null default now()
);

create table if not exists reading_journal (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users on delete cascade,
  book_id     uuid not null references reading_books(id) on delete cascade,
  date        date not null default current_date,
  part        text not null default '',
  feeling     text not null default '',
  created_at  timestamptz not null default now()
);

-- ---------- 6. RLS와 권한: 로그인한 사람이 내 행만 읽고 쓸 수 있게 ----------
-- RLS를 켜면 정책이 허락한 행 말고는 아무것도 보이지 않습니다(기본 거부).
-- auth.uid() = 요청을 보낸 로그인 사용자의 id. (select ...) 로 감싸면 행마다가 아니라 한 번만 계산합니다.
-- 다섯 테이블에 같은 설정을 반복해서 거는 대신 DO 블록의 반복문으로 처리합니다.
do $$
declare t text;
begin
  foreach t in array array['reading_books','reading_tasks','reading_reviews','reading_quotes','reading_journal'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists "own rows" on %I', t);
    execute format(
      'create policy "own rows" on %I for all to authenticated
         using ((select auth.uid()) = user_id)          -- 읽기/수정/삭제할 수 있는 행
         with check ((select auth.uid()) = user_id)',   -- 새로 쓰는 행도 내 것이어야 함
      t);
    -- 로그인하지 않은 요청(anon)은 테이블에 아예 접근하지 못하게 함
    execute format('revoke all on %I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on %I to authenticated', t);
    -- ---------- 7. 인덱스: user_id(RLS)와 book_id 로 자주 찾으므로 ----------
    execute format('create index if not exists %I on %I (user_id)', t || '_user_id_idx', t);
    if t <> 'reading_books' then
      execute format('create index if not exists %I on %I (book_id)', t || '_book_id_idx', t);
    end if;
  end loop;
end $$;
