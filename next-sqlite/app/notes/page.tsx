/* notes/page.tsx (/notes) — 모든 기록. 종류 필터는 주소의 ?kind= 로 */
import Link from "next/link";
import { getLibrary } from "@/lib/queries";
import { allEntries, bookMap } from "@/shared/logic";
import { ENTRY_LABEL, type EntryKind } from "@/shared/types";
import EntryList from "@/components/EntryList";
import { filterItem, ui } from "@/shared/ui";

export default async function Notes({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const { kind } = await searchParams;
  const lib = getLibrary();
  const kinds = Object.keys(ENTRY_LABEL) as EntryKind[];
  const k = kinds.find((x) => x === kind);
  const entries = allEntries(lib).filter((e) => !k || e.kind === k);

  return (
    <>
      <header className={ui.pageHead}><h1 className={ui.pageTitle}>기록</h1><p className={ui.pageSub}>일기 · 밑줄 · 리뷰</p></header>
      <section className={ui.section}>
        <div className={ui.filters}>
          <Link href="/notes" className={filterItem(!k)}>전체</Link>
          {kinds.map((x) => (
            <Link key={x} href={`/notes?kind=${x}`} className={filterItem(k === x)}>{ENTRY_LABEL[x]}</Link>
          ))}
        </div>
        <EntryList entries={entries} books={bookMap(lib)} />
      </section>
    </>
  );
}
