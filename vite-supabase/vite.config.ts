// vite.config.ts — Vite(개발 서버 + 번들러) 설정
// Vite는 `npm run dev` 때 TS/JSX 파일을 즉석에서 변환해 브라우저에 보내 주고,
// `npm run build` 때는 dist/ 폴더에 배포용 정적 파일(HTML·JS·CSS)을 만듭니다.
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite"; // 코드에서 쓴 Tailwind 클래스만 골라 CSS 로 만들어 줌
import react from "@vitejs/plugin-react"; // JSX 변환 + 저장 시 화면 즉시 갱신(Fast Refresh)

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
