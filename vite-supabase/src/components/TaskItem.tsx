/* =====================================================================
   TaskItem.tsx — 읽기 작업 하나. 노션의 "읽기 시작 / 읽기 완료 / 그만 읽기" 버튼을 재현
   ===================================================================== */
import { Link } from "react-router";
import type { Book, Task } from "../shared/types";
import { formatDate, today } from "../shared/logic";
import { updateTask } from "../lib/api";
import { useLibrary } from "../lib/LibraryContext";

export default function TaskItem({ task, book }: { task: Task; book?: Book }) {
  const { run, busy } = useLibrary();
  // 버튼을 누르면: DB 수정 → 완료되면 전체 다시 불러오기(run 이 처리)
  const move = (patch: Parameters<typeof updateTask>[1]) => run(() => updateTask(task.id, patch));

  return (
    <div className="task">
      {book ? <Link className="name" to={`/books/${book.id}`}>{book.title}</Link> : <span className="name">{task.name}</span>}
      <div className="meta">
        {book && task.name !== `${book.title} 읽기` && <>{task.name} · </>}
        {task.start_date ? `${formatDate(task.start_date)} → ${formatDate(task.end_date)}` : "시작 전"}
        {(task.status === "완료" || task.status === "중단") && <> · <span className="status" data-s={task.status}>{task.status}</span></>}
      </div>
      <div className="actions">
        {/* 상태에 따라 다른 버튼. && 는 "앞이 참이면 뒤를 그린다"는 JSX 관용구 */}
        {task.status === "할 일" && (
          <button className="btn small primary" disabled={busy} onClick={() => move({ status: "진행중", start_date: today() })}>읽기 시작</button>
        )}
        {task.status === "진행중" && (
          <>
            <button className="btn small primary" disabled={busy} onClick={() => move({ status: "완료", end_date: today() })}>읽기 완료</button>
            <button className="btn small" disabled={busy} onClick={() => move({ status: "중단", end_date: today() })}>그만 읽기</button>
          </>
        )}
        {(task.status === "완료" || task.status === "중단") && (
          <button className="btn small ghost" disabled={busy} onClick={() => move({ status: "진행중", end_date: null })}>다시 진행중으로</button>
        )}
      </div>
    </div>
  );
}
