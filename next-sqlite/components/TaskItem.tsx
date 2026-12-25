/* =====================================================================
   TaskItem.tsx — 읽기 작업 하나 (서버 컴포넌트)

   ※ 비교 포인트: Vite 버전은 onClick 에서 API 함수를 불렀습니다.
     여기서는 버튼마다 작은 <form> 을 두고 action 에 서버 액션을 연결합니다.
     moveTask.bind(null, id, "완료") 는 "id와 상태를 미리 채운 새 함수"를 만듭니다.
     이 방식은 JavaScript가 아직 로드되지 않았어도 일반 HTML 폼처럼 동작합니다.
   ===================================================================== */
import Link from "next/link";
import type { Book, Task } from "@/shared/types";
import { isClosed, taskPeriod } from "@/shared/logic";
import { moveTask } from "@/app/actions";
import SubmitButton from "./SubmitButton";
import TaskDates from "./TaskDates";
import { btn, ui } from "@/shared/ui";
import Status from "./Status";

export default function TaskItem({ task, book }: { task: Task; book?: Book }) {
  const closed = isClosed(task);
  return (
    <div className="border-t border-rule py-3 first-of-type:border-t-0">
      {book ? <Link className="block font-bold" href={`/books/${book.id}`}>{book.title}</Link> : <span className="block font-bold">{task.name}</span>}
      <div className="text-xs leading-5 text-gray">
        {book && task.name !== `${book.title} 읽기` && <>{task.name} · </>}
        {taskPeriod(task)}
        {closed && <> · <Status value={task.status} /></>}
      </div>
      <div className={ui.actions}>
        {task.status === "할 일" && (
          <form action={moveTask.bind(null, task.id, "진행중")}><SubmitButton className={btn("primary", "sm")}>읽기 시작</SubmitButton></form>
        )}
        {task.status === "진행중" && (
          <>
            <form action={moveTask.bind(null, task.id, "완료")}><SubmitButton className={btn("primary", "sm")}>읽기 완료</SubmitButton></form>
            <form action={moveTask.bind(null, task.id, "중단")}><SubmitButton className={btn("line", "sm")}>그만 읽기</SubmitButton></form>
            <form action={moveTask.bind(null, task.id, "할 일")}><SubmitButton className={btn("ghost", "sm")}>읽기 전으로</SubmitButton></form>
          </>
        )}
        {closed && (
          <form action={moveTask.bind(null, task.id, "진행중")}><SubmitButton className={btn("ghost", "sm")}>다시 진행중으로</SubmitButton></form>
        )}
      </div>
      {/* 열고 닫는 상태(useState)가 필요한 부분만 클라이언트 컴포넌트로 떼어 냈습니다.
          key: 상태가 바뀌면 폼을 새로 만들어 최신 날짜로 시작하게 함 */}
      {task.status !== "할 일" && <TaskDates key={task.status} task={task} />}
    </div>
  );
}
