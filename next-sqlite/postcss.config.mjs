// postcss.config.mjs — Next.js 에서 Tailwind 를 켜는 설정.
// Next.js 는 CSS 를 PostCSS(CSS 변환기)로 처리하므로, 여기에 Tailwind 를 끼워 넣습니다.
// (Vite 버전은 vite.config.ts 의 플러그인이 같은 일을 합니다)
export default { plugins: { "@tailwindcss/postcss": {} } };
