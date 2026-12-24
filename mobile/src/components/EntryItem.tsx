/* EntryItem.tsx — 일기·밑줄·리뷰 하나. onDelete 를 주면 삭제 버튼이 생깁니다. */
import { Link } from "expo-router";
import { View } from "react-native";
import { formatDate, stars } from "@/shared/logic";
import { ENTRY_LABEL, type Book, type Entry } from "@/shared/types";
import { useColors } from "@/theme";
import { Button, T } from "./ui";

export default function EntryItem({ entry: e, book, onDelete }: { entry: Entry; book?: Book; onDelete?: () => void }) {
  const c = useColors();
  return (
    <View style={{ paddingVertical: 14, borderBottomWidth: 1, borderColor: c.rule, gap: 4 }}>
      {/* 글자 일부만 굵게: Text 안에 Text 를 넣으면 한 줄로 이어짐(웹의 <span> 역할) */}
      <T muted size={13}><T bold size={13}>{ENTRY_LABEL[e.kind]}</T>  {formatDate(e.date)}</T>
      {book && <Link href={`/books/${book.id}`}><T muted size={13}>{book.title}</T></Link>}

      {e.kind === "quote" && (
        <View style={{ borderLeftWidth: 3, borderColor: c.ink, paddingLeft: 12, gap: 4 }}>
          <T size={18} selectable>{e.text}</T>
          {e.page || e.memo ? <T muted size={13}>{[e.page && `p.${e.page.replace(/^p\.?/, "")}`, e.memo].filter(Boolean).join(" · ")}</T> : null}
        </View>
      )}
      {e.kind === "review" && (
        <>
          <T bold size={17}>{e.title || "리뷰"}{e.rating > 0 ? `  ${stars(e.rating)}` : ""}</T>
          {e.body ? <T selectable>{e.body}</T> : null}
        </>
      )}
      {e.kind === "journal" && (
        <>
          {e.part ? <T bold size={17}>{e.part}</T> : null}
          {e.feeling ? <T selectable>{e.feeling}</T> : null}
        </>
      )}
      {onDelete && <View style={{ alignItems: "flex-end" }}><Button kind="ghost" label="삭제" onPress={onDelete} /></View>}
    </View>
  );
}
