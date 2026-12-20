/* =====================================================================
   page.tsx (/) — 대시보드. "서버 컴포넌트"입니다.

   ※ 비교 포인트(가장 중요한 차이):
     Vite 버전 Dashboard 는 브라우저에서 실행 → 빈 화면 → 데이터 요청 → 응답 오면 다시 그림.
     이 컴포넌트는 서버에서 실행 → DB를 바로 읽음 → 완성된 HTML을 브라우저에 보냄.
     그래서 useState / useEffect / 로딩 상태가 하나도 없습니다.
   ===================================================================== */
import Link from "next/link";
import { getLibrary } from "@/lib/queries";
import { allEntries, boardColumns, bookMap, headlineFigures } from "@/shared/logic";
import TaskItem from "@/components/TaskItem";
import EntryList from "@/components/EntryList";

export default function Dashboard() {
  const lib = getLibrary();          // 서버에서 SQLite를 직접 읽음
  const fig = headlineFigures(lib);
  const cols = boardColumns(lib.tasks);
  const books = bookMap(lib);

  if (lib.books.length === 0) {
    return (
      <section className="page-head">
        <h1>첫 책을<br />꽂아 보세요</h1>
        <p>서재에서 책을 추가하거나 <code>npm run seed</code> 로 노션 기록을 불러오세요.</p>
        <p style={{ marginTop: 16 }}><Link className="btn primary" href="/library">서재로 가기</Link></p>
      </section>
    );
  }

  return (
    <>
      <section className="figures">
        <div className="figure"><b>{fig.reading}</b><span>읽는 중</span></div>
        <div className="figure"><b>{fig.finishedThisYear}</b><span>{new Date().getFullYear()}년 완독</span></div>
        <div className="figure"><b>{fig.entriesThisMonth}</b><span>이번 달 기록</span></div>
      </section>

      <section className="section">
        <div className="section-head"><h2>독서 진행</h2><span>완료·중단은 최근 한 달</span></div>
        <div className="board">
          {([["할 일", cols.todo], ["진행중", cols.doing], ["완료 · 중단", cols.done]] as const).map(([label, list]) => (
            <div key={label}>
              <h3>{label}<span>{list.length}</span></h3>
              {list.length === 0 && <p className="empty">없음</p>}
              {list.map((t) => <TaskItem key={t.id} task={t} book={books.get(t.book_id)} />)}
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head"><h2>최근 기록</h2><Link href="/notes">전체 보기 →</Link></div>
        <EntryList entries={allEntries(lib).slice(0, 6)} books={books} />
      </section>
    </>
  );
}
