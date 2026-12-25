/* =====================================================================
   library/page.tsx (/library) — 서재

   ※ 비교 포인트: 상태 필터
     Vite: useState 로 브라우저 메모리에 저장 → 새로고침하면 "전체"로 돌아감
     Next: 주소의 ?status=소장 (searchParams) 로 표현 → 서버가 걸러서 그림.
           필터 버튼이 그냥 <Link> 라서 주소를 복사·북마크해도 같은 화면이 나옴
   ===================================================================== */
import Link from "next/link";
import { getLibrary } from "@/lib/queries";
import { BOOK_STATUSES } from "@/shared/types";
import { averageRating, stars } from "@/shared/logic";
import { btn, filterItem, ui } from "@/shared/ui";
import Status from "@/components/Status";

// 표의 칸마다 반복되는 클래스
const th = "border-b-2 border-ink py-2 pr-3 text-left text-xs font-semibold text-gray";
const td = "border-b border-rule py-3 pr-3 align-top";

// Next.js 15+ 에서 searchParams 는 Promise 라서 async 컴포넌트에서 await 합니다.
export default async function Library({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const lib = getLibrary();
  const filter = BOOK_STATUSES.find((s) => s === status);   // 허용된 값만 사용
  const list = filter ? lib.books.filter((b) => b.status === filter) : lib.books;

  return (
    <>
      <header className={`${ui.pageHead} flex items-end justify-between gap-4`}>
        <div>
          <h1 className={ui.pageTitle}>서재</h1>
          <p className={ui.pageSub}>{lib.books.length}권</p>
        </div>
        <Link className={`${btn("primary")} flex-none`} href="/books/new">새 책 추가</Link>
      </header>

      <section className={ui.section}>
        <div className={ui.sectionHead}><h2 className={ui.sectionTitle}>목록</h2><span className={ui.sectionNote}>{list.length}권</span></div>
        <div className={ui.filters}>
          <Link href="/library" className={filterItem(!filter)}>전체</Link>
          {BOOK_STATUSES.map((s) => (
            <Link key={s} href={`/library?status=${encodeURIComponent(s)}`} className={filterItem(filter === s)}>{s}</Link>
          ))}
        </div>
        <div className="overflow-x-auto max-sm:break-keep">
          <table className="w-full text-md">
            <thead>
              <tr>
                <th className={`${th} max-sm:hidden`}>No.</th>
                {["제목", "저자", "상태", "평점"].map((name) => <th key={name} className={th}>{name}</th>)}
              </tr>
            </thead>
            <tbody>
              {list.map((b, i) => {
                const r = averageRating(lib, b.id);
                return (
                  <tr key={b.id} className="hover:bg-paper-2">
                    <td className={`${td} w-[3.5em] text-gray max-sm:hidden`}>{String(list.length - i).padStart(3, "0")}</td>
                    <td className={td}><Link className="font-bold" href={`/books/${b.id}`}>{b.title}</Link></td>
                    <td className={td}>{b.author}</td>
                    <td className={td}><Status value={b.status} /></td>
                    <td className={`${td} ${ui.stars}`}>{r ? stars(r) : ""}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {list.length === 0 && <p className={ui.empty}>해당하는 책이 없어요.</p>}
        </div>
      </section>
    </>
  );
}
