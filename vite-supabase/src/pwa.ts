/* pwa.ts — 서비스 워커(public/sw.js) 등록.
   - 개발 서버에서는 켜지 않습니다. 저장된 옛 파일 때문에 "고쳤는데 안 바뀌는" 혼란이 생기기 때문
   - http(s) 가 아니면 켜지 않습니다. Electron 앱은 app:// 주소라 서비스 워커가 필요 없음 */
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator) || !location.protocol.startsWith("http")) return;
  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("/sw.js");
      // 첫 방문 때는 서비스 워커가 켜지기 전에 JS·CSS 를 이미 받아 버려서 저장되지 않음.
      // 준비가 끝나면 그 파일들을 한 번 더 요청해 저장하게 함(브라우저 캐시에서 바로 나옴)
      await navigator.serviceWorker.ready;
      const files = performance.getEntriesByType("resource").map((r) => r.name)
        .filter((u) => u.startsWith(`${location.origin}/assets/`));
      if (navigator.serviceWorker.controller) await Promise.all(files.map((u) => fetch(u)));
      else navigator.serviceWorker.addEventListener("controllerchange", () => files.forEach((u) => void fetch(u)), { once: true });
    } catch (e) {
      console.warn("오프라인 기능을 켜지 못했어요", e); // 실패해도 앱은 평소처럼 동작
    }
  });
}
