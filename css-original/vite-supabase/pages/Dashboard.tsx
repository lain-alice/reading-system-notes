/* =====================================================================
   Dashboard.tsx — 노션 Reading System 메인 페이지에 해당
   - 큰 숫자 3개(읽는 중 / 올해 완독 / 이번 달 기록)
   - 독서 진행 보드(할 일 · 진행중 · 완료/중단)
   - 최근 기록 6개
   ===================================================================== */
import { Link } from "react-router";
import { useLibrary } from "../lib/LibraryContext";
import { allEntries, boardColumns, bookMap, headlineFigures } from "../shared/logic";
import TaskItem from "../components/TaskItem";
import EntryList from "../components/EntryList";

export default function Dashboard() {
  const { lib } = useLibrary();
  if (!lib) return <p className="empty">불러오는 중…</p>;   // 데이터가 오기 전 상태

  // 화면에 필요한 값은 렌더할 때 계산(파생 상태). state로 따로 저장하지 않습니다.
  const fig = headlineFigures(lib);
  const cols = boardColumns(lib.tasks);
  const books = bookMap(lib);

  if (lib.books.length === 0) {
    return (
      <section className="page-head">
        <h1>첫 책을<br />꽂아 보세요</h1>
        <p>서재에서 책을 추가하면 읽기 작업과 기록이 여기에 모입니다.</p>
        <p style={{ marginTop: 16 }}><Link className="btn primary" to="/library">서재로 가기</Link></p>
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
          {/* [제목, 목록] 쌍의 배열을 돌며 세 칸을 그림 */}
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
        <div className="section-head"><h2>최근 기록</h2><Link to="/notes">전체 보기 →</Link></div>
        <EntryList entries={allEntries(lib).slice(0, 6)} books={books} />
      </section>
    </>
  );
}
