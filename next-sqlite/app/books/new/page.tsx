/* =====================================================================
   books/new/page.tsx (/books/new) — 새 책 추가. 대시보드와 서재의 버튼을 누르면 옵니다.

   옆의 [id] 폴더는 "아무 값"이나 받지만, 이름이 정확히 같은 폴더(new)가 먼저 선택됩니다.
   ※ 비교 포인트: Vite 버전은 onSubmit 함수에서 저장하고 이동까지 했습니다.
     여기서는 form 의 action 에 서버 액션을 연결하기만 하면 되고, 이동은 서버(redirect)가 합니다.
   ===================================================================== */
import Link from "next/link";
import { createBook } from "@/app/actions";
import { BOOK_STATUSES } from "@/shared/types";
import SubmitButton from "@/components/SubmitButton";
import { btn, ui } from "@/shared/ui";

export default function NewBook() {
  return (
    <>
      <header className={ui.pageHead}>
        <h1 className={ui.pageTitle}>새 책 추가</h1>
        <p className={ui.pageSub}>제목만 적어도 됩니다.</p>
      </header>
      <form className={`${ui.section} ${ui.formStack} max-w-[560px]`} action={createBook}>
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
          <SubmitButton>추가</SubmitButton>
          <Link className={btn("ghost")} href="/library">취소</Link>
        </div>
      </form>
    </>
  );
}
