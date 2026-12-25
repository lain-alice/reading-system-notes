/* Cover.tsx — 책 표지 (서버 컴포넌트. Vite 버전과 코드가 같습니다) */
import type { Book } from "@/shared/types";

export default function Cover({ book, large = false }: { book: Book; large?: boolean }) {
  return (
    <div className="flex aspect-2/3 flex-col justify-between border border-l-8 border-ink bg-card px-[10%] pt-[10%] pb-[8%]" aria-hidden="true">
      <span className={`${large ? "text-2xl" : "text-md"} leading-[1.2] font-extrabold tracking-[-0.02em] wrap-anywhere`}>{book.title}</span>
      <span className="border-t border-rule pt-1.5 text-2xs leading-[1.3] text-gray">{book.author}</span>
    </div>
  );
}
