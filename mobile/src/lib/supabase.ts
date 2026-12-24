/* =====================================================================
   supabase.ts — Supabase 클라이언트 (웹 버전의 같은 이름 파일과 비교해 보세요)

   ※ 웹과 다른 점
   1) 로그인 저장 위치: 휴대폰 앱에는 localStorage 가 없어서 AsyncStorage 를 씁니다.
      앱마다 분리된 저장 공간이라 다른 앱은 읽을 수 없습니다.
   2) detectSessionInUrl: 주소창이 없으니 주소에서 로그인 정보를 찾는 기능을 끕니다.
   3) 토큰 갱신: 앱이 화면에 보일 때만 하도록 직접 켜고 끕니다(배터리 절약).
   ===================================================================== */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { AppState } from "react-native";

// process.env.EXPO_PUBLIC_… 은 빌드할 때 실제 값으로 바뀌므로, 반드시 전체 이름을 그대로 써야 합니다.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

/** .env 를 아직 만들지 않았으면 false → _layout.tsx 에서 안내 화면을 보여줌 */
export const isConfigured = Boolean(url && key);

export const supabase = createClient(url ?? "http://localhost", key ?? "missing-key", {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
});

// AppState: 앱이 화면에 보이는지(active) 뒤로 갔는지(background) 알려 줌
AppState.addEventListener("change", (state) => {
  if (state === "active") void supabase.auth.startAutoRefresh();
  else void supabase.auth.stopAutoRefresh();
});
