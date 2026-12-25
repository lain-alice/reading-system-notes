/* =====================================================================
   TaskItem.tsx — 읽기 작업 하나. 노션의 "읽기 시작 / 읽기 완료 / 그만 읽기" 버튼을 재현
   ===================================================================== */
import { useState } from "react";
import { Link } from "react-router";
import type { Book, Task } from "../shared/types";
import { isClosed, taskPeriod, today } from "../shared/logic";
import { updateTask } from "../lib/api";
import { useLibrary } from "../lib/LibraryContext";
import TaskDates from "./TaskDates";
import { btn, ui } from "../shared/ui";
import Status from "./Status";

export default function TaskItem({ task, book }: { task: Task; book?: Book }) {
  const { run, busy } = useLibrary();
  const [editing, setEditing] = useState(false); // 날짜 수정 폼이 열려 있는가?
  // 버튼을 누르면: DB 수정 → 완료되면 전체 다시 불러오기(run 이 처리)
  const move = (patch: Parameters<typeof updateTask>[1]) => run(() => updateTask(task.id, patch));

  return (
    <div className="border-t border-rule py-3 first-of-type:border-t-0">
      {book ? <Link className="block font-bold" to={`/books/${book.id}`}>{book.title}</Link> : <span className="block font-bold">{task.name}</span>}
      <div className="text-xs leading-5 text-gray">
        {book && task.name !== `${book.title} 읽기` && <>{task.name} · </>}
        {taskPeriod(task)}
        {isClosed(task) && <> · <Status value={task.status} /></>}
      </div>
      <div className={ui.actions}>
        {/* 상태에 따라 다른 버튼. && 는 "앞이 참이면 뒤를 그린다"는 JSX 관용구 */}
        {task.status === "할 일" && (
          <button className={btn("primary", "sm")} disabled={busy} onClick={() => move({ status: "진행중", start_date: today() })}>읽기 시작</button>
        )}
        {task.status === "진행중" && (
          <>
            <button className={btn("primary", "sm")} disabled={busy} onClick={() => move({ status: "완료", end_date: today() })}>읽기 완료</button>
            <button className={btn("line", "sm")} disabled={busy} onClick={() => move({ status: "중단", end_date: today() })}>그만 읽기</button>
            {/* 아직 읽기 전이니 날짜도 함께 비웁니다. 다시 "읽기 시작"을 누르면 그날 날짜가 들어갑니다 */}
            <button className={btn("ghost", "sm")} disabled={busy} onClick={() => move({ status: "할 일", start_date: null, end_date: null })}>읽기 전으로</button>
          </>
        )}
        {isClosed(task) && (
          <button className={btn("ghost", "sm")} disabled={busy} onClick={() => move({ status: "진행중", end_date: null })}>다시 진행중으로</button>
        )}
        {task.status !== "할 일" && !editing && (
          <button className={btn("ghost", "sm")} onClick={() => setEditing(true)}>날짜 수정</button>
        )}
      </div>
      {/* key: 상태가 바뀌면(예: 진행중 → 완료) 폼을 새로 만들어 최신 날짜로 시작하게 함 */}
      {task.status !== "할 일" && editing && <TaskDates key={task.status} task={task} onClose={() => setEditing(false)} />}
    </div>
  );
}
