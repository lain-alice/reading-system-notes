-- =====================================================================
-- notion-seed.sql — 노션에서 옮긴 기록을 Supabase에 넣기
--
-- 순서: ① 앱에서 먼저 가입·로그인해 계정을 만든다
--       ② Supabase 대시보드 → SQL Editor 에서 이 파일을 실행
-- 아래의 이메일을 내 가입 이메일로 바꾸세요. 그 계정의 user_id 로 행이 들어갑니다.
-- (SQL Editor 는 관리자 권한으로 실행되어 RLS를 거치지 않으므로 user_id 를 직접 지정합니다)
-- on conflict (id) do nothing: 두 번 실행해도 중복으로 들어가지 않음
-- =====================================================================
do $$
declare uid uuid := (select id from auth.users where email = '내-가입-이메일@example.com');
begin
  if uid is null then raise exception '해당 이메일로 가입한 사용자가 없어요'; end if;
  insert into reading_books (user_id, id, title, author, publisher, status, created_at) values (uid, '3d6dfcd6-c10a-8086-ab0a-d61d72f5a150', '우리가 빛의 속도로 갈 수 없다면', '김초엽', '', '대여중', '2026-09-09T20:33:02Z') on conflict (id) do nothing;
  insert into reading_books (user_id, id, title, author, publisher, status, created_at) values (uid, '3d6dfcd6-c10a-8086-ab0a-d61d72f5a150', '우리가 빛의 속도로 갈 수 없다면', '김초엽', '', '대여중', '2026-09-09T20:33:02Z') on conflict (id) do nothing;
  insert into reading_books (user_id, id, title, author, publisher, status, created_at) values (uid, '3d6dfcd6-c10a-8026-b129-d4a46f6a5006', '살육에 이르는 병', '아비코 다케마루', '', '소장', '2026-09-09T20:31:46Z') on conflict (id) do nothing;
  insert into reading_books (user_id, id, title, author, publisher, status, created_at) values (uid, '3d6dfcd6-c10a-8020-9c00-edd5030552fa', '명탐정의 창자', '시라이 도모유키', '', '소장', '2026-09-09T20:30:55Z') on conflict (id) do nothing;
  insert into reading_books (user_id, id, title, author, publisher, status, created_at) values (uid, '3d6dfcd6-c10a-8037-b296-f2e501c8919a', '엘리펀트 헤드', '시라이 도모유키', '', '소장', '2026-09-09T20:22:42Z') on conflict (id) do nothing;
  insert into reading_books (user_id, id, title, author, publisher, status, created_at) values (uid, '3bcdfcd6-c10a-8040-a914-e5c56a9e1379', '도쿄 킷사텐 여행 : 존 레넌에서 하루키까지 예술가들의 문화 살롱', '최민지', '', '반납완료', '2026-08-14T12:37:15Z') on conflict (id) do nothing;
  insert into reading_books (user_id, id, title, author, publisher, status, created_at) values (uid, '3bcdfcd6-c10a-80b5-a435-c573a890efd4', '이세계 피크닉', '미야자와 이오리', '', '소장', '2026-08-14T12:24:26Z') on conflict (id) do nothing;
  insert into reading_tasks (user_id, id, book_id, name, status, start_date, end_date, memo, created_at) values (uid, '3bcdfcd6-c10a-80f1-81f2-d6fad4bac2c9', '3bcdfcd6-c10a-8040-a914-e5c56a9e1379', '도쿄 킷사텐 여행 : 존 레넌에서 하루키까지 예술가들의 문화 살롱 읽기', '중단', '2026-08-15', null, '', '2026-08-14T12:38:09Z') on conflict (id) do nothing;
  insert into reading_tasks (user_id, id, book_id, name, status, start_date, end_date, memo, created_at) values (uid, '3bcdfcd6-c10a-80f3-ada1-f05cc3374fe0', '3bcdfcd6-c10a-80b5-a435-c573a890efd4', '이세계 피크닉 읽기', '진행중', '2026-08-14', null, '', '2026-08-14T12:31:04Z') on conflict (id) do nothing;
  insert into reading_tasks (user_id, id, book_id, name, status, start_date, end_date, memo, created_at) values (uid, '3bedfcd6-c10a-80d5-b641-f2d686c7f5ab', '3d6dfcd6-c10a-8026-b129-d4a46f6a5006', '살육에 이르는 병 읽기', '완료', '2026-08-01', null, '', '2026-08-16T01:29:03Z') on conflict (id) do nothing;
  insert into reading_tasks (user_id, id, book_id, name, status, start_date, end_date, memo, created_at) values (uid, '3d6dfcd6-c10a-8009-9907-dd87804241c1', '3d6dfcd6-c10a-8020-9c00-edd5030552fa', '명탐정의 창자 읽기', '완료', '2026-09-05', '2026-09-05', '', '2026-09-09T20:34:33Z') on conflict (id) do nothing;
  insert into reading_tasks (user_id, id, book_id, name, status, start_date, end_date, memo, created_at) values (uid, '3d6dfcd6-c10a-8065-ab6b-c871b2b485b6', '3d6dfcd6-c10a-8037-b296-f2e501c8919a', '엘리펀트 헤드 읽기', '완료', '2026-08-29', '2026-08-29', '', '2026-09-09T20:33:35Z') on conflict (id) do nothing;
  insert into reading_tasks (user_id, id, book_id, name, status, start_date, end_date, memo, created_at) values (uid, '3d6dfcd6-c10a-80c1-95c5-c650a11379a3', '3d6dfcd6-c10a-8086-ab0a-d61d72f5a150', '우리가 빛의 속도로 갈 수 없다면 읽기', '진행중', '2026-09-10', null, '', '2026-09-09T20:36:19Z') on conflict (id) do nothing;
end $$;
