/* EntryList.tsx — 일기·밑줄·리뷰 목록 (서버 컴포넌트). 삭제만 서버 액션 폼으로 */
import Link from "next/link";
import { ENTRY_LABEL, type Book, type Entry } from "@/shared/types";
import { formatDate, stars } from "@/shared/logic";
import { deleteEntry } from "@/app/actions";
import SubmitButton from "./SubmitButton";

interface Props {
  entries: Entry[];
  books: Map<string, Book>;
  showBook?: boolean;
  deletable?: boolean;
}

export default function EntryList({ entries, books, showBook = true, deletable = false }: Props) {
  if (entries.length === 0) return <p className="empty">아직 기록이 없어요.</p>;
  return (
    <div className="entries">
      {entries.map((e) => {
        const book = books.get(e.book_id);
        return (
          <article key={`${e.kind}-${e.id}`} className={`entry ${e.kind}`}>
            <div className="when">
              <b>{ENTRY_LABEL[e.kind]}</b>
              {formatDate(e.date)}
            </div>
            <div>
              {showBook && book && <Link className="book" href={`/books/${book.id}`}>{book.title}</Link>}
              {e.kind === "quote" && (
                <>
                  <blockquote>{e.text}</blockquote>
                  <p className="muted">{[e.page && `p.${e.page.replace(/^p\.?/, "")}`, e.memo].filter(Boolean).join(" · ")}</p>
                </>
              )}
              {e.kind === "review" && (
                <>
                  <h4>{e.title || "리뷰"} {e.rating > 0 && <span className="stars">{stars(e.rating)}</span>}</h4>
                  <p className="body">{e.body}</p>
                </>
              )}
              {e.kind === "journal" && (
                <>
                  {e.part && <h4>{e.part}</h4>}
                  <p className="body">{e.feeling}</p>
                </>
              )}
            </div>
            {deletable && (
              <form action={deleteEntry.bind(null, e.kind, e.id)}>
                <SubmitButton className="btn small ghost">삭제</SubmitButton>
              </form>
            )}
          </article>
        );
      })}
    </div>
  );
}
