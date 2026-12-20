/* Cover.tsx — 책 표지 (서버 컴포넌트. Vite 버전과 코드가 같습니다) */
import type { Book } from "@/shared/types";

export default function Cover({ book, large = false }: { book: Book; large?: boolean }) {
  return (
    <div className={large ? "cover lg" : "cover"} aria-hidden="true">
      <span className="t">{book.title}</span>
      <span className="a">{book.author}</span>
    </div>
  );
}
