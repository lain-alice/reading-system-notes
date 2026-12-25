/* =====================================================================
   TaskDates.tsx — 읽기 시작일·완료일을 직접 고치는 작은 폼 (클라이언트)
   - 진행중: 시작일만 / 완료·중단: 시작일과 완료일을 따로따로

   ※ 비교 포인트: Vite 버전은 onSubmit 에서 updateTask() 를 불렀습니다.
     여기서는 form 의 action 에서 서버 액션을 부르고, 끝나면 폼을 닫습니다.
   ===================================================================== */
"use client";

import { useState } from "react";
import type { Task } from "@/shared/types";
import { isClosed, isReversed } from "@/shared/logic";
import { updateTaskDates } from "@/app/actions";
import SubmitButton from "./SubmitButton";
import { btn, ui } from "@/shared/ui";

export default function TaskDates({ task }: { task: Task }) {
  const [open, setOpen] = useState(false);
  // <input type="date"> 의 값은 "YYYY-MM-DD" 문자열이고, 비어 있으면 ""(null 이 아님)
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const closed = isClosed(task);
  const reversed = closed && isReversed(start, end);

  function show() {
    // 열 때마다 저장된 날짜로 채웁니다(지난번에 취소한 값이 남지 않도록)
    setStart(task.start_date ?? "");
    setEnd(task.end_date ?? "");
    setOpen(true);
  }

  if (!open) {
    return <div className={ui.actions}><button type="button" className={btn("ghost", "sm")} onClick={show}>날짜 수정</button></div>;
  }

  return (
    <form
      className="mt-2 flex flex-wrap gap-x-3 gap-y-2"
      action={async (formData) => {
        await updateTaskDates(task.id, formData);
        setOpen(false);
      }}
    >
      <div className={`${ui.field} flex-[1_1_130px]`}>
        <label className={ui.label} htmlFor={`start-${task.id}`}>시작일</label>
        <input className={ui.inputSmall} id={`start-${task.id}`} name="start_date" type="date" required={!closed} value={start} onChange={(e) => setStart(e.target.value)} />
      </div>
      {closed && (
        <div className={`${ui.field} flex-[1_1_130px]`}>
          <label className={ui.label} htmlFor={`end-${task.id}`}>{task.status === "완료" ? "완료일" : "중단일"}</label>
          <input
            className={ui.inputSmall} id={`end-${task.id}`} name="end_date" type="date" value={end} aria-invalid={reversed}
            onChange={(e) => setEnd(e.target.value)}
          />
        </div>
      )}
      {reversed && <p className={`${ui.fieldError} basis-full`} role="alert">시작일보다 빠른 날짜예요.</p>}
      <div className="flex basis-full flex-wrap gap-1.5">
        <SubmitButton className={btn("primary", "sm")} disabled={reversed}>저장</SubmitButton>
        <button type="button" className={btn("ghost", "sm")} onClick={() => setOpen(false)}>취소</button>
      </div>
    </form>
  );
}
