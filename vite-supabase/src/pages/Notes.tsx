/* Notes.tsx — 모든 책의 일기·밑줄·리뷰를 한데 모은 노트 (종류별 필터) */
import { useState } from "react";
import { useLibrary } from "../lib/LibraryContext";
import { allEntries, bookMap } from "../shared/logic";
import { ENTRY_LABEL, type EntryKind } from "../shared/types";
import EntryList from "../components/EntryList";
import { filterItem, ui } from "../shared/ui";

export default function Notes() {
  const { lib } = useLibrary();
  const [kind, setKind] = useState<EntryKind | "all">("all");
  if (!lib) return <p className={ui.empty}>불러오는 중…</p>;

  const entries = allEntries(lib).filter((e) => kind === "all" || e.kind === kind);
  return (
    <>
      <header className={ui.pageHead}><h1 className={ui.pageTitle}>기록</h1><p className={ui.pageSub}>일기 · 밑줄 · 리뷰</p></header>
      <section className={ui.section}>
        <div className={ui.filters}>
          <button className={filterItem(kind === "all")} onClick={() => setKind("all")}>전체</button>
          {(Object.keys(ENTRY_LABEL) as EntryKind[]).map((k) => (
            <button key={k} className={filterItem(kind === k)} onClick={() => setKind(k)}>{ENTRY_LABEL[k]}</button>
          ))}
        </div>
        <EntryList entries={entries} books={bookMap(lib)} />
      </section>
    </>
  );
}
