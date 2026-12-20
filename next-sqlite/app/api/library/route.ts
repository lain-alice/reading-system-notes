/* =====================================================================
   api/library/route.ts — GET /api/library : 전체 데이터를 JSON으로 (백업·내보내기용)

   "Route Handler" = Next.js 안에 만드는 일반 HTTP API. Express 의
     app.get("/api/library", (req, res) => res.json(...))
   와 같은 역할입니다. 화면은 서버 컴포넌트가 DB를 직접 읽으므로 이 API가 필요 없지만,
   다른 프로그램(모바일 앱, 스크립트)이 데이터를 가져가야 할 때 이런 주소를 만듭니다.
   ===================================================================== */
import { getLibrary } from "@/lib/queries";

export function GET() {
  return Response.json(getLibrary());
}
