/* Cover.tsx — 책 표지. 왼쪽의 굵은 테두리가 검은 책등 */
import { View } from "react-native";
import type { Book } from "@/shared/types";
import { useColors } from "@/theme";
import { T } from "./ui";

export default function Cover({ book }: { book: Book }) {
  const c = useColors();
  return (
    <View
      importantForAccessibility="no-hide-descendants" accessibilityElementsHidden // 장식이므로 화면 낭독기는 건너뜀
      style={{ width: 104, aspectRatio: 2 / 3, backgroundColor: c.card, borderWidth: 1, borderLeftWidth: 8, borderColor: c.ink, padding: 8, justifyContent: "space-between" }}
    >
      {/* numberOfLines: 넘치면 … 으로 줄임 */}
      <T bold size={14} numberOfLines={5}>{book.title}</T>
      <T muted size={11} numberOfLines={1}>{book.author}</T>
    </View>
  );
}
