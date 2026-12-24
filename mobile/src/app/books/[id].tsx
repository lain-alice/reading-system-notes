/* books/[id].tsx — 책 상세: 속성, 상태 변경, 삭제, 읽기 작업, 기록 쓰기와 목록 */
import { useLocalSearchParams, useRouter } from "expo-router";
import { Alert, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Cover from "@/components/Cover";
import EntryForm from "@/components/EntryForm";
import EntryItem from "@/components/EntryItem";
import TaskItem from "@/components/TaskItem";
import { Button, Chips, Loading, Screen, Section, T } from "@/components/ui";
import { addTask, deleteBook, deleteEntry, updateBook } from "@/lib/api";
import { useLibrary } from "@/lib/LibraryContext";
import { usePullToRefresh } from "@/lib/usePullToRefresh";
import { allEntries, averageRating, formatDate, stars } from "@/shared/logic";
import { BOOK_STATUSES } from "@/shared/types";

/** 웹의 window.confirm 대신 휴대폰의 확인창. 결과를 기다리지 않고, 누른 버튼의 onPress 가 실행됩니다. */
function confirmDelete(message: string, onYes: () => void) {
  Alert.alert("삭제할까요?", message, [
    { text: "취소", style: "cancel" },
    { text: "삭제", style: "destructive", onPress: onYes },
  ]);
}

export default function BookDetail() {
  const { id } = useLocalSearchParams<{ id: string }>(); // 주소 /books/abc 의 "abc"
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { lib, error, reload, run, busy } = useLibrary();
  const refreshControl = usePullToRefresh();

  // 알림이나 링크로 바로 들어와 뒤에 쌓인 화면이 없으면 서재로 보냄
  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/library"));
  const back = <View style={{ alignItems: "flex-start", paddingHorizontal: 14 }}><Button kind="ghost" label="← 뒤로" onPress={goBack} /></View>;

  if (!lib) return <Screen>{back}<Loading error={error} onRetry={() => void reload()} /></Screen>;
  const book = lib.books.find((b) => b.id === id);
  if (!book) return <Screen>{back}<T muted style={{ padding: 20 }}>책을 찾을 수 없어요.</T></Screen>;

  const tasks = lib.tasks.filter((t) => t.book_id === book.id);
  const entries = allEntries(lib, book.id);
  const rating = averageRating(lib, book.id);

  async function removeBook(bookId: string) {
    if (await run(() => deleteBook(bookId))) goBack();
  }

  return (
    <Screen>
      {back}
      <ScrollView refreshControl={refreshControl} automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 + insets.bottom }}>
        <View style={{ flexDirection: "row", gap: 18, paddingVertical: 12 }}>
          <Cover book={book} />
          {/* flex: 1 이 없으면 긴 제목이 화면 밖으로 나감 */}
          <View style={{ flex: 1, gap: 4 }}>
            <T bold size={24} accessibilityRole="header">{book.title}</T>
            <T muted size={14}>{[book.author, book.publisher].filter(Boolean).join(" · ") || "저자 정보 없음"}</T>
            <T size={14}>{rating ? `${stars(rating)} ${rating.toFixed(1)}` : "평점 없음"}</T>
            <T muted size={13}>{formatDate(book.created_at)} 추가</T>
          </View>
        </View>
        <Chips label="책 상태" options={BOOK_STATUSES.map((s) => ({ value: s, label: s }))} value={book.status} disabled={busy}
          onChange={(status) => void run(() => updateBook(book.id, { status }))} />

        <Section title="읽기 작업" right={String(tasks.length)}>
          {tasks.map((t) => <TaskItem key={t.id} task={t} />)}
          <View style={{ marginTop: 12, alignItems: "flex-start" }}>
            <Button label="할 일 추가" disabled={busy} onPress={() => void run(() => addTask(book.id, `${book.title} 읽기`))} />
          </View>
        </Section>

        <Section title="기록 쓰기"><EntryForm bookId={book.id} /></Section>

        <Section title="이 책의 기록" right={String(entries.length)}>
          {entries.length === 0 && <T muted size={14}>아직 기록이 없어요.</T>}
          {entries.map((e) => (
            <EntryItem key={`${e.kind}-${e.id}`} entry={e}
              onDelete={() => confirmDelete("지운 기록은 되돌릴 수 없어요.", () => void run(() => deleteEntry(e.kind, e.id)))} />
          ))}
        </Section>

        <View style={{ marginTop: 40, alignItems: "flex-start" }}>
          <Button kind="ghost" label="책 삭제" disabled={busy}
            onPress={() => confirmDelete(`「${book.title}」과 연결된 작업·기록을 모두 지웁니다.`, () => void removeBook(book.id))} />
        </View>
      </ScrollView>
    </Screen>
  );
}
