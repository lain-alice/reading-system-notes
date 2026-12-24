# Reading Notes 모바일 앱 (React Native + Expo)

`vite-supabase`와 같은 계정·같은 데이터를 쓰는 안드로이드/iOS 앱입니다. 앱 제작과 배포를 공부하기 위한 버전입니다.

## 웹에서 그대로 가져온 것과 새로 만든 것

| 구분 | 파일 | 이유 |
|---|---|---|
| 그대로 | `src/shared/`, `src/lib/api.ts` | 화면과 상관없는 계산·데이터 코드 |
| 조금 수정 | `src/lib/supabase.ts`, `src/lib/LibraryContext.tsx` | 브라우저 기능(localStorage, document)을 앱 기능으로 교체 |
| 새로 작성 | `src/app/`, `src/components/`, `src/theme.ts` | HTML과 CSS가 없으므로 화면은 다시 만듦 |

읽는 순서: `app/_layout.tsx` → `components/ui.tsx` → `app/(tabs)/index.tsx` → `app/books/[id].tsx`

## 개발용으로 실행

```bash
cd mobile
npm install
cp .env.example .env   # Windows cmd: copy .env.example .env
npx expo start
```

`.env`에는 `vite-supabase/.env`와 같은 주소와 키를 넣습니다. 휴대폰과 컴퓨터를 같은 와이파이에 연결하고 QR 코드를 찍습니다.

휴대폰에 **Expo Go**가 필요하며, 이 프로젝트와 같은 **SDK 58**용이어야 합니다. 갤럭시용은 https://expo.dev/go 에서 SDK 58을 골라 설치할 수 있습니다.
맥에 Xcode가 있으면 터미널에서 `i`를 눌러 아이폰 시뮬레이터로도 볼 수 있습니다.

## 설치 파일 만들기 (EAS Build)

Expo 서버가 대신 빌드해 주므로 Windows에서도 됩니다. https://expo.dev 가입이 필요합니다.

```bash
npm install -g eas-cli
eas login
eas init                              # 내 Expo 계정에 프로젝트 등록 (app.json에 id가 추가됨)
eas env:push preview --path .env      # .env는 git에 없으므로 빌드 서버에 따로 등록
eas build --platform android --profile preview
```

끝나면 나오는 링크를 갤럭시에서 열어 APK를 설치합니다.

## 내 아이폰에 설치하기 (맥 + Xcode)

```bash
npx expo run:ios --device --configuration Release
```

처음에는 Xcode에서 `ios/`의 `.xcworkspace`를 열어 Signing & Capabilities → Team에 내 Apple ID를 고릅니다.
무료 Apple ID로 설치한 앱은 7일 뒤 만료되어 다시 설치해야 합니다.

## 스토어에 올리기

```bash
eas env:push production --path .env
eas build --platform all --profile production
eas submit --platform android         # 또는 ios
```

| | 안드로이드 (Google Play) | iOS (App Store) |
|---|---|---|
| 개발자 등록 | 한 번 결제 | Apple Developer Program, 매년 결제 |
| 시험 배포 | 비공개 테스트. 새 개인 계정은 테스터 12명이 14일 연속 참여해야 정식 출시 신청 가능 | TestFlight |
| 파일 | `.aab` | `.ipa` |

`app.json`의 `package`와 `bundleIdentifier`는 앱의 주민등록번호 같은 값이라, 한 번 스토어에 올리면 바꿀 수 없습니다.
스토어 심사를 받으려면 개인정보처리방침 주소와 **앱 안의 계정 삭제 기능**이 더 필요합니다(아직 없음).
