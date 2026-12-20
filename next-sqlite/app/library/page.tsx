/* =====================================================================
   library/page.tsx (/library) — 서재

   ※ 비교 포인트: 상태 필터
     Vite: useState 로 브라우저 메모리에 저장 → 새로고침하면 "전체"로 돌아감
     Next: 주소의 ?status=소장 (searchParams) 로 표현 → 서버가 걸러서 그림.
           필터 버튼이 그냥 <Link> 라서 주소를 복사·북마크해도 같은 화면이 나옴
   ===================================================================== */
import Link from "next/link";
import { getLibrary } from "@/lib/queries";
import { createBook } from "@/app/actions";
import { BOOK_STATUSES } from "@/shared/types";
import { averageRating, stars } from "@/shared/logic";
import SubmitButton from "@/components/SubmitButton";

// Next.js 15+ 에서 searchParams 는 Promise 라서 async 컴포넌트에서 await 합니다.
export default async function Library({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const lib = getLibrary();
  const filter = BOOK_STATUSES.find((s) => s === status);   // 허용된 값만 사용
  const list = filter ? lib.books.filter((b) => b.status === filter) : lib.books;

  return (
    <>
      <header className="page-head">
        <h1>서재</h1>
        <p>{lib.books.length}권</p>
      </header>

      <section className="section">
        <div className="section-head"><h2>책 추가</h2></div>
        {/* action 에 서버 액션을 그대로 연결. onSubmit / preventDefault 가 필요 없음 */}
        <form className="form-row" action={createBook}>
          <div className="field"><label htmlFor="title">제목</label><input id="title" name="title" required /></div>
          <div className="field"><label htmlFor="author">저자</label><input id="author" name="author" /></div>
          <div className="field"><label htmlFor="publisher">출판사</label><input id="publisher" name="publisher" /></div>
          <div className="field">
            <label htmlFor="status">상태</label>
            <select id="status" name="status" defaultValue="소장">
              {BOOK_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div><SubmitButton>추가</SubmitButton></div>
        </form>
      </section>

      <section className="section">
        <div className="section-head"><h2>목록</h2><span>{list.length}권</span></div>
        <div className="filters">
          <Link href="/library" className={!filter ? "on" : ""}>전체</Link>
          {BOOK_STATUSES.map((s) => (
            <Link key={s} href={`/library?status=${encodeURIComponent(s)}`} className={filter === s ? "on" : ""}>{s}</Link>
          ))}
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>No.</th><th>제목</th><th>저자</th><th>상태</th><th>평점</th></tr>
            </thead>
            <tbody>
              {list.map((b, i) => {
                const r = averageRating(lib, b.id);
                return (
                  <tr key={b.id}>
                    <td className="num">{String(list.length - i).padStart(3, "0")}</td>
                    <td className="title"><Link href={`/books/${b.id}`}>{b.title}</Link></td>
                    <td>{b.author}</td>
                    <td><span className="status" data-s={b.status}>{b.status}</span></td>
                    <td className="stars">{r ? stars(r) : ""}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {list.length === 0 && <p className="empty">해당하는 책이 없어요.</p>}
        </div>
      </section>
    </>
  );
}
