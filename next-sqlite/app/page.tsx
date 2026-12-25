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
import { btn, ui } from "@/shared/ui";

export default function Dashboard() {
  const lib = getLibrary();          // 서버에서 SQLite를 직접 읽음
  const fig = headlineFigures(lib);
  const cols = boardColumns(lib.tasks);
  const books = bookMap(lib);

  if (lib.books.length === 0) {
    return (
      <section className={ui.pageHead}>
        <h1 className={ui.pageTitle}>첫 책을<br />꽂아 보세요</h1>
        <p className={ui.pageSub}>책을 추가하거나 <code>npm run seed</code> 로 노션 기록을 불러오세요.</p>
        <p className="mt-4"><Link className={btn("primary")} href="/books/new">새 책 추가</Link></p>
      </section>
    );
  }

  return (
    <>
      <section className="grid grid-cols-3 border-b border-rule">
        <Figure value={fig.reading} label="읽는 중" />
        <Figure value={fig.finishedThisYear} label={`${new Date().getFullYear()}년 완독`} />
        <Figure value={fig.entriesThisMonth} label="이번 달 기록" />
      </section>
      <p className="mt-6"><Link className={btn("primary")} href="/books/new">새 책 추가</Link></p>

      <section className={ui.section}>
        <div className={ui.sectionHead}><h2 className={ui.sectionTitle}>독서 진행</h2><span className={ui.sectionNote}>완료·중단은 최근 한 달</span></div>
        <div className="grid grid-cols-1 border-t border-ink md:grid-cols-3">
          {([["할 일", cols.todo], ["진행중", cols.doing], ["완료 · 중단", cols.done]] as const).map(([label, list]) => (
            <div key={label} className="border-t border-rule pt-3 pr-3.5 pb-4 md:border-t-0 md:border-l md:pl-3.5 md:first:border-l-0 md:first:pl-0">
              <h3 className="mb-2 flex justify-between text-sm font-bold">{label}<span className="font-normal text-gray">{list.length}</span></h3>
              {list.length === 0 && <p className={ui.empty}>없음</p>}
              {list.map((t) => <TaskItem key={t.id} task={t} book={books.get(t.book_id)} />)}
            </div>
          ))}
        </div>
      </section>

      <section className={ui.section}>
        <div className={ui.sectionHead}><h2 className={ui.sectionTitle}>최근 기록</h2><Link href="/notes">전체 보기 →</Link></div>
        <EntryList entries={allEntries(lib).slice(0, 6)} books={books} />
      </section>
    </>
  );
}

/** 큰 숫자 하나. first: 는 형제 중 첫 번째일 때만 적용(왼쪽 선과 여백을 없앰) */
function Figure({ value, label }: { value: number; label: string }) {
  return (
    <div className="border-l border-rule pt-5 pb-[18px] pl-4 first:border-l-0 first:pl-0">
      <b className="block text-figure leading-none font-extrabold tracking-[-0.04em]">{value}</b>
      <span className="text-sm text-gray">{label}</span>
    </div>
  );
}
