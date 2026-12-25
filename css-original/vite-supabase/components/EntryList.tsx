/* =====================================================================
   EntryList.tsx — 일기·밑줄·리뷰를 한 목록으로 (노트의 타임라인)
   kind 에 따라 모양이 다릅니다: 일기=줄 노트, 밑줄=큰 인용문, 리뷰=별점+제목
   ===================================================================== */
import { Link } from "react-router";
import { ENTRY_LABEL, type Book, type Entry } from "../shared/types";
import { formatDate, stars } from "../shared/logic";
import { deleteEntry } from "../lib/api";
import { useLibrary } from "../lib/LibraryContext";

interface Props {
  entries: Entry[];
  books: Map<string, Book>;
  showBook?: boolean;      // 책 상세 페이지에서는 책 이름을 숨김
  deletable?: boolean;
}

export default function EntryList({ entries, books, showBook = true, deletable = false }: Props) {
  const { run, busy } = useLibrary();
  if (entries.length === 0) return <p className="empty">아직 기록이 없어요.</p>;

  return (
    <div className="entries">
      {/* 배열.map → JSX 배열. React가 항목을 구별하도록 key 에 고유값을 줍니다 */}
      {entries.map((e) => {
        const book = books.get(e.book_id);
        return (
          <article key={`${e.kind}-${e.id}`} className={`entry ${e.kind}`}>
            <div className="when">
              <b>{ENTRY_LABEL[e.kind]}</b>
              {formatDate(e.date)}
            </div>
            <div>
              {showBook && book && <Link className="book" to={`/books/${book.id}`}>{book.title}</Link>}
              {/* e.kind 를 검사하면 TS가 각 블록 안에서 e 의 타입을 좁혀 줍니다 */}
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
              <button className="btn small ghost" disabled={busy} onClick={() => run(() => deleteEntry(e.kind, e.id))}>삭제</button>
            )}
          </article>
        );
      })}
    </div>
  );
}
