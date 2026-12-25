/* =====================================================================
   Library.tsx — 서재: 책 추가 + 상태별 필터 + 목록 표
   ===================================================================== */
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useLibrary } from "../lib/LibraryContext";
import { addBook, type BookInput } from "../lib/api";
import { BOOK_STATUSES, type BookStatus } from "../shared/types";
import { averageRating, stars } from "../shared/logic";
import { btn, filterItem, ui } from "../shared/ui";
import Status from "../components/Status";

// 표의 칸마다 반복되는 클래스
const th = "border-b-2 border-ink py-2 pr-3 text-left text-xs font-semibold text-gray";
const td = "border-b border-rule py-3 pr-3 align-top";

export default function Library() {
  const { lib, run, busy } = useLibrary();
  // 필터는 이 화면에서만 쓰는 값이라 이 컴포넌트의 state로 충분
  const [filter, setFilter] = useState<BookStatus | "전체">("전체");
  const navigate = useNavigate();
  if (!lib) return <p className={ui.empty}>불러오는 중…</p>;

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
      <header className={ui.pageHead}>
        <h1 className={ui.pageTitle}>서재</h1>
        <p className={ui.pageSub}>{lib.books.length}권</p>
      </header>

      <section className={ui.section}>
        <div className={ui.sectionHead}><h2 className={ui.sectionTitle}>책 추가</h2></div>
        <form className={ui.formRow} onSubmit={submit}>
          <div className={ui.field}><label className={ui.label} htmlFor="title">제목</label><input className={ui.input} id="title" name="title" required /></div>
          <div className={ui.field}><label className={ui.label} htmlFor="author">저자</label><input className={ui.input} id="author" name="author" /></div>
          <div className={ui.field}><label className={ui.label} htmlFor="publisher">출판사</label><input className={ui.input} id="publisher" name="publisher" /></div>
          <div className={ui.field}>
            <label className={ui.label} htmlFor="status">상태</label>
            <select className={ui.input} id="status" name="status" defaultValue="소장">
              {BOOK_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div><button className={btn("primary")} disabled={busy}>추가</button></div>
        </form>
      </section>

      <section className={ui.section}>
        <div className={ui.sectionHead}><h2 className={ui.sectionTitle}>목록</h2><span className={ui.sectionNote}>{list.length}권</span></div>
        <div className={ui.filters}>
          {(["전체", ...BOOK_STATUSES] as const).map((s) => (
            <button key={s} className={filterItem(filter === s)} onClick={() => setFilter(s)}>{s}</button>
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
                    <td className={td}><Link className="font-bold" to={`/books/${b.id}`}>{b.title}</Link></td>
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
