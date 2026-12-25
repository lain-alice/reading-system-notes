/* =====================================================================
   NewBook.tsx (/books/new) — 새 책 추가. 대시보드와 서재의 버튼을 누르면 옵니다.
   ===================================================================== */
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useLibrary } from "../lib/LibraryContext";
import { addBook, type BookInput } from "../lib/api";
import { BOOK_STATUSES } from "../shared/types";
import { btn, ui } from "../shared/ui";

export default function NewBook() {
  const { run, busy } = useLibrary();
  const navigate = useNavigate();

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const input = Object.fromEntries(new FormData(e.currentTarget)) as unknown as BookInput;
    let newId = "";
    await run(async () => { newId = (await addBook(input)).id; });
    // 추가한 책의 상세 페이지로 이동. replace: 방문 기록에서 이 입력 페이지를 대신하므로,
    // 뒤로 가기를 눌렀을 때 다 쓴 폼이 아니라 그 전 화면(대시보드나 서재)으로 돌아감
    if (newId) navigate(`/books/${newId}`, { replace: true });
  }

  return (
    <>
      <header className={ui.pageHead}>
        <h1 className={ui.pageTitle}>새 책 추가</h1>
        <p className={ui.pageSub}>제목만 적어도 됩니다.</p>
      </header>
      <form className={`${ui.section} ${ui.formStack} max-w-[560px]`} onSubmit={submit}>
        <div className={ui.field}><label className={ui.label} htmlFor="title">제목</label><input className={ui.input} id="title" name="title" required autoFocus /></div>
        <div className={ui.field}><label className={ui.label} htmlFor="author">저자</label><input className={ui.input} id="author" name="author" /></div>
        <div className={ui.field}><label className={ui.label} htmlFor="publisher">출판사</label><input className={ui.input} id="publisher" name="publisher" /></div>
        <div className={ui.field}>
          <label className={ui.label} htmlFor="status">상태</label>
          <select className={ui.input} id="status" name="status" defaultValue="소장">
            {BOOK_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="mt-2 flex gap-2">
          <button className={btn("primary")} disabled={busy}>추가</button>
          <Link className={btn("ghost")} to="/library">취소</Link>
        </div>
      </form>
    </>
  );
}
