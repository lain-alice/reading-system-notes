/* =====================================================================
   layout.tsx — 모든 페이지를 감싸는 공통 틀 (Vite 버전의 Layout.tsx + index.html 역할)

   App Router 규칙: app/ 폴더 안의 폴더 구조가 곧 주소입니다.
     app/page.tsx              → /
     app/library/page.tsx      → /library
     app/books/[id]/page.tsx   → /books/아무값   ([id] 는 동적 구간)
     app/notes/page.tsx        → /notes
     app/api/library/route.ts  → /api/library   (화면이 아닌 JSON API)
   ===================================================================== */
import type { Metadata } from "next";
import Nav from "@/components/Nav";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = { title: "Reading Notes" };

// 이 앱의 모든 페이지는 요청마다 DB를 새로 읽어야 하므로, 빌드 때 미리 HTML로 굳히지 말라고 지정
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" />
            <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:wght@600&family=Noto+Serif+KR:wght@400;600;700&display=swap" />
      </head>
      <body>
        <div className="shell">
          <header className="masthead">
                        <Link href="/library" className="wordmark">Reading Notes<small>Next.js · SQLite</small></Link>
            <Nav />
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
