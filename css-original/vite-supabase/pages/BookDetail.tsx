/* =====================================================================
   BookDetail.tsx — 책 한 권의 상세 (노션 Book DB의 페이지 하나)
   - 표지 + 속성, 상태 변경, 삭제
   - 연결된 읽기 작업 + "할 일 추가"
   - 기록 쓰기(일기/밑줄/리뷰) + 이 책의 기록 목록
   ===================================================================== */
import { useParams, useNavigate } from "react-router";
import { useLibrary } from "../lib/LibraryContext";
import { addTask, deleteBook, updateBook } from "../lib/api";
import { BOOK_STATUSES, type BookStatus } from "../shared/types";
import { allEntries, averageRating, bookMap, formatDate, stars } from "../shared/logic";
import Cover from "../components/Cover";
import TaskItem from "../components/TaskItem";
import EntryForm from "../components/EntryForm";
import EntryList from "../components/EntryList";

export default function BookDetail() {
  const { id } = useParams();           // 주소 /books/abc 의 "abc"
  const { lib, run, busy } = useLibrary();
  const navigate = useNavigate();
  if (!lib) return <p className="empty">불러오는 중…</p>;

  const book = lib.books.find((b) => b.id === id);
  if (!book) return <p className="empty">책을 찾을 수 없어요.</p>;

  const tasks = lib.tasks.filter((t) => t.book_id === book.id);
  const rating = averageRating(lib, book.id);

  async function remove() {
    // 브라우저 기본 확인창. 실수로 누르는 것을 막는 가장 간단한 방법
    if (!window.confirm(`「${book!.title}」과 연결된 작업·기록을 모두 삭제할까요?`)) return;
    await run(() => deleteBook(book!.id));
    navigate("/library");
  }

  return (
    <>
      <header className="book-head">
        <Cover book={book} large />
        <div>
          <h1>{book.title}</h1>
          <dl className="props">
            <dt>저자</dt><dd>{book.author || "–"}</dd>
            <dt>출판사</dt><dd>{book.publisher || "–"}</dd>
            <dt>평점</dt><dd>{rating ? <><span className="stars">{stars(rating)}</span> {rating.toFixed(1)}</> : "–"}</dd>
            <dt>추가일</dt><dd>{formatDate(book.created_at)}</dd>
            <dt>상태</dt>
            <dd>
              {/* 값을 바꾸면 곧바로 DB에 저장 */}
              <select aria-label="상태" value={book.status} disabled={busy}
                onChange={(e) => run(() => updateBook(book.id, { status: e.target.value as BookStatus }))}>
                {BOOK_STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </dd>
          </dl>
          <div className="toolbar">
            <button className="btn primary" disabled={busy} onClick={() => run(() => addTask(book.id, `${book.title} 읽기`))}>할 일 추가</button>
            <button className="btn ghost" disabled={busy} onClick={remove}>책 삭제</button>
          </div>
        </div>
      </header>

      <div className="grid">
        <section className="section span-4">
          <div className="section-head"><h2>읽기 작업</h2><span>{tasks.length}</span></div>
          {tasks.length === 0 && <p className="empty">‘할 일 추가’로 읽기를 시작하세요.</p>}
          {tasks.map((t) => <TaskItem key={t.id} task={t} />)}
        </section>
        <section className="section span-8">
          <div className="section-head"><h2>기록 쓰기</h2></div>
          <EntryForm bookId={book.id} />
        </section>
      </div>

      <section className="section">
        <div className="section-head"><h2>이 책의 기록</h2></div>
        <EntryList entries={allEntries(lib, book.id)} books={bookMap(lib)} showBook={false} deletable />
      </section>
    </>
  );
}
