/* usePullToRefresh.tsx — 아래로 당겨서 새로고침. 목록의 refreshControl 에 넣어 씁니다. */
import { useState } from "react";
import { RefreshControl } from "react-native";
import { useColors } from "@/theme";
import { useLibrary } from "./LibraryContext";

export function usePullToRefresh() {
  const c = useColors();
  const { reload } = useLibrary();
  const [refreshing, setRefreshing] = useState(false);
  async function onRefresh() {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  }
  return <RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} tintColor={c.ink} colors={["#111111"]} />;
}
