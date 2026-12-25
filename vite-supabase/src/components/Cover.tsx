/* Cover.tsx — 책 표지. 이미지 없이 글자만으로 만든 "타이포그래피 표지" */
import type { Book } from "../shared/types";

// 컴포넌트 = props(입력)를 받아 JSX(화면)를 돌려주는 함수
export default function Cover({ book, large = false }: { book: Book; large?: boolean }) {
  return (
    <div className="flex aspect-2/3 flex-col justify-between border border-l-8 border-ink bg-card px-[10%] pt-[10%] pb-[8%]" aria-hidden="true">
      <span className={`${large ? "text-2xl" : "text-md"} leading-[1.2] font-extrabold tracking-[-0.02em] wrap-anywhere`}>{book.title}</span>
      <span className="border-t border-rule pt-1.5 text-2xs leading-[1.3] text-gray">{book.author}</span>
    </div>
  );
}
