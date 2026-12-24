/* =====================================================================
   library.tsx — 서재: 책 추가 + 상태별 필터 + 목록

   FlatList: 긴 목록용 컴포넌트. 웹처럼 .map() 으로 전부 그리지 않고
   화면에 보이는 줄만 그려서, 책이 수천 권이어도 느려지지 않습니다.
   ===================================================================== */
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { Button, Chips, Field, Loading, PageTitle, Screen, Section, T } from "@/components/ui";
import { addBook } from "@/lib/api";
import { useLibrary } from "@/lib/LibraryContext";
import { usePullToRefresh } from "@/lib/usePullToRefresh";
import { averageRating, stars } from "@/shared/logic";
import { BOOK_STATUSES, type BookStatus } from "@/shared/types";
import { useColors } from "@/theme";

const STATUS = BOOK_STATUSES.map((s) => ({ value: s, label: s }));
const FILTER: { value: BookStatus | "전체"; label: string }[] = [{ value: "전체", label: "전체" }, ...STATUS];

export default function Library() {
  const c = useColors();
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
            <AddBook />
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

function AddBook() {
  const router = useRouter();
  const { run, busy } = useLibrary();
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [publisher, setPublisher] = useState("");
  const [status, setStatus] = useState<BookStatus>("소장");

  async function save() {
    let id = "";
    const ok = await run(async () => {
      id = (await addBook({ title: title.trim(), author: author.trim(), publisher: publisher.trim(), status })).id;
    });
    if (!ok) return;
    setTitle(""); setAuthor(""); setPublisher("");
    router.push(`/books/${id}`); // push: 지금 화면 위에 새 화면을 쌓음(뒤로 가면 서재)
  }

  return (
    <Section title="책 추가">
      <View style={{ gap: 14 }}>
        <Field label="제목" value={title} onChangeText={setTitle} />
        <Field label="저자" value={author} onChangeText={setAuthor} />
        <Field label="출판사" value={publisher} onChangeText={setPublisher} />
        <Chips label="상태" options={STATUS} value={status} onChange={setStatus} />
        <Button kind="primary" label="추가" disabled={busy || !title.trim()} onPress={() => void save()} />
      </View>
    </Section>
  );
}
