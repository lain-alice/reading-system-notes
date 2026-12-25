/* =====================================================================
   EntryForm.tsx — 일기·밑줄·리뷰 쓰기 (클라이언트 컴포넌트)

   탭 선택(useState)은 브라우저에서만 할 수 있어 "use client" 가 필요합니다.
   하지만 저장은 여전히 서버 액션(addEntry)이 합니다 — 클라이언트 컴포넌트에서도
   서버 액션을 form action 에 그대로 넘길 수 있습니다.
   Vite 버전의 EntryForm.tsx 와 거의 같고, 다른 점은 onSubmit 대신 action 을 쓴다는 것뿐.
   ===================================================================== */
"use client";

import { useRef, useState } from "react";
import { ENTRY_LABEL, type EntryKind } from "@/shared/types";
import { today } from "@/shared/logic";
import { addEntry } from "@/app/actions";
import SubmitButton from "./SubmitButton";
import { ui } from "@/shared/ui";

export default function EntryForm({ bookId }: { bookId: string }) {
  const [kind, setKind] = useState<EntryKind>("journal");
  const formRef = useRef<HTMLFormElement>(null);   // 저장 후 폼을 비우기 위해 DOM 요소를 잡아 둠

  // 서버 액션을 감싸서, 끝나면 입력칸을 비움
  async function save(fd: FormData) {
    await addEntry(kind, bookId, fd);
    formRef.current?.reset();
  }

  return (
    <div>
      <div className="mb-3.5 flex border-b border-ink" role="tablist">
        {(Object.keys(ENTRY_LABEL) as EntryKind[]).map((k) => (
          <button key={k} type="button" role="tab" aria-selected={kind === k} onClick={() => setKind(k)}
            className="-mb-px cursor-pointer border-b-3 border-transparent px-3.5 py-2 text-gray aria-selected:border-ink aria-selected:font-bold aria-selected:text-ink">
            {ENTRY_LABEL[k]} 쓰기
          </button>
        ))}
      </div>
      <form key={kind} ref={formRef} action={save} className={ui.formStack}>
        <div className={ui.formRow}>
          <div className={ui.field}>
            <label className={ui.label} htmlFor="date">날짜</label>
            <input className={ui.input} id="date" name="date" type="date" defaultValue={today()} required />
          </div>
          {kind === "journal" && <Field name="part" label="읽은 부분" placeholder="예: 1~3장" />}
          {kind === "quote" && <Field name="page" label="페이지" placeholder="예: 123" />}
          {kind === "review" && <Field name="title" label="한 줄 평" />}
          {kind === "review" && (
            <div className={ui.field}>
              <label className={ui.label} htmlFor="rating">별점</label>
              <select className={ui.input} id="rating" name="rating" defaultValue="0">
                {[0, 1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n === 0 ? "없음" : "★".repeat(n)}</option>)}
              </select>
            </div>
          )}
        </div>
        {kind === "journal" && <Area name="feeling" label="오늘 느낀 점" />}
        {kind === "quote" && <Area name="text" label="인용문" required />}
        {kind === "quote" && <Field name="memo" label="메모" />}
        {kind === "review" && <Area name="body" label="리뷰" />}
        <div><SubmitButton>{ENTRY_LABEL[kind]} 저장</SubmitButton></div>
      </form>
    </div>
  );
}

function Field({ name, label, placeholder }: { name: string; label: string; placeholder?: string }) {
  return (
    <div className={ui.field}>
      <label className={ui.label} htmlFor={name}>{label}</label>
      <input className={ui.input} id={name} name={name} placeholder={placeholder} />
    </div>
  );
}
function Area({ name, label, required }: { name: string; label: string; required?: boolean }) {
  return (
    <div className={ui.field}>
      <label className={ui.label} htmlFor={name}>{label}</label>
      <textarea className={ui.textarea} id={name} name={name} required={required} />
    </div>
  );
}
