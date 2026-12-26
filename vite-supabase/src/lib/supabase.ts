/* =====================================================================
   supabase.ts — Supabase 클라이언트를 한 번만 만들어 앱 전체에서 같이 씁니다.

   이 클라이언트가 하는 일
   - supabase.from('reading_books').select() 같은 호출을 HTTP 요청으로 바꿔 Supabase에 보냄
   - 로그인 상태(토큰)를 localStorage에 저장하고 요청마다 자동으로 붙임
     → DB의 RLS 정책이 그 토큰으로 "누구의 요청인지" 알아냄
   ===================================================================== */
import { createClient } from "@supabase/supabase-js";

// import.meta.env: Vite가 .env 파일의 VITE_ 변수들을 빌드 때 코드에 넣어 줍니다.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** .env 를 아직 만들지 않았으면 false → App에서 설정 안내 화면을 보여줌 */
export const isConfigured = Boolean(url && key);

// 설정이 없을 때도 import 자체가 터지지 않도록 가짜 주소로 만들어 둡니다(실제로 호출하지 않음).
export const supabase = createClient(url ?? "http://localhost", key ?? "missing-key");
