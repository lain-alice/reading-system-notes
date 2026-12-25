/* EntryList.tsx — 일기·밑줄·리뷰 목록 (서버 컴포넌트). 삭제만 서버 액션 폼으로 */
import Link from "next/link";
import { ENTRY_LABEL, type Book, type Entry } from "@/shared/types";
import { formatDate, stars } from "@/shared/logic";
import { deleteEntry } from "@/app/actions";
import SubmitButton from "./SubmitButton";
import { btn, ui } from "@/shared/ui";

interface Props {
  entries: Entry[];
  books: Map<string, Book>;
  showBook?: boolean;
  deletable?: boolean;
}

export default function EntryList({ entries, books, showBook = true, deletable = false }: Props) {
  if (entries.length === 0) return <p className={ui.empty}>아직 기록이 없어요.</p>;
  return (
    <div className="border-t border-ink">
      {entries.map((e) => {
        const book = books.get(e.book_id);
        return (
          <article key={`${e.kind}-${e.id}`} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-5 gap-y-1 border-b border-rule py-4 sm:grid-cols-[7.5em_minmax(0,1fr)_auto]">
            <div className="col-span-full text-xs leading-5 text-gray sm:col-span-1">
              <b className="block font-bold text-ink">{ENTRY_LABEL[e.kind]}</b>
              {formatDate(e.date)}
            </div>
            <div>
              {showBook && book && <Link className="text-xs text-gray" href={`/books/${book.id}`}>{book.title}</Link>}
              {e.kind === "quote" && (
                <>
                  <blockquote className="font-body text-xl leading-[30px] font-semibold tracking-[-0.01em] before:content-['“'] after:content-['”']">{e.text}</blockquote>
                  <p className="text-gray">{[e.page && `p.${e.page.replace(/^p\.?/, "")}`, e.memo].filter(Boolean).join(" · ")}</p>
                </>
              )}
              {e.kind === "review" && (
                <>
                  <h4 className="font-body text-lg font-bold">{e.title || "리뷰"} {e.rating > 0 && <span className={ui.stars}>{stars(e.rating)}</span>}</h4>
                  <p className="font-body whitespace-pre-wrap">{e.body}</p>
                </>
              )}
              {e.kind === "journal" && (
                <>
                  {e.part && <h4 className="font-body text-lg font-bold">{e.part}</h4>}
                  <p className="ruled-lines font-body whitespace-pre-wrap">{e.feeling}</p>
                </>
              )}
            </div>
            {deletable && (
              <form action={deleteEntry.bind(null, e.kind, e.id)}>
                <SubmitButton className={btn("ghost", "sm")}>삭제</SubmitButton>
              </form>
            )}
          </article>
        );
      })}
    </div>
  );
}
