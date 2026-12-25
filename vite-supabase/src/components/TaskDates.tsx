/* =====================================================================
   TaskDates.tsx — 읽기 시작일·완료일을 직접 고치는 작은 폼
   - 진행중: 시작일만 (아직 안 끝났으니 완료일 칸은 없음)
   - 완료·중단: 시작일과 완료일을 따로따로
   ===================================================================== */
import { useState, type FormEvent } from "react";
import type { Task } from "../shared/types";
import { isClosed, isReversed } from "../shared/logic";
import { updateTask } from "../lib/api";
import { useLibrary } from "../lib/LibraryContext";
import { btn, ui } from "../shared/ui";

export default function TaskDates({ task, onClose }: { task: Task; onClose: () => void }) {
  const { run, busy } = useLibrary();
  // <input type="date"> 의 값은 "YYYY-MM-DD" 문자열이고, 비어 있으면 ""(null 이 아님)
  const [start, setStart] = useState(task.start_date ?? "");
  const [end, setEnd] = useState(task.end_date ?? "");
  const closed = isClosed(task);
  const reversed = closed && isReversed(start, end);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (reversed) return;
    // DB의 날짜 칸에는 "" 를 넣을 수 없으므로 빈 값은 null 로 바꿔 보냅니다.
    await run(() => updateTask(task.id, { start_date: start || null, ...(closed && { end_date: end || null }) }));
    onClose();
  }

  return (
    <form className="mt-2 flex flex-wrap gap-x-3 gap-y-2" onSubmit={save}>
      <div className={`${ui.field} flex-[1_1_130px]`}>
        {/* 한 화면에 작업이 여러 개라 id 가 겹치지 않도록 task.id 를 붙입니다 */}
        <label className={ui.label} htmlFor={`start-${task.id}`}>시작일</label>
        <input className={ui.inputSmall} id={`start-${task.id}`} type="date" required={!closed} value={start} onChange={(e) => setStart(e.target.value)} />
      </div>
      {closed && (
        <div className={`${ui.field} flex-[1_1_130px]`}>
          <label className={ui.label} htmlFor={`end-${task.id}`}>{task.status === "완료" ? "완료일" : "중단일"}</label>
          <input className={ui.inputSmall} id={`end-${task.id}`} type="date" value={end} onChange={(e) => setEnd(e.target.value)} aria-invalid={reversed} />
        </div>
      )}
      {reversed && <p className={`${ui.fieldError} basis-full`} role="alert">시작일보다 빠른 날짜예요.</p>}
      <div className="flex basis-full flex-wrap gap-1.5">
        <button className={btn("primary", "sm")} disabled={busy || reversed}>저장</button>
        <button type="button" className={btn("ghost", "sm")} onClick={onClose}>취소</button>
      </div>
    </form>
  );
}
