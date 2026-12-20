/* =====================================================================
   books/[id]/page.tsx (/books/:id) — 책 상세 (서버 컴포넌트)
   폴더 이름의 [id] 가 주소의 값이 되어 params.id 로 들어옵니다.
   ===================================================================== */
import { notFound } from "next/navigation";
import { getLibrary } from "@/lib/queries";
import { addTask, deleteBook, updateBookStatus } from "@/app/actions";
import { allEntries, averageRating, bookMap, formatDate, stars } from "@/shared/logic";
import Cover from "@/components/Cover";
import TaskItem from "@/components/TaskItem";
import EntryForm from "@/components/EntryForm";
import EntryList from "@/components/EntryList";
import StatusSelect from "@/components/StatusSelect";
import SubmitButton from "@/components/SubmitButton";

export default async function BookDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lib = getLibrary();
  const book = lib.books.find((b) => b.id === id);
  if (!book) notFound();                 // Next.js 기본 404 페이지로

  const tasks = lib.tasks.filter((t) => t.book_id === book.id);
  const rating = averageRating(lib, book.id);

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
            <dt>상태</dt><dd><StatusSelect value={book.status} action={updateBookStatus.bind(null, book.id)} /></dd>
          </dl>
          <div className="toolbar">
            <form action={addTask.bind(null, book.id)}><SubmitButton>할 일 추가</SubmitButton></form>
            <form action={deleteBook.bind(null, book.id)}>
              <SubmitButton className="btn ghost" confirm={`「${book.title}」과 연결된 작업·기록을 모두 삭제할까요?`}>책 삭제</SubmitButton>
            </form>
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
          {/* 서버 컴포넌트 안에 클라이언트 컴포넌트를 넣을 수 있습니다(반대는 안 됨) */}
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
