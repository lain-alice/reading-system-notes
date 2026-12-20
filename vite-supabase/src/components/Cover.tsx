/* Cover.tsx — 책 표지. 이미지 없이 글자만으로 만든 "타이포그래피 표지" */
import type { Book } from "../shared/types";

// 컴포넌트 = props(입력)를 받아 JSX(화면)를 돌려주는 함수
export default function Cover({ book, large = false }: { book: Book; large?: boolean }) {
  return (
    <div className={large ? "cover lg" : "cover"} aria-hidden="true">
      <span className="t">{book.title}</span>
      <span className="a">{book.author}</span>
    </div>
  );
}
