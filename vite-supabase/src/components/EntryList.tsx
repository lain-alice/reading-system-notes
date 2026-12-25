/* =====================================================================
   EntryList.tsx — 일기·밑줄·리뷰를 한 목록으로 (노트의 타임라인)
   kind 에 따라 모양이 다릅니다: 일기=줄 노트, 밑줄=큰 인용문, 리뷰=별점+제목
   ===================================================================== */
import { Link } from "react-router";
import { ENTRY_LABEL, type Book, type Entry } from "../shared/types";
import { formatDate, stars } from "../shared/logic";
import { deleteEntry } from "../lib/api";
import { useLibrary } from "../lib/LibraryContext";
import { btn, ui } from "../shared/ui";

interface Props {
  entries: Entry[];
  books: Map<string, Book>;
  showBook?: boolean;      // 책 상세 페이지에서는 책 이름을 숨김
  deletable?: boolean;
}

export default function EntryList({ entries, books, showBook = true, deletable = false }: Props) {
  const { run, busy } = useLibrary();
  if (entries.length === 0) return <p className={ui.empty}>아직 기록이 없어요.</p>;

  return (
    <div className="border-t border-ink">
      {/* 배열.map → JSX 배열. React가 항목을 구별하도록 key 에 고유값을 줍니다 */}
      {entries.map((e) => {
        const book = books.get(e.book_id);
        return (
          <article key={`${e.kind}-${e.id}`} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-5 gap-y-1 border-b border-rule py-4 sm:grid-cols-[7.5em_minmax(0,1fr)_auto]">
            <div className="col-span-full text-xs leading-5 text-gray sm:col-span-1">
              <b className="block font-bold text-ink">{ENTRY_LABEL[e.kind]}</b>
              {formatDate(e.date)}
            </div>
            <div>
              {showBook && book && <Link className="text-xs text-gray" to={`/books/${book.id}`}>{book.title}</Link>}
              {/* e.kind 를 검사하면 TS가 각 블록 안에서 e 의 타입을 좁혀 줍니다 */}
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
              <button className={btn("ghost", "sm")} disabled={busy} onClick={() => run(() => deleteEntry(e.kind, e.id))}>삭제</button>
            )}
          </article>
        );
      })}
    </div>
  );
}
