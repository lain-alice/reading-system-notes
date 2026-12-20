/* =====================================================================
   TaskItem.tsx — 읽기 작업 하나 (서버 컴포넌트)

   ※ 비교 포인트: Vite 버전은 onClick 에서 API 함수를 불렀습니다.
     여기서는 버튼마다 작은 <form> 을 두고 action 에 서버 액션을 연결합니다.
     moveTask.bind(null, id, "완료") 는 "id와 상태를 미리 채운 새 함수"를 만듭니다.
     이 방식은 JavaScript가 아직 로드되지 않았어도 일반 HTML 폼처럼 동작합니다.
   ===================================================================== */
import Link from "next/link";
import type { Book, Task } from "@/shared/types";
import { formatDate } from "@/shared/logic";
import { moveTask } from "@/app/actions";
import SubmitButton from "./SubmitButton";

export default function TaskItem({ task, book }: { task: Task; book?: Book }) {
  const closed = task.status === "완료" || task.status === "중단";
  return (
    <div className="task">
      {book ? <Link className="name" href={`/books/${book.id}`}>{book.title}</Link> : <span className="name">{task.name}</span>}
      <div className="meta">
        {book && task.name !== `${book.title} 읽기` && <>{task.name} · </>}
        {task.start_date ? `${formatDate(task.start_date)} → ${formatDate(task.end_date)}` : "시작 전"}
        {closed && <> · <span className="status" data-s={task.status}>{task.status}</span></>}
      </div>
      <div className="actions">
        {task.status === "할 일" && (
          <form action={moveTask.bind(null, task.id, "진행중")}><SubmitButton className="btn small primary">읽기 시작</SubmitButton></form>
        )}
        {task.status === "진행중" && (
          <>
            <form action={moveTask.bind(null, task.id, "완료")}><SubmitButton className="btn small primary">읽기 완료</SubmitButton></form>
            <form action={moveTask.bind(null, task.id, "중단")}><SubmitButton className="btn small">그만 읽기</SubmitButton></form>
          </>
        )}
        {closed && (
          <form action={moveTask.bind(null, task.id, "진행중")}><SubmitButton className="btn small ghost">다시 진행중으로</SubmitButton></form>
        )}
      </div>
    </div>
  );
}
