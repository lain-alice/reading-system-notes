/* Notes.tsx — 모든 책의 일기·밑줄·리뷰를 한데 모은 노트 (종류별 필터) */
import { useState } from "react";
import { useLibrary } from "../lib/LibraryContext";
import { allEntries, bookMap } from "../shared/logic";
import { ENTRY_LABEL, type EntryKind } from "../shared/types";
import EntryList from "../components/EntryList";

export default function Notes() {
  const { lib } = useLibrary();
  const [kind, setKind] = useState<EntryKind | "all">("all");
  if (!lib) return <p className="empty">불러오는 중…</p>;

  const entries = allEntries(lib).filter((e) => kind === "all" || e.kind === kind);
  return (
    <>
      <header className="page-head"><h1>기록</h1><p>일기 · 밑줄 · 리뷰</p></header>
      <section className="section">
        <div className="filters">
          <button className={kind === "all" ? "on" : ""} onClick={() => setKind("all")}>전체</button>
          {(Object.keys(ENTRY_LABEL) as EntryKind[]).map((k) => (
            <button key={k} className={kind === k ? "on" : ""} onClick={() => setKind(k)}>{ENTRY_LABEL[k]}</button>
          ))}
        </div>
        <EntryList entries={entries} books={bookMap(lib)} />
      </section>
    </>
  );
}
