# clone부터 VS Code에서 실행하기까지

앱은 폴더마다 독립적입니다. 필요한 것만 골라 실행하면 됩니다.

| 폴더 | 앱 | `.env` | 실행 명령 | 열리는 곳 |
|---|---|---|---|---|
| `vite-supabase` | 웹 (Vite + Supabase) | 필요 | `npm run dev` | http://localhost:5173 |
| `next-sqlite` | 웹 (Next.js + SQLite) | 없음 | `npm run dev` | http://localhost:3000 |
| `mobile` | 휴대폰 앱 (React Native) | 필요 | `npx expo start` | Expo Go, 시뮬레이터 |
| `desktop` | 데스크탑 앱 (Electron) | `vite-supabase`의 것을 사용 | `npm start` | 새 창 |

## 1. 준비물

- [VS Code](https://code.visualstudio.com)
- [Git](https://git-scm.com)
- [Node.js](https://nodejs.org) LTS: 22.13 이상 또는 24.3 이상

```bash
node -v
```

## 2. 내려받아 VS Code로 열기

```bash
git clone https://github.com/lain-alice/reading-system-notes.git
```

VS Code에서 **파일 → 폴더 열기**로 `reading-system-notes`를 엽니다.
**터미널 → 새 터미널**을 누르면 아래쪽에 터미널이 열립니다.

아래 3~6번은 모두 이 맨 위 폴더에서 시작합니다. 앱을 두 개 이상 켤 때는 터미널을 하나씩 더 엽니다.

## 3. 웹 앱: vite-supabase

```bash
cd vite-supabase
```
```bash
npm install
```

`.env.example`을 복사해 `.env`를 만듭니다.

맥:
```bash
cp .env.example .env
```
Windows (명령 프롬프트):
```bash
copy .env.example .env
```

VS Code에서 `.env`를 열어 두 값을 채우고 저장합니다. 값은 [Supabase 대시보드](https://supabase.com/dashboard)의 **Project Settings → API Keys**(주소는 **Data API**)에 있습니다.

```
VITE_SUPABASE_URL=https://프로젝트주소.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...
```

`sb_secret_`이나 `service_role` 키는 절대 넣지 않습니다.

```bash
npm run dev
```

## 4. 웹 앱: next-sqlite

```bash
cd next-sqlite
```
```bash
npm install
```

노션에서 옮긴 기록 넣기(선택, 처음 한 번만):
```bash
npm run seed
```
```bash
npm run dev
```

기록은 `next-sqlite/data/reading.db` 파일에 저장되고 GitHub에는 올라가지 않습니다. **폴더를 지우기 전에 이 파일을 따로 복사해 두세요.** 앱을 끈 상태에서 복사합니다.

## 5. 휴대폰 앱: mobile

```bash
cd mobile
```
```bash
npm install
```

3번처럼 `.env.example`을 `.env`로 복사하고 값을 채웁니다. 값은 `vite-supabase/.env`와 같고 이름만 다릅니다.

```
EXPO_PUBLIC_SUPABASE_URL=https://프로젝트주소.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
```
```bash
npx expo start
```

- **갤럭시**: [expo.dev/go](https://expo.dev/go)에서 **SDK 58용** Expo Go를 설치합니다. 컴퓨터와 같은 와이파이에서 QR 코드를 찍거나, Expo Go 첫 화면에 뜬 Reading Notes를 누릅니다.
- **아이폰 시뮬레이터(맥)**: Xcode를 설치하고 아래 설정을 한 번 한 뒤, Expo 터미널에서 `i`를 누릅니다.

```bash
sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
```
```bash
sudo xcodebuild -runFirstLaunch
```
```bash
xcodebuild -downloadPlatform iOS
```

설치 파일 만들기와 스토어 배포는 [mobile/README.md](mobile/README.md)에 있습니다.

## 6. 데스크탑 앱: desktop

3번의 `npm install`과 `.env`를 먼저 끝내야 합니다.

```bash
cd desktop
```
```bash
npm install
```
```bash
npm start
```

## 다음부터는

- **끄기**: 터미널에서 `Ctrl + C`
- **다시 켜기**: 해당 폴더로 가서 실행 명령만 입력
- **새 코드 받기**: `git pull`. `package.json`이 바뀌었으면 그 폴더에서 `npm install`을 다시 실행
- **`.env`를 고친 뒤**: 껐다가 다시 켜야 적용됨

## 막힐 때

| 증상 | 해결 |
|---|---|
| `Cannot find package …` | 그 폴더에서 `npm install`을 하지 않은 것 |
| "Supabase 설정이 필요해요" 화면 | `.env`가 없거나 값이 비어 있음. 채운 뒤 다시 실행 |
| Expo에서 `i`를 눌러도 반응이 없음 | 키보드가 한글 상태인지 확인하고 영문으로 바꾸기 |
| `Unable to find application named 'Simulator'` | Xcode 27부터 Device Hub로 바뀜. `open /Applications/Xcode.app/Contents/Applications/DeviceHub.app` |
| 시뮬레이터 목록에 `(Shutdown)` | 오류가 아니라 꺼져 있다는 뜻. `i`를 누르면 켜짐 |
| 갤럭시에서 `Something went wrong` | 같은 와이파이인지, Expo Go가 SDK 58용인지 확인. 안 되면 `npx expo start --tunnel` |
| 터미널에 `chrome-extension://…` 오류 | 브라우저 확장 프로그램의 오류. 이 앱과 관계없음 |
