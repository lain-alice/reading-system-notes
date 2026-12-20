// next.config.ts — Next.js 설정
import type { NextConfig } from "next";

const config: NextConfig = {
  // better-sqlite3 는 C++로 만든 "네이티브 모듈"이라 번들(하나의 JS로 묶기)할 수 없습니다.
  // 번들에서 빼고 Node.js가 실행할 때 node_modules 에서 직접 불러오라고 알려 줍니다.
  serverExternalPackages: ["better-sqlite3"],
};

export default config;
