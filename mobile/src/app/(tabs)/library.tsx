/* =====================================================================
   library.tsx — 서재: 새 책 추가 버튼 + 상태별 필터 + 목록

   FlatList: 긴 목록용 컴포넌트. 웹처럼 .map() 으로 전부 그리지 않고
   화면에 보이는 줄만 그려서, 책이 수천 권이어도 느려지지 않습니다.
   ===================================================================== */
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { Button, Chips, Loading, PageTitle, Screen, Section, T } from "@/components/ui";
import { useLibrary } from "@/lib/LibraryContext";
import { usePullToRefresh } from "@/lib/usePullToRefresh";
import { averageRating, stars } from "@/shared/logic";
import { BOOK_STATUSES, type BookStatus } from "@/shared/types";
import { useColors } from "@/theme";

const STATUS = BOOK_STATUSES.map((s) => ({ value: s, label: s }));
const FILTER: { value: BookStatus | "전체"; label: string }[] = [{ value: "전체", label: "전체" }, ...STATUS];

export default function Library() {
  const c = useColors();
  const router = useRouter();
  const { lib, error, reload } = useLibrary();
  const [filter, setFilter] = useState<BookStatus | "전체">("전체");
  const refreshControl = usePullToRefresh();
  if (!lib) return <Screen><Loading error={error} onRetry={() => void reload()} /></Screen>;

  const list = filter === "전체" ? lib.books : lib.books.filter((b) => b.status === filter);
  return (
    <Screen>
      <FlatList
        data={list}
        keyExtractor={(b) => b.id}
        refreshControl={refreshControl}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        // 목록과 함께 스크롤되는 윗부분. ScrollView 안에 FlatList 를 넣으면 안 되기 때문에 이렇게 씁니다
        ListHeaderComponent={
          <>
            <PageTitle title="서재" sub={`${lib.books.length}권`} />
            <View style={{ marginTop: 20 }}><Button kind="primary" label="새 책 추가" onPress={() => router.push("/books/new")} /></View>
            <Section title="목록" right={`${list.length}권`}>
              <Chips label="상태로 거르기" options={FILTER} value={filter} onChange={setFilter} />
            </Section>
          </>
        }
        ListEmptyComponent={<T muted size={14} style={{ paddingVertical: 12 }}>해당하는 책이 없어요.</T>}
        renderItem={({ item: b }) => {
          const r = averageRating(lib, b.id);
          return (
            // asChild: Link 가 직접 그려지는 대신, 안의 Pressable 에 이동 기능만 붙여 줌
            <Link href={`/books/${b.id}`} asChild>
              <Pressable style={{ paddingVertical: 12, borderBottomWidth: 1, borderColor: c.rule }}>
                <T bold>{b.title}</T>
                <T muted size={13}>{[b.author, b.status, r ? stars(r) : ""].filter(Boolean).join(" · ")}</T>
              </Pressable>
            </Link>
          );
        }}
      />
    </Screen>
  );
}
