# Reading Notes — 같은 앱, 두 가지 구조

노션 **Reading System** 템플릿을 옮긴 독서노트 웹 앱을 두 가지 기술 조합으로 만들었습니다.
두 앱은 화면·기능·디자인이 같고, **데이터를 어디서 어떻게 읽고 쓰는지만** 다릅니다.

```
reading-notes/
├── shared/                 두 앱이 똑같이 쓰는 원본 파일 (각 프로젝트로 복사해서 사용)
│   ├── types.ts            데이터 타입 (노션 DB 5개 → Book, Task, Review, Quote, Journal)
│   ├── logic.ts            계산 함수 (보드 나누기, 평균 별점, 지표) = 노션의 롤업·수식
│   ├── styles.css          Tailwind 설정: 색·글꼴·크기 (스위스 스타일 × 책·노트)
│   ├── ui.ts               반복되는 Tailwind 클래스 묶음 (버튼, 입력칸, 섹션)
│   └── notion-seed.json    노션에서 옮긴 기록
├── vite-supabase/          ① Vite + React + TypeScript + Supabase
├── next-sqlite/            ② Next.js + Node.js + SQLite
├── desktop/                ①을 Electron 으로 감싼 맥 데스크탑 앱
├── css-original/           Tailwind 로 바꾸기 전 CSS 와 화면 코드 (비교용, 실행에는 쓰지 않음)
└── mobile/                 ①과 같은 계정·데이터를 쓰는 React Native(Expo) 앱 → mobile/README.md
```

**처음 실행한다면 → [SETUP.md](SETUP.md)** (clone부터 VS Code에서 실행하기까지)

## 기능 (두 앱 공통)

| 화면 | 내용 |
|---|---|
| 대시보드 `/` | 읽는 중·올해 완독·이번 달 기록 지표, 새 책 추가 버튼, 독서 진행 보드(할 일/진행중/완료·중단), 최근 기록 |
| 서재 `/library` | 새 책 추가 버튼, 상태별 필터, 목록 표 |
| 새 책 추가 `/books/new` | 제목·저자·출판사·상태 입력. 추가하면 그 책의 상세로 이동 |
| 책 상세 `/books/:id` | 속성·상태 변경·삭제, 읽기 작업(읽기 시작/완료/그만 읽기), 일기·밑줄·리뷰 쓰기와 목록 |
| 기록 `/notes` | 모든 책의 일기·밑줄·리뷰, 종류별 필터 |

---

## ① Vite + React + TS + Supabase 실행하기

**구조:** 브라우저 → (HTTPS) → Supabase(Postgres + 로그인). 직접 만드는 서버 코드가 없습니다.

1. [supabase.com](https://supabase.com)에서 새 프로젝트를 만듭니다.
2. 대시보드 **SQL Editor**에서 `vite-supabase/supabase/schema.sql`을 실행합니다(테이블과 RLS 생성).
3. 대시보드 **Authentication → Sign In / Providers → Email**에서, 연습용이라면
   "Confirm email"을 꺼 두면 가입 즉시 로그인할 수 있습니다.
4. **Project Settings → API**의 URL과 anon key를 `.env`에 넣습니다.
   ```bash
   cd vite-supabase
   cp .env.example .env    # 그리고 .env 를 열어 값 채우기
   npm install
   npm run dev             # http://localhost:5173
   ```
5. 앱에서 가입·로그인한 뒤, 노션 기록을 넣으려면 `supabase/notion-seed.sql`의 이메일을
   내 가입 이메일로 바꿔 SQL Editor에서 실행합니다.

### Vercel에 배포하기

1. Vercel에서 이 리포를 Import 하고 **Root Directory**를 `vite-supabase`로 지정합니다
   (Framework는 Vite로 자동 인식).
2. **Settings → Environment Variables**에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`를 넣습니다.
   `VITE_`로 시작하는 값은 빌드할 때 JS 파일에 그대로 박히므로 **공개해도 되는 키(anon / publishable)만** 넣습니다.
   데이터는 RLS가 지킵니다. `service_role` 키는 절대 넣지 않습니다.
3. `main`에 push하면 자동으로 다시 배포됩니다.
4. `vercel.json`의 rewrite는 `/library` 같은 주소에서 새로고침해도 `index.html`을 돌려주게 합니다.
   (페이지 이동은 브라우저의 react-router가 처리하므로, 서버에는 실제 `/library` 파일이 없습니다.)
5. Supabase **Authentication → URL Configuration**을 설정합니다. 안 하면 가입 확인 메일의 링크가
   기본값인 `http://localhost:3000`으로 가서 "사이트에 연결할 수 없음"이 뜹니다.
   - **Site URL**: 배포 주소 (예: `https://reading-notes-beige.vercel.app`)
   - **Redirect URLs**: 배포 주소와 `http://localhost:5173` 둘 다 추가
   가입할 때 코드가 `emailRedirectTo: window.location.origin`을 보내므로, 목록에 있는 주소라면
   가입한 그 사이트로 돌아옵니다.

Next.js + SQLite 버전은 Vercel처럼 서버리스 환경에서는 DB 파일이 유지되지 않아 배포에 맞지 않습니다
(로컬 학습용, 또는 디스크가 있는 서버·Turso 같은 원격 SQLite로 바꿔야 함).

### 휴대폰에 설치하기 (PWA)

배포된 사이트를 휴대폰에서 열고 홈 화면에 추가하면 앱처럼 전체 화면으로 열립니다.

- **갤럭시(Chrome)**: 메뉴 ⋮ → "홈 화면에 추가" → "설치"
- **아이폰(Safari)**: 공유 버튼 → "홈 화면에 추가". 설치한 앱에서 한 번 더 로그인해야 합니다

| 파일 | 역할 |
|---|---|
| `public/manifest.webmanifest` | 앱 이름, 아이콘, 전체 화면 여부 |
| `public/sw.js` | 서비스 워커. 화면 파일을 저장해 인터넷이 끊겨도 앱이 열리게 함 (기록은 저장하지 않음) |
| `src/pwa.ts` | 서비스 워커 등록. `npm run dev`에서는 꺼져 있음 |

오프라인 동작은 `npm run build` 후 `npm run preview`로 확인합니다.

### 데스크탑 앱으로 만들기 (Electron)

`desktop/`은 ①의 빌드 결과를 창에 담는 그릇입니다. 화면 코드는 따로 없고, 데이터도 같은 Supabase에 저장됩니다.
먼저 `vite-supabase`에서 `npm install`과 `.env` 설정을 마쳐야 합니다(`.env` 값은 빌드할 때 들어갑니다).

```bash
cd desktop
npm install
npm start        # 웹 앱을 빌드하고 데스크탑 창으로 실행
npm run dist     # 설치 파일 만들기 → desktop/release/*.dmg
```

- 화면을 고치면서 볼 때: `vite-supabase`에서 `npm run dev`를 켜 두고, 다른 터미널의 `desktop`에서 `npm run dev`
- 화면을 고친 뒤 설치된 앱에도 반영하려면 `npm run dist`로 다시 만들어 설치합니다(웹과 달리 자동 배포되지 않음)
- 애플 개발자 인증서로 서명하지 않은 개인용 앱입니다. 다른 맥에 보내면 보안 경고가 뜹니다

## ② Next.js + SQLite 실행하기

**구조:** 브라우저 → Next.js 서버(Node.js) → SQLite 파일(`data/reading.db`). 로그인 없이 나 혼자 쓰는 앱입니다.

```bash
cd next-sqlite
npm install
npm run seed      # 노션 기록을 data/reading.db 에 넣기 (선택)
npm run dev       # http://localhost:3000
```

`http://localhost:3000/api/library`에서 전체 데이터를 JSON으로 볼 수 있습니다.

배포: SQLite 파일이 서버 디스크에 있어야 하므로 Vercel 같은 서버리스에는 맞지 않습니다.
Fly.io·Railway·VPS처럼 **디스크가 유지되는 서버**에서 `npm run build && npm start`로 실행합니다.

---

## 두 구조 비교

### 데이터가 오가는 길

```
① Vite + Supabase                         ② Next.js + SQLite
┌──────────── 브라우저 ────────────┐      ┌──── 브라우저 ────┐
│ React 앱 (모든 코드가 여기서 실행) │      │ 완성된 HTML 표시  │
│  api.ts → supabase-js            │      │ + 작은 클라이언트 │
└──────────────┬───────────────────┘      │   컴포넌트 몇 개  │
               │ HTTPS (REST)              └────────┬─────────┘
┌──────────────▼───────────────────┐               │ 페이지 요청 / 서버 액션(POST)
│ Supabase                          │      ┌────────▼─────────────────────┐
│  Auth(로그인) · REST API 자동 생성 │      │ Next.js 서버 (Node.js)        │
│  Postgres + RLS(내 행만 허용)      │      │  서버 컴포넌트: queries.ts    │
└───────────────────────────────────┘      │  서버 액션:   actions.ts      │
                                           │  better-sqlite3 → reading.db  │
                                           └───────────────────────────────┘
```

### 같은 일을 하는 파일 대응표

| 하는 일 | ① Vite + Supabase | ② Next.js + SQLite |
|---|---|---|
| 테이블 정의 | `supabase/schema.sql` (Postgres, RLS 포함) | `db/schema.sql` (SQLite) |
| DB 연결 | `src/lib/supabase.ts` | `lib/db.ts` |
| 읽기 | `src/lib/api.ts` `fetchLibrary()` — 브라우저에서 | `lib/queries.ts` `getLibrary()` — 서버에서 |
| 쓰기 | `src/lib/api.ts` `addBook()` 등 — 브라우저에서 | `app/actions.ts` `createBook()` 등 — 서버에서 |
| 불러온 데이터 공유 | `src/lib/LibraryContext.tsx` (Context + useState) | 필요 없음 (각 페이지가 서버에서 바로 읽음) |
| 주소 ↔ 화면 | `src/App.tsx`의 라우터 표 | `app/` 폴더 구조 그 자체 |
| 로딩 상태 | `if (!lib) return "불러오는 중…"` | 없음 (HTML이 데이터와 함께 도착) |
| 저장 중 버튼 잠금 | Context의 `busy` | `SubmitButton`의 `useFormStatus()` |
| 필터 상태 | `useState` (새로고침하면 초기화) | 주소 `?status=소장` (북마크 가능) |
| 로그인 | Supabase Auth (`Login.tsx`) | 없음 (혼자 쓰는 로컬 앱) |
| 보안 | DB의 RLS 정책 | 서버 코드가 유일한 출입구. 브라우저는 DB에 닿지 않음 |

### 장단점

| | ① Vite + React + TS + Supabase | ② Next.js + SQLite |
|---|---|---|
| 배우기 | React만 알면 됨. 코드가 모두 브라우저에서 돌아 흐름이 단순 | 서버/클라이언트 컴포넌트 구분, 서버 액션 등 Next.js 개념이 추가 |
| 여러 기기 | ✅ 어디서든 로그인하면 같은 기록 | ❌ 서버가 켜진 곳에서만 (배포하면 가능하지만 로그인을 직접 붙여야 함) |
| 첫 화면 | 빈 화면 → 데이터 요청 → 표시 (잠깐 "불러오는 중") | 데이터가 채워진 HTML이 바로 옴 |
| 배포 | 정적 파일이라 무료 호스팅 어디든 | 디스크가 있는 Node 서버 필요 |
| 비용·의존 | Supabase 무료 플랜. 외부 서비스에 의존 | 내 컴퓨터만 있으면 됨. 인터넷 없이도 동작 |
| 데이터 직접 보기 | Supabase 대시보드의 표 편집기 | `data/reading.db`를 DB Browser for SQLite 등으로 열기 |
| 서버 코드 | 없음 (RLS가 대신) | `actions.ts`·`queries.ts`에서 SQL을 직접 작성 |

**어느 쪽이 맞나**
- 휴대폰·PC에서 함께 쓰는 실사용 앱 → ①
- 웹이 서버에서 어떻게 동작하는지(SQL, 서버 렌더링, 폼 처리) 배우기 → ②
- 둘을 합치는 것도 흔합니다: **Next.js + Supabase**(서버 컴포넌트에서 Supabase를 읽기)

## 디자인 메모

- **Tailwind CSS v4:** 화면 코드에 클래스를 직접 적습니다. 바꾸기 전과의 비교는 [css-original/README.md](css-original/README.md)에 있습니다. VS Code 확장 **Tailwind CSS IntelliSense**를 설치하면 자동 완성과 실제 CSS 미리보기가 됩니다.
- **스위스 스타일:** 12칸 그리드, 산세리프(Pretendard) 한 가족, 왼쪽 정렬, 크기·굵기 대비로만 위계를 만듭니다.
- **색:** 미색 종이(`#f3f1ec`)와 먹색(`#111`)만 씁니다. 상태도 색 대신 기호(○ ◐ ● ×)로 표시합니다.
- **구분선:** 굵은 선(2–3px)은 섹션의 시작, 얇은 선(1px)은 항목 사이입니다.
- **책:** 표지는 검은 책등이 있는 종이 카드입니다.
- **노트:** 일기와 입력칸에 줄 노트처럼 가로줄을 깝니다.
- **다크 모드:** 시스템 설정을 따라 먹지 위 흰 글씨로 바뀝니다.

`shared/`를 고친 뒤에는 각 프로젝트로 다시 복사하세요.

```bash
cp shared/types.ts shared/logic.ts shared/ui.ts vite-supabase/src/shared/ && cp shared/styles.css vite-supabase/src/styles.css
cp shared/types.ts shared/logic.ts shared/ui.ts next-sqlite/shared/ && cp shared/styles.css next-sqlite/app/globals.css
cp shared/types.ts shared/logic.ts mobile/src/shared/
```
