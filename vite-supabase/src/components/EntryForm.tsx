/* =====================================================================
   EntryForm.tsx — 책 상세에서 일기·밑줄·리뷰 쓰기 (탭으로 종류 선택)

   여기서는 "비제어 폼"을 씁니다: 입력칸마다 state를 두지 않고,
   제출할 때 new FormData(form) 으로 한꺼번에 값을 읽습니다.
   (Login.tsx 의 "제어 컴포넌트"와 비교해 보세요. 입력칸이 많을 때 코드가 짧아집니다)
   Next.js 버전의 폼도 같은 FormData 방식이라 두 코드를 나란히 비교하기 좋습니다.
   ===================================================================== */
import { useState, type FormEvent } from "react";
import { ENTRY_LABEL, type EntryKind } from "../shared/types";
import { today } from "../shared/logic";
import { addEntry } from "../lib/api";
import { useLibrary } from "../lib/LibraryContext";
import { btn, ui } from "../shared/ui";

export default function EntryForm({ bookId }: { bookId: string }) {
  const [kind, setKind] = useState<EntryKind>("journal");
  const { run, busy } = useLibrary();

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    // FormData → 일반 객체. 입력칸의 name 속성이 곧 DB 컬럼 이름이 되도록 맞춰 두었습니다.
    const values: Record<string, string | number> = { ...Object.fromEntries(new FormData(form)) } as Record<string, string>;
    values.book_id = bookId;
    if (kind === "review") values.rating = Number(values.rating || 0);
    await run(() => addEntry(kind, values));
    form.reset(); // 저장 후 입력칸 비우기
  }

  return (
    <div>
      <div className="mb-3.5 flex border-b border-ink" role="tablist">
        {(Object.keys(ENTRY_LABEL) as EntryKind[]).map((k) => (
          <button key={k} role="tab" aria-selected={kind === k} onClick={() => setKind(k)}
            className="-mb-px cursor-pointer border-b-3 border-transparent px-3.5 py-2 text-gray aria-selected:border-ink aria-selected:font-bold aria-selected:text-ink">
            {ENTRY_LABEL[k]} 쓰기
          </button>
        ))}
      </div>
      {/* key={kind}: 탭을 바꾸면 폼을 새로 만들어 이전 입력이 섞이지 않게 함 */}
      <form key={kind} className={ui.formStack} onSubmit={submit}>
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
        <div><button className={btn("primary")} disabled={busy}>{ENTRY_LABEL[kind]} 저장</button></div>
      </form>
    </div>
  );
}

/* 작은 도우미 컴포넌트: 라벨+입력칸 묶음을 반복해서 쓰기 위해 */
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
