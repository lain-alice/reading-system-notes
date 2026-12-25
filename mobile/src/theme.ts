/* =====================================================================
   theme.ts — 색 모음. 웹 styles.css 의 @theme 변수(--color-paper, --color-ink …)에 해당합니다.

   ※ 웹과 다른 점: React Native 에는 CSS 변수와 @media (prefers-color-scheme) 가 없습니다.
     대신 useColorScheme() 훅이 지금 다크 모드인지 알려 주면, 그에 맞는 색을 골라 씁니다.
   ===================================================================== */
import { useColorScheme } from "react-native";

const light = {
  paper: "#f3f1ec", paper2: "#e8e5de", card: "#fbfaf7",
  ink: "#111111", gray: "#6f6c66", rule: "#cdc8be", danger: "#b3261e",
};
const dark: typeof light = {
  paper: "#151514", paper2: "#1f1f1d", card: "#1a1a19",
  ink: "#eeece7", gray: "#9a968e", rule: "#3a3936", danger: "#f2a29b",
};

export const useColors = () => (useColorScheme() === "dark" ? dark : light);

/** 제목 글꼴. 이름은 _layout.tsx 에서 불러올 때 붙인 이름과 같아야 합니다. */
export const TITLE_FONT = "Newsreader_600SemiBold";
