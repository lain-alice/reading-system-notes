/* =====================================================================
   Nav.tsx — 내비게이션 (클라이언트 컴포넌트)

   Next.js App Router에서 컴포넌트는 기본이 "서버 컴포넌트"입니다(서버에서 HTML로 그려 보냄).
   현재 주소를 알려면 브라우저 쪽 훅(usePathname)이 필요하므로
   맨 위에 "use client" 를 써서 이 컴포넌트만 브라우저에서도 실행되게 합니다.
   → 꼭 필요한 작은 부분만 클라이언트로 만드는 것이 Next.js의 기본 전략입니다.
   ===================================================================== */
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "대시보드" },
  { href: "/library", label: "서재" },
  { href: "/notes", label: "기록" },
];

// aria-[current=page]: = 지금 보고 있는 페이지의 메뉴일 때만 적용
const navLink = "border-b-2 border-transparent py-1.5 pointer-coarse:py-2.5 aria-[current=page]:border-ink aria-[current=page]:font-bold aria-[current=page]:no-underline";
export default function Nav() {
  const pathname = usePathname();
  return (
    <nav className="flex flex-wrap gap-[22px] text-md">
      {LINKS.map((l) => {
        // "/" 는 정확히 같을 때만, 나머지는 하위 주소까지(/books/.. 는 서재에 속하지 않으므로 그대로)
        const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
        return (
          <Link key={l.href} className={navLink} href={l.href} aria-current={active ? "page" : undefined}>
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
