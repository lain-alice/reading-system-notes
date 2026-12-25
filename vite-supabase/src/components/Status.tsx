/* Status.tsx — 상태 표시. 흑백 디자인이라 색 대신 모양으로 구분합니다.
   예전에는 CSS 의 ::before 와 data-s 로 기호를 넣었는데, 이제 화면 코드에서 바로 고릅니다. */
import type { Book, Task } from "../shared/types";

const MARK: Partial<Record<Book["status"] | Task["status"], string>> = {
  진행중: "◐", 대여중: "◐",
  완료: "●", 소장: "●",
  중단: "×", 반납완료: "×", 정리함: "×",
};

export default function Status({ value }: { value: Book["status"] | Task["status"] }) {
  return <span className="text-xs whitespace-nowrap">{MARK[value] ?? "○"} {value}</span>;
}
