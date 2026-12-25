/* =====================================================================
   app/_layout.tsx — 앱의 시작점. 웹 버전의 App.tsx 에 해당

   Expo Router 는 Next.js 처럼 "폴더 구조 = 화면 주소"입니다.
     app/_layout.tsx          모든 화면을 감싸는 틀 (이 파일)
     app/(tabs)/_layout.tsx   아래쪽 탭 메뉴. 괄호 폴더 이름은 주소에 들어가지 않음
     app/(tabs)/index.tsx     → /          대시보드
     app/(tabs)/library.tsx   → /library   서재
     app/(tabs)/notes.tsx     → /notes     기록
     app/books/new.tsx        → /books/new 새 책 추가
     app/books/[id].tsx       → /books/아무id   책 상세
   ===================================================================== */
import { Newsreader_600SemiBold, useFonts } from "@expo-google-fonts/newsreader";
import type { Session } from "@supabase/supabase-js";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Login from "@/components/Login";
import { Screen, T, Wordmark } from "@/components/ui";
import { LibraryProvider } from "@/lib/LibraryContext";
import { isConfigured, supabase } from "@/lib/supabase";
import { useColors } from "@/theme";

// 글꼴과 로그인 확인이 끝날 때까지 시작 화면(책 그림)을 계속 보여 줌
void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const c = useColors();
  const [fontsLoaded, fontError] = useFonts({ Newsreader_600SemiBold });
  // undefined = 확인 중, null = 로그인 안 됨, Session = 로그인 됨
  const [session, setSession] = useState<Session | null | undefined>(isConfigured ? undefined : null);

  useEffect(() => {
    if (!isConfigured) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session), () => setSession(null));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const ready = (fontsLoaded || fontError !== null) && session !== undefined;
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      {!isConfigured ? <NeedsConfig /> : !session ? <Login /> : (
        // key: 다른 계정으로 로그인하면 보관함을 새로 만들어 이전 사람의 기록이 남지 않게 함
        <LibraryProvider key={session.user.id}>
          {/* Stack: 화면을 카드처럼 쌓는 이동 방식. 아이폰의 밀어서 뒤로 가기, 안드로이드 뒤로 버튼이 자동으로 됨 */}
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.paper } }} />
        </LibraryProvider>
      )}
    </SafeAreaProvider>
  );
}

function NeedsConfig() {
  return (
    <Screen>
      <View style={{ padding: 24, gap: 16 }}>
        <Wordmark size={32} />
        <T>.env.example 을 .env 로 복사해 Supabase 주소와 키를 넣은 뒤, 개발 서버를 끄고 다시 시작하세요.</T>
      </View>
    </Screen>
  );
}
