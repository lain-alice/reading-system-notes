# Tailwind로 바꾸기 전 원본 (비교용)

앱은 이 폴더를 쓰지 않습니다. 직접 만든 CSS와 Tailwind를 나란히 비교하며 공부하기 위한 보관본입니다.

| 원본 | 지금 |
|---|---|
| `styles.css` | `shared/styles.css`(재료) + `shared/ui.ts`(반복되는 묶음) |
| `vite-supabase/` 화면 코드 | `vite-supabase/src/`의 같은 이름 파일 |
| `next-sqlite/` 화면 코드 | `next-sqlite/app`, `next-sqlite/components`의 같은 이름 파일 |

VS Code에서 원본 파일을 우클릭 → **비교를 위해 선택**, 지금 파일을 우클릭 → **선택한 항목과 비교**를 누르면 바뀐 줄이 보입니다.
처음에는 `components/Cover.tsx`, 그다음 `components/EntryList.tsx`를 추천합니다.

## 문법 대응

| 하고 싶은 것 | CSS | Tailwind |
|---|---|---|
| 여백 | `padding: 12px 0` | `py-3` (1 = 4px) |
| 우리 색 | `color: var(--gray)` | `text-gray` (`@theme`의 `--color-gray`) |
| 정해진 값이 없을 때 | `gap: 22px` | `gap-[22px]` |
| 마우스를 올렸을 때 | `.btn:hover { … }` | `hover:bg-paper-2` |
| 화면 폭 | `@media (max-width: 860px)` | `lg:col-span-4` (반대로 휴대폰이 기본, 넓을 때 추가) |
| 첫 번째 항목 | `.figure:first-child` | `first:border-l-0` |
| 속성에 따라 | `[aria-selected="true"]` | `aria-selected:font-bold` |
| 다크 모드 | `@media (prefers-color-scheme: dark)`에서 변수 교체 | 같은 방식 (`shared/styles.css`) |

## 이름 대응

| 원래 클래스 | 지금 |
|---|---|
| `btn primary`, `btn small ghost` | `btn("primary")`, `btn("ghost", "sm")` |
| `section`, `section-head`, `field`, `empty` … | `ui.section`, `ui.sectionHead`, `ui.field`, `ui.empty` … |
| `filters`와 `on` | `ui.filters`, `filterItem(on)` |
| `figure` | `Dashboard`의 `Figure` 컴포넌트 |
| `status`와 `data-s` | `Status` 컴포넌트 |
| `entry`, `task`, `cover`, `board` 등 한 곳에서만 쓰던 것 | 각 화면 코드에 직접 |

## 일부러 달라진 점

- 날짜 입력칸이 2px 낮아져 옆 칸과 높이가 맞습니다(Tailwind 기본값).
- 손가락으로 누르는 기기에서는 마우스용 `hover:` 효과가 나오지 않습니다.
- 서재 표에서 마우스를 올렸을 때 제목 줄은 더 이상 색이 바뀌지 않습니다.
- 페이지 제목과 책 제목 글자를 조금 줄였고, 맨 위 Reading Notes 에는 마우스를 올려도 밑줄이 생기지 않습니다.

## 원본을 실행해 보기

바꾸기 직전의 커밋을 옆 폴더에 꺼내면 두 버전을 동시에 켤 수 있습니다.

```bash
git worktree add ../reading-notes-css 6a05bbc
```

`../reading-notes-css/vite-supabase`에 `.env`를 복사하고 `npm install`, `npm run dev`를 실행합니다.
다 봤으면 `git worktree remove --force ../reading-notes-css`로 지웁니다.
