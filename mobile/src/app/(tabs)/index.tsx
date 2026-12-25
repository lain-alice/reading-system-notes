/* index.tsx — 대시보드: 지표 3개, 독서 진행, 최근 기록
   계산은 전부 웹과 공유하는 shared/logic.ts 가 합니다. 여기는 그리기만 합니다. */
import { Link, useRouter } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import EntryItem from "@/components/EntryItem";
import TaskItem from "@/components/TaskItem";
import { Button, Loading, Screen, Section, T, Wordmark } from "@/components/ui";
import { useLibrary } from "@/lib/LibraryContext";
import { supabase } from "@/lib/supabase";
import { usePullToRefresh } from "@/lib/usePullToRefresh";
import { allEntries, boardColumns, bookMap, headlineFigures } from "@/shared/logic";
import { useColors } from "@/theme";

export default function Dashboard() {
  const c = useColors();
  const router = useRouter();
  const { lib, error, reload } = useLibrary();
  const refreshControl = usePullToRefresh();
  if (!lib) return <Screen><Loading error={error} onRetry={() => void reload()} /></Screen>;

  const fig = headlineFigures(lib);
  const cols = boardColumns(lib.tasks);
  const books = bookMap(lib);
  const figures = [[fig.reading, "읽는 중"], [fig.finishedThisYear, `${new Date().getFullYear()}년 완독`], [fig.entriesThisMonth, "이번 달 기록"]] as const;
  const board = [["할 일", cols.todo], ["진행중", cols.doing], ["완료 · 중단", cols.done]] as const;

  return (
    <Screen>
      <ScrollView refreshControl={refreshControl} automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" contentContainerStyle={styles.page}>
        <View style={[styles.head, { borderColor: c.ink }]}>
          <Wordmark />
          <Button kind="ghost" label="로그아웃" onPress={() => void supabase.auth.signOut()} />
        </View>

        <View style={[styles.figures, { borderColor: c.rule }]}>
          {figures.map(([n, label]) => (
            // flex: 1 → 세 칸이 폭을 똑같이 나눠 가짐 (웹의 grid repeat(3, 1fr))
            <View key={label} style={{ flex: 1 }}>
              <T bold size={40}>{n}</T>
              <T muted size={13}>{label}</T>
            </View>
          ))}
        </View>

        {/* push: 지금 화면 위에 새 화면을 쌓음(뒤로 가면 대시보드) */}
        <View style={{ marginTop: 20 }}><Button kind="primary" label="새 책 추가" onPress={() => router.push("/books/new")} /></View>

        {lib.books.length === 0 ? (
          <Section title="첫 책을 꽂아 보세요">
            <T muted>책을 추가하면 읽기 작업과 기록이 여기에 모입니다.</T>
          </Section>
        ) : (
          <>
            {board.map(([label, list]) => (
              <Section key={label} title={label} right={String(list.length)}>
                {list.length === 0 && <T muted size={14}>없음</T>}
                {list.map((t) => <TaskItem key={t.id} task={t} book={books.get(t.book_id)} />)}
              </Section>
            ))}
            <Section title="최근 기록" right={<Link href="/notes"><T size={14}>전체 보기 →</T></Link>}>
              {lib.journal.length + lib.quotes.length + lib.reviews.length === 0 && <T muted size={14}>아직 기록이 없어요.</T>}
              {allEntries(lib).slice(0, 6).map((e) => <EntryItem key={`${e.kind}-${e.id}`} entry={e} book={books.get(e.book_id)} />)}
            </Section>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 20, paddingBottom: 40 },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 3, paddingVertical: 8 },
  figures: { flexDirection: "row", borderBottomWidth: 1, paddingVertical: 14, gap: 12 },
});
