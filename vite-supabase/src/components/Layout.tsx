/* =====================================================================
   Layout.tsx — 모든 페이지에 공통인 머리글(워드마크 + 내비게이션)
   <Outlet /> 자리에 현재 주소에 맞는 페이지 컴포넌트가 들어갑니다.
   ===================================================================== */
import { Link, NavLink, Outlet } from "react-router";
import { supabase } from "../lib/supabase";
import { useLibrary } from "../lib/LibraryContext";
import OfflineNotice from "./OfflineNotice";
import { btn, ui } from "../shared/ui";

// aria-[current=page]: = 지금 보고 있는 페이지의 메뉴일 때만 적용
const navLink = "border-b-2 border-transparent py-1.5 pointer-coarse:py-2.5 aria-[current=page]:border-ink aria-[current=page]:font-bold aria-[current=page]:no-underline";
export default function Layout() {
  const { error } = useLibrary();
  return (
    <div className="mx-auto max-w-[1240px] pt-[env(safe-area-inset-top)] pr-[max(var(--spacing-gutter),env(safe-area-inset-right))] pb-[calc(80px+env(safe-area-inset-bottom))] pl-[max(var(--spacing-gutter),env(safe-area-inset-left))]">
      <header className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-b-3 border-ink pt-7 pb-3.5">
        <Link to="/library" className="font-title text-2xl font-semibold tracking-[-0.03em] hover:no-underline">
          Reading Notes<small className="ml-2.5 font-sans text-sm font-normal tracking-normal text-gray">Vite · Supabase</small>
        </Link>
        {/* NavLink: 현재 주소와 같으면 aria-current="page" 를 자동으로 붙여 줌 → 위 navLink 의 aria-[current=page]: 가 밑줄을 그림 */}
        <nav className="flex flex-wrap gap-[22px] text-md">
          <NavLink className={navLink} to="/" end>대시보드</NavLink>
          <NavLink className={navLink} to="/library">서재</NavLink>
          <NavLink className={navLink} to="/notes">기록</NavLink>
          <button className={btn("ghost", "sm")} onClick={() => supabase.auth.signOut()}>로그아웃</button>
        </nav>
      </header>
      <OfflineNotice />
      {error && navigator.onLine && <p className={`${ui.notice} text-danger`}>오류: {error}</p>}
      <Outlet />
    </div>
  );
}
