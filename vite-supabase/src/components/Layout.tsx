/* =====================================================================
   Layout.tsx — 모든 페이지에 공통인 머리글(워드마크 + 내비게이션)
   <Outlet /> 자리에 현재 주소에 맞는 페이지 컴포넌트가 들어갑니다.
   ===================================================================== */
import { Link, NavLink, Outlet } from "react-router";
import { supabase } from "../lib/supabase";
import { useLibrary } from "../lib/LibraryContext";
import OfflineNotice from "./OfflineNotice";

export default function Layout() {
  const { error } = useLibrary();
  return (
    <div className="shell">
      <header className="masthead">
        <Link to="/library" className="wordmark">
          Reading Notes<small>Vite · Supabase</small>
        </Link>
        {/* NavLink: 현재 주소와 같으면 aria-current="page" 를 자동으로 붙여 줌 → CSS로 밑줄 */}
        <nav className="nav">
          <NavLink to="/" end>대시보드</NavLink>
          <NavLink to="/library">서재</NavLink>
          <NavLink to="/notes">기록</NavLink>
          <button className="btn ghost small" onClick={() => supabase.auth.signOut()}>로그아웃</button>
        </nav>
      </header>
      <OfflineNotice />
      {error && navigator.onLine && <p className="notice error">오류: {error}</p>}
      <Outlet />
    </div>
  );
}
