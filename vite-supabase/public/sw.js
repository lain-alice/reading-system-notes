/* =====================================================================
   sw.js — 서비스 워커. 웹 페이지와 인터넷 사이에 서서 요청을 가로채는 작은 프로그램

   하는 일은 하나: 앱의 "껍데기"(HTML·JS·CSS)를 휴대폰에 저장해 두고,
   인터넷이 끊겨도 앱 화면이 열리게 합니다.

   일부러 하지 않는 일: Supabase 요청은 건드리지 않습니다. 기록을 저장해 두면
   오래된 내용이 보이거나, 로그아웃한 뒤에도 기기에 기록이 남을 수 있기 때문입니다.

   ※ public/ 안의 파일은 Vite 가 변환하지 않고 그대로 복사하므로 순수 JS 로 씁니다.
   ===================================================================== */
const CACHE = "reading-notes-v1"; // 저장 방식을 바꿀 때 숫자를 올리면 예전 저장본은 아래 activate 에서 지워짐

// 설치: 첫 화면을 미리 저장
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add("/")));
  self.skipWaiting(); // 예전 서비스 워커가 끝나길 기다리지 않고 바로 교체
});

// 활성화: 이름이 다른 예전 저장본 정리
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  // 우리 사이트의 파일을 읽는 요청만 다룸. Supabase(다른 주소)와 저장(POST)은 그대로 통과
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  // 페이지 이동: 인터넷 먼저 → 실패하면 저장해 둔 첫 화면.
  // 인터넷이 되면 항상 최신 HTML 을 받으므로, 배포한 새 버전이 바로 보입니다.
  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request));
    return;
  }

  // /assets/index-Ab12Cd.js 처럼 이름에 내용의 지문이 붙은 파일은 내용이 절대 바뀌지 않음
  // (바뀌면 이름도 바뀜) → 저장본이 있으면 인터넷을 거치지 않고 바로 사용
  if (url.pathname.startsWith("/assets/")) event.respondWith(cacheFirst(event));
});

// 서버가 응답에 "Vary: Origin" 을 붙이면, 요청 방식이 조금만 달라도 저장본을 못 찾습니다.
// 우리 파일은 누가 요청하든 내용이 같으므로 그 조건을 무시합니다.
const MATCH = { ignoreVary: true };

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    // 어느 주소로 들어와도 같은 index.html 이므로(SPA) "/" 한 곳에만 저장
    if (response.ok) await cache.put("/", response.clone());
    return response;
  } catch {
    return (await cache.match("/", MATCH)) ?? Response.error();
  }
}

async function cacheFirst(event) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(event.request, MATCH);
  if (saved) return saved;
  const response = await fetch(event.request);
  // 없는 파일을 요청하면 index.html 이 올 수 있으므로(vercel.json), HTML 은 저장하지 않음
  const isHtml = response.headers.get("content-type")?.includes("text/html");
  if (response.ok && !isHtml) event.waitUntil(cache.put(event.request, response.clone()).then(() => prune(cache)));
  return response;
}

// 새로 배포할 때마다 파일 이름이 바뀌어 옛 파일이 쌓이므로, 최근 것만 남김
async function prune(cache) {
  const assets = (await cache.keys()).filter((r) => new URL(r.url).pathname.startsWith("/assets/"));
  await Promise.all(assets.slice(0, -12).map((r) => cache.delete(r, MATCH)));
}
