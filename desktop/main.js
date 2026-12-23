/* =====================================================================
   main.js — Electron 의 "메인 프로세스". 데스크탑 앱을 켜면 가장 먼저 실행됩니다.

   Electron = Chromium(화면) + Node.js(컴퓨터 기능)를 묶은 것. 프로세스가 둘로 나뉩니다.
     - 메인 프로세스(이 파일): 창 만들기, 메뉴, 파일 접근. Node.js 로 실행됨
     - 렌더러 프로세스: 창 안의 화면. 여기서는 vite-supabase 를 빌드한 웹 앱이 그대로 들어감
   그래서 화면 코드는 한 줄도 새로 만들지 않고, 웹 앱을 "담을 그릇"만 만듭니다.
   데이터도 웹과 똑같이 Supabase 에 저장되어, 같은 계정이면 같은 기록이 보입니다.
   ===================================================================== */
import { app, BrowserWindow, Menu, net, protocol, session, shell } from "electron";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

// npm run dev 로 켜면 빌드한 파일 대신 Vite 개발 서버를 띄움(코드를 저장하면 바로 반영)
const isDev = !app.isPackaged && process.argv.includes("--dev");

const APP_ORIGIN = "app://reading-notes";
const START_URL = isDev ? "http://localhost:5173" : APP_ORIGIN;

// 웹 앱 빌드 결과가 있는 폴더. 설치된 앱 안에서는 renderer/ 로 복사돼 있음(package.json 의 build.files)
const WEB_ROOT = app.isPackaged
  ? path.join(import.meta.dirname, "renderer")
  : path.join(import.meta.dirname, "../vite-supabase/dist");

/* ---------- 1. 전용 주소 app:// ----------
   index.html 을 file:// 로 바로 열면 두 가지가 깨집니다.
     - /assets/… 같은 절대 경로가 컴퓨터의 맨 위 폴더를 가리킴
     - react-router 가 /library 같은 주소를 쓸 수 없음
   그래서 app://reading-notes 라는 전용 주소를 만들고, 요청이 오면 파일을 찾아 돌려줍니다.
   standard: 일반 웹 주소처럼 경로를 해석 / secure: https 처럼 안전한 주소로 취급
   (로그인 정보를 담는 localStorage 도 이 주소에 묶여 저장됩니다) */
protocol.registerSchemesAsPrivileged([
  { scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

// CSP: 이 화면이 접속해도 되는 곳의 목록. 목록에 없는 곳의 스크립트나 요청은 막힙니다.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://fonts.googleapis.com",
  "font-src 'self' https://cdn.jsdelivr.net https://fonts.gstatic.com",
  "img-src 'self' data:",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
  "object-src 'none'",
  "base-uri 'none'",
].join("; ");

async function serveApp(request) {
  const { host, pathname } = new URL(request.url);
  if (host !== "reading-notes") return new Response("Not found", { status: 404 });

  let file = path.join(WEB_ROOT, decodeURIComponent(pathname));
  // ../ 같은 경로로 앱 폴더 밖의 파일을 읽지 못하게 막음
  const inside = file.startsWith(WEB_ROOT + path.sep);
  // 실제 파일이 없는 주소(/library 등)는 index.html 을 돌려줌 = vercel.json 의 rewrite 와 같은 역할
  if (!inside || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    file = path.join(WEB_ROOT, "index.html");
  }

  const res = await net.fetch(pathToFileURL(file).toString());
  const headers = new Headers(res.headers);
  headers.set("Content-Security-Policy", CSP);
  return new Response(res.body, { status: res.status, headers });
}

/* ---------- 2. 창 크기 기억하기 ----------
   앱마다 주어지는 개인 폴더(userData)에 작은 JSON 파일로 저장합니다. */
const boundsFile = () => path.join(app.getPath("userData"), "window.json");

function loadBounds() {
  try {
    const { width, height } = JSON.parse(fs.readFileSync(boundsFile(), "utf8"));
    if (width >= 400 && height >= 400) return { width, height };
  } catch {
    // 처음 실행이라 파일이 없으면 아래 기본값 사용
  }
  return { width: 1200, height: 820 };
}

/* ---------- 3. 창 만들기 ---------- */
let win = null;

function createWindow() {
  win = new BrowserWindow({
    ...loadBounds(),
    minWidth: 400,
    minHeight: 500,
    title: "Reading Notes",
    backgroundColor: "#f3f1ec", // 화면이 그려지기 전에 흰색이 번쩍이지 않도록 종이색으로
    // 화면 쪽 코드가 컴퓨터 기능에 직접 닿지 못하게 분리. 모두 기본값이지만 중요해서 적어 둡니다.
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false },
  });

  win.on("close", () => {
    try {
      fs.writeFileSync(boundsFile(), JSON.stringify(win.getNormalBounds()));
    } catch {
      // 크기를 저장하지 못해도 앱을 닫는 데는 문제가 없으므로 넘어감
    }
  });
  win.on("closed", () => {
    win = null;
  });
  win.loadURL(START_URL);
}

/** 메뉴의 "대시보드 / 서재 / 기록". 창이 닫혀 있으면 새로 엽니다. */
function goTo(pathname) {
  if (!win) createWindow();
  win.loadURL(START_URL + pathname);
  win.focus();
}

// 앱 밖의 주소는 앱 창이 아니라 기본 브라우저(Safari, Chrome)에서 열리게 함
app.on("web-contents-created", (_event, contents) => {
  const openOutside = (url) => {
    if (url.startsWith("https://")) shell.openExternal(url);
  };
  contents.setWindowOpenHandler(({ url }) => {
    openOutside(url);
    return { action: "deny" };
  });
  contents.on("will-navigate", (event) => {
    if (event.url === START_URL || event.url.startsWith(`${START_URL}/`)) return;
    event.preventDefault();
    openOutside(event.url);
  });
});

/* ---------- 4. 메뉴 ----------
   role 을 쓰면 이름·단축키·동작이 자동으로 채워집니다.
   맥에서는 editMenu 가 없으면 Cmd+C / Cmd+V 도 동작하지 않으니 꼭 넣어야 합니다. */
function buildMenu() {
  return Menu.buildFromTemplate([
    ...(process.platform === "darwin" ? [{ role: "appMenu" }] : [{ role: "fileMenu" }]),
    { role: "editMenu" },
    {
      label: "이동",
      submenu: [
        { label: "대시보드", accelerator: "CmdOrCtrl+1", click: () => goTo("/") },
        { label: "서재", accelerator: "CmdOrCtrl+2", click: () => goTo("/library") },
        { label: "기록", accelerator: "CmdOrCtrl+3", click: () => goTo("/notes") },
      ],
    },
    { role: "viewMenu" },
    { role: "windowMenu" },
  ]);
}

/* ---------- 5. 앱의 시작과 끝 ---------- */
// 이미 켜져 있는데 또 실행하면, 새로 켜지 않고 원래 창을 앞으로 가져옴
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (!win) return createWindow();
    if (win.isMinimized()) win.restore();
    win.focus();
  });

  app.whenReady().then(() => {
    protocol.handle("app", serveApp);
    // 카메라·위치 같은 권한은 이 앱에 필요 없으므로 모두 거절
    session.defaultSession.setPermissionRequestHandler((_wc, _permission, callback) => callback(false));
    Menu.setApplicationMenu(buildMenu());
    createWindow();
    // 맥: 창을 모두 닫은 뒤 Dock 아이콘을 누르면 창을 다시 엶
    app.on("activate", () => {
      if (!win) createWindow();
    });
  });

  // 맥 앱은 창을 닫아도 계속 켜져 있는 것이 관례(Cmd+Q 로 종료). 다른 OS 는 바로 종료
  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });
}
