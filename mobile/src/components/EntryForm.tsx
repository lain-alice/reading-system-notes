/* =====================================================================
   EntryForm.tsx — 일기·밑줄·리뷰 쓰기

   ※ 웹과 다른 점: React Native 에는 <form> 과 FormData 가 없습니다.
     그래서 입력칸마다 값을 state 로 들고 있다가(제어 컴포넌트) 저장할 때 모아 보냅니다.
   ===================================================================== */
import { useState } from "react";
import { View } from "react-native";
import { addEntry } from "@/lib/api";
import { useLibrary } from "@/lib/LibraryContext";
import { stars, today } from "@/shared/logic";
import { ENTRY_LABEL, type EntryKind } from "@/shared/types";
import DateField from "./DateField";
import { Button, Chips, Field, T } from "./ui";

const KINDS = (Object.keys(ENTRY_LABEL) as EntryKind[]).map((k) => ({ value: k, label: ENTRY_LABEL[k] }));
const RATINGS = ["0", "1", "2", "3", "4", "5"].map((n) => ({ value: n, label: n === "0" ? "없음" : stars(Number(n)).slice(0, Number(n)) }));

export default function EntryForm({ bookId }: { bookId: string }) {
  const [kind, setKind] = useState<EntryKind>("journal");
  return (
    <View style={{ gap: 14 }}>
      <Chips label="기록 종류" options={KINDS} value={kind} onChange={setKind} />
      {/* key: 종류를 바꾸면 폼을 새로 만들어 이전 입력이 섞이지 않게 함 */}
      <Form key={kind} kind={kind} bookId={bookId} />
    </View>
  );
}

function Form({ kind, bookId }: { kind: EntryKind; bookId: string }) {
  const { run, busy } = useLibrary();
  const [date, setDate] = useState(today());
  const [short, setShort] = useState("");   // 한 줄 입력: 읽은 부분 / 페이지 / 한 줄 평
  const [body, setBody] = useState("");     // 긴 글: 느낀 점 / 인용문 / 리뷰
  const [memo, setMemo] = useState("");
  const [rating, setRating] = useState("0");

  // 종류마다 저장할 컬럼이 달라서, 종류 → 값 묶음 표를 만들어 둠
  const table: Record<EntryKind, Record<string, string | number>> = {
    journal: { part: short, feeling: body },
    quote: { page: short, text: body, memo },
    review: { title: short, body, rating: Number(rating) },
  };
  const empty = kind === "quote" ? !body.trim() : !short.trim() && !body.trim() && rating === "0";

  async function save() {
    if (!(await run(() => addEntry(kind, { book_id: bookId, date, ...table[kind] })))) return; // 실패하면 쓴 글을 남겨 둠
    setShort(""); setBody(""); setMemo(""); setRating("0");
  }

  return (
    <View style={{ gap: 14 }}>
      <DateField label="날짜" value={date} onChange={setDate} />
      <Field
        label={{ journal: "읽은 부분", quote: "페이지", review: "한 줄 평" }[kind]}
        placeholder={{ journal: "예: 1~3장", quote: "예: 123", review: "" }[kind]}
        value={short} onChangeText={setShort}
      />
      {kind === "review" && (
        <View style={{ gap: 4 }}>
          <T muted size={13}>별점</T>
          <Chips label="별점" options={RATINGS} value={rating} onChange={setRating} />
        </View>
      )}
      <Field label={{ journal: "오늘 느낀 점", quote: "인용문", review: "리뷰" }[kind]} multiline value={body} onChangeText={setBody} />
      {kind === "quote" && <Field label="메모" value={memo} onChangeText={setMemo} />}
      <Button kind="primary" label={`${ENTRY_LABEL[kind]} 저장`} disabled={busy || empty} onPress={() => void save()} />
    </View>
  );
}
