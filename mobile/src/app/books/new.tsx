/* =====================================================================
   books/new.tsx (/books/new) — 새 책 추가. 대시보드와 서재의 버튼을 누르면 옵니다.
   (tabs) 폴더 밖에 있어서 책 상세처럼 탭 메뉴 위로 쌓이는 화면이 됩니다.
   옆의 [id].tsx 는 "아무 값"이나 받지만, 이름이 정확히 같은 new.tsx 가 먼저 선택됩니다.
   ===================================================================== */
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Chips, Field, PageTitle, Screen, T } from "@/components/ui";
import { addBook } from "@/lib/api";
import { useLibrary } from "@/lib/LibraryContext";
import { BOOK_STATUSES, type BookStatus } from "@/shared/types";

export default function NewBook() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { run, busy } = useLibrary();
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [publisher, setPublisher] = useState("");
  const [status, setStatus] = useState<BookStatus>("소장");

  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/library"));

  async function save() {
    let id = "";
    const ok = await run(async () => {
      id = (await addBook({ title: title.trim(), author: author.trim(), publisher: publisher.trim(), status })).id;
    });
    // replace: 이 화면을 책 상세로 바꿔 끼움. 뒤로 가면 다 쓴 폼이 아니라 그 전 화면이 나옴
    if (ok) router.replace(`/books/${id}`);
  }

  return (
    <Screen>
      <View style={{ alignItems: "flex-start", paddingHorizontal: 14 }}><Button kind="ghost" label="← 뒤로" onPress={goBack} /></View>
      <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 + insets.bottom }}>
        <PageTitle title="새 책 추가" sub="제목만 적어도 됩니다." />
        <View style={{ gap: 14, marginTop: 24 }}>
          <Field label="제목" value={title} onChangeText={setTitle} />
          <Field label="저자" value={author} onChangeText={setAuthor} />
          <Field label="출판사" value={publisher} onChangeText={setPublisher} />
          <View style={{ gap: 4 }}>
            <T muted size={13}>상태</T>
            <Chips label="상태" options={BOOK_STATUSES.map((s) => ({ value: s, label: s }))} value={status} onChange={setStatus} />
          </View>
          <Button kind="primary" label="추가" disabled={busy || !title.trim()} onPress={() => void save()} />
        </View>
      </ScrollView>
    </Screen>
  );
}
