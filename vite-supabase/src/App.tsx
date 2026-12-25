/* =====================================================================
   App.tsx — 로그인 확인 + 주소(URL)별 화면 연결(라우팅)

   SPA의 라우팅: 서버에 새 페이지를 요청하지 않고, 브라우저 안에서
   주소가 바뀌면 React Router가 그 주소에 맞는 컴포넌트로 바꿔 그립니다.
     /            → Dashboard
     /library     → Library
     /books/new   → NewBook
     /books/:id   → BookDetail  (:id 자리의 값은 useParams()로 꺼냄)
     /notes       → Notes

   ※ 비교 포인트: Next.js에서는 이 표를 코드로 쓰지 않고
     app/ 폴더 구조(app/library/page.tsx 등)가 곧 주소가 됩니다.
   ===================================================================== */
import { useEffect, useState } from "react";
import { createBrowserRouter, RouterProvider } from "react-router";
import type { Session } from "@supabase/supabase-js";
import { isConfigured, supabase } from "./lib/supabase";
import { LibraryProvider } from "./lib/LibraryContext";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Library from "./pages/Library";
import NewBook from "./pages/NewBook";
import BookDetail from "./pages/BookDetail";
import Notes from "./pages/Notes";
import Login from "./pages/Login";
import { ui } from "./shared/ui";

// 주소 ↔ 컴포넌트 표. Layout 이 공통 머리글을 그리고, children 이 그 아래(<Outlet/>)에 들어감
const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: "library", element: <Library /> },
      { path: "books/new", element: <NewBook /> }, // :id 보다 정확히 일치하는 주소가 먼저 선택됨
      { path: "books/:id", element: <BookDetail /> },
      { path: "notes", element: <Notes /> },
    ],
  },
]);

export default function App() {
  // undefined = 아직 확인 중, null = 로그인 안 됨, Session = 로그인 됨
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    if (!isConfigured) return;
    // 1) 저장된 로그인 정보가 있는지 확인
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    // 2) 이후 로그인/로그아웃이 일어나면 알려 달라고 구독
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    // useEffect 가 돌려주는 함수 = 정리(clean-up). 컴포넌트가 사라질 때 구독 해제
    return () => data.subscription.unsubscribe();
  }, []);

  if (!isConfigured) {
    return (
      <div className={ui.centerPage}>
        <div className={ui.loginBox}>
          <h1 className={ui.loginTitle}>Supabase 설정이 필요해요</h1>
          <p>
            <code>.env.example</code> 을 <code>.env</code> 로 복사하고 프로젝트 URL과 anon key를
            넣은 뒤 개발 서버를 다시 시작하세요. 자세한 순서는 README에 있어요.
          </p>
        </div>
      </div>
    );
  }
  if (session === undefined) return <div className={`${ui.centerPage} text-gray`}>불러오는 중…</div>;
  if (session === null) return <Login />;

  // 로그인한 사람에게만 데이터 보관함과 라우터를 보여줌
  return (
    <LibraryProvider>
      <RouterProvider router={router} />
    </LibraryProvider>
  );
}
