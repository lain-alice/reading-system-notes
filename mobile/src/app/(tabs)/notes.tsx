/* notes.tsx — 모든 책의 일기·밑줄·리뷰 (종류별 필터) */
import { useState } from "react";
import { FlatList, View } from "react-native";
import EntryItem from "@/components/EntryItem";
import { Chips, Loading, PageTitle, Screen, T } from "@/components/ui";
import { useLibrary } from "@/lib/LibraryContext";
import { usePullToRefresh } from "@/lib/usePullToRefresh";
import { allEntries, bookMap } from "@/shared/logic";
import { ENTRY_LABEL, type EntryKind } from "@/shared/types";

const FILTER: { value: EntryKind | "all"; label: string }[] = [
  { value: "all", label: "전체" },
  ...(Object.keys(ENTRY_LABEL) as EntryKind[]).map((k) => ({ value: k, label: ENTRY_LABEL[k] })),
];

export default function Notes() {
  const { lib, error, reload } = useLibrary();
  const [kind, setKind] = useState<EntryKind | "all">("all");
  const refreshControl = usePullToRefresh();
  if (!lib) return <Screen><Loading error={error} onRetry={() => void reload()} /></Screen>;

  const books = bookMap(lib);
  return (
    <Screen>
      <FlatList
        data={allEntries(lib).filter((e) => kind === "all" || e.kind === kind)}
        keyExtractor={(e) => `${e.kind}-${e.id}`}
        refreshControl={refreshControl}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        ListHeaderComponent={
          <>
            <PageTitle title="기록" sub="일기 · 밑줄 · 리뷰" />
            <View style={{ marginTop: 20 }}><Chips label="종류로 거르기" options={FILTER} value={kind} onChange={setKind} /></View>
          </>
        }
        ListEmptyComponent={<T muted size={14} style={{ paddingVertical: 12 }}>아직 기록이 없어요.</T>}
        renderItem={({ item }) => <EntryItem entry={item} book={books.get(item.book_id)} />}
      />
    </Screen>
  );
}
