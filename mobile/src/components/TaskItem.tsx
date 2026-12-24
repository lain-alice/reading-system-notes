/* TaskItem.tsx — 읽기 작업 하나. 상태에 따라 다른 버튼이 나오는 규칙은 웹 버전과 같습니다. */
import { Link } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { updateTask } from "@/lib/api";
import { useLibrary } from "@/lib/LibraryContext";
import { isClosed, isReversed, taskPeriod, today } from "@/shared/logic";
import type { Book, Task } from "@/shared/types";
import { useColors } from "@/theme";
import DateField from "./DateField";
import { Button, T } from "./ui";

export default function TaskItem({ task, book }: { task: Task; book?: Book }) {
  const c = useColors();
  const { run, busy } = useLibrary();
  const [editing, setEditing] = useState(false);
  const move = (patch: Parameters<typeof updateTask>[1]) => void run(() => updateTask(task.id, patch));
  const closed = isClosed(task);

  return (
    <View style={[styles.task, { borderColor: c.rule }]}>
      {book ? <Link href={`/books/${book.id}`}><T bold>{book.title}</T></Link> : <T bold>{task.name}</T>}
      <T muted size={13}>{taskPeriod(task)}{closed ? ` · ${task.status}` : ""}</T>
      <View style={styles.actions}>
        {task.status === "할 일" && (
          <Button kind="primary" label="읽기 시작" disabled={busy} onPress={() => move({ status: "진행중", start_date: today() })} />
        )}
        {task.status === "진행중" && (
          <>
            <Button kind="primary" label="읽기 완료" disabled={busy} onPress={() => move({ status: "완료", end_date: today() })} />
            <Button label="그만 읽기" disabled={busy} onPress={() => move({ status: "중단", end_date: today() })} />
            <Button kind="ghost" label="읽기 전으로" disabled={busy} onPress={() => move({ status: "할 일", start_date: null, end_date: null })} />
          </>
        )}
        {closed && <Button kind="ghost" label="다시 진행중으로" disabled={busy} onPress={() => move({ status: "진행중", end_date: null })} />}
        {task.status !== "할 일" && !editing && <Button kind="ghost" label="날짜 수정" onPress={() => setEditing(true)} />}
      </View>
      {/* key: 상태가 바뀌면 새로 만들어 최신 날짜로 시작 */}
      {task.status !== "할 일" && editing && <TaskDates key={task.status} task={task} onClose={() => setEditing(false)} />}
    </View>
  );
}

function TaskDates({ task, onClose }: { task: Task; onClose: () => void }) {
  const { run, busy } = useLibrary();
  const [start, setStart] = useState(task.start_date);
  const [end, setEnd] = useState(task.end_date);
  const closed = isClosed(task);
  const reversed = closed && isReversed(start, end);

  async function save() {
    // && 로 묶은 부분은 closed 일 때만 객체에 들어감(진행중이면 완료일은 건드리지 않음)
    if (await run(() => updateTask(task.id, { start_date: start, ...(closed && { end_date: end }) }))) onClose();
  }

  return (
    <View style={{ gap: 10, marginTop: 8 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
        <DateField label="시작일" value={start} onChange={setStart} />
        {closed && <DateField label={task.status === "완료" ? "완료일" : "중단일"} value={end} onChange={setEnd} />}
      </View>
      {reversed && <T size={13} accessibilityRole="alert">시작일보다 빠른 날짜예요.</T>}
      <View style={styles.actions}>
        <Button kind="primary" label="저장" disabled={busy || reversed} onPress={() => void save()} />
        <Button kind="ghost" label="취소" onPress={onClose} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  task: { paddingVertical: 12, borderBottomWidth: 1 },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8 },
});
