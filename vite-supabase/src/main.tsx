/* main.tsx — 앱의 시작점. index.html 의 <div id="root"> 에 React 앱을 붙입니다. */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { registerServiceWorker } from "./pwa";
import "./styles.css"; // CSS도 import 하면 Vite가 페이지에 넣어 줍니다

createRoot(document.getElementById("root")!).render(
  // StrictMode: 개발 중에만 잠재적 실수를 찾기 위해 일부 코드를 두 번 실행해 봄(배포에는 영향 없음)
  <StrictMode>
    <App />
  </StrictMode>,
);

registerServiceWorker();
