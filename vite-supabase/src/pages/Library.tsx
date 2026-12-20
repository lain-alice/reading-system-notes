/* =====================================================================
   Library.tsx — 서재: 책 추가 + 상태별 필터 + 목록 표
   ===================================================================== */
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useLibrary } from "../lib/LibraryContext";
import { addBook, type BookInput } from "../lib/api";
import { BOOK_STATUSES, type BookStatus } from "../shared/types";
import { averageRating, stars } from "../shared/logic";

export default function Library() {
  const { lib, run, busy } = useLibrary();
  // 필터는 이 화면에서만 쓰는 값이라 이 컴포넌트의 state로 충분
  const [filter, setFilter] = useState<BookStatus | "전체">("전체");
  const navigate = useNavigate();
  if (!lib) return <p className="empty">불러오는 중…</p>;

  const list = filter === "전체" ? lib.books : lib.books.filter((b) => b.status === filter);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const input = Object.fromEntries(new FormData(e.currentTarget)) as unknown as BookInput;
    let newId = "";
    await run(async () => { newId = (await addBook(input)).id; });
    if (newId) navigate(`/books/${newId}`); // 추가한 책의 상세 페이지로 이동
  }

  return (
    <>
      <header className="page-head">
        <h1>서재</h1>
        <p>{lib.books.length}권</p>
      </header>

      <section className="section">
        <div className="section-head"><h2>책 추가</h2></div>
        <form className="form-row" onSubmit={submit}>
          <div className="field"><label htmlFor="title">제목</label><input id="title" name="title" required /></div>
          <div className="field"><label htmlFor="author">저자</label><input id="author" name="author" /></div>
          <div className="field"><label htmlFor="publisher">출판사</label><input id="publisher" name="publisher" /></div>
          <div className="field">
            <label htmlFor="status">상태</label>
            <select id="status" name="status" defaultValue="소장">
              {BOOK_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div><button className="btn primary" disabled={busy}>추가</button></div>
        </form>
      </section>

      <section className="section">
        <div className="section-head"><h2>목록</h2><span>{list.length}권</span></div>
        <div className="filters">
          {(["전체", ...BOOK_STATUSES] as const).map((s) => (
            <button key={s} className={filter === s ? "on" : ""} onClick={() => setFilter(s)}>{s}</button>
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
                    <td className="title"><Link to={`/books/${b.id}`}>{b.title}</Link></td>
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
