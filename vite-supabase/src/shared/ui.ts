/* =====================================================================
   ui.ts — 여러 화면에서 반복되는 Tailwind 클래스 묶음 (두 프로젝트가 같은 파일을 씁니다)

   한 곳에서만 쓰는 모양은 화면 코드에 바로 적고, 두 곳 이상에서 쓰는 것만 여기에 이름을 붙입니다.
   결국 "그냥 글자(문자열)"이므로 className={ui.section} 처럼 넣으면 됩니다.

   ※ 주의 1: 클래스 이름은 반드시 완성된 글자로 적어야 합니다.
     Tailwind 는 코드를 실행하지 않고 글자만 훑어보므로 `text-${size}` 처럼 조립하면 못 찾습니다.
   ※ 주의 2: 같은 속성을 두 번 쓰지 않습니다(예: px-1 과 px-3 을 함께).
     className 에 적은 순서가 아니라 Tailwind 가 만든 CSS 의 순서로 승부가 나기 때문입니다.
     그래서 버튼은 아래 btn() 처럼 종류에 따라 하나만 고르게 했습니다.
   ===================================================================== */

/** 입력칸 공통: 밑줄 한 줄만 있는 종이. aria-invalid: 는 값이 잘못됐을 때만 적용 */
const control = "bg-card border-b border-ink aria-invalid:border-b-2 aria-invalid:border-danger";

export const ui = {
  // 페이지 제목
  pageHead: "border-b border-ink pt-10 pb-6",
  pageTitle: "text-page leading-[1.02] font-extrabold tracking-[-0.04em]",
  pageSub: "mt-2.5 text-gray",

  // 섹션: 위쪽 굵은 선이 섹션을 연다
  section: "mt-12",
  sectionHead: "mb-4 flex items-baseline justify-between gap-3 border-t-2 border-ink pt-2.5",
  sectionTitle: "text-md font-bold tracking-[0.02em]",
  sectionNote: "text-sm text-gray",

  // 폼
  formStack: "grid gap-3",
  formRow: "grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] items-end gap-3",
  field: "grid gap-1",
  label: "text-xs text-gray",
  input: `${control} min-h-[42px] w-full px-2.5 py-2`,
  inputSmall: `${control} min-h-9 w-full px-2 py-1`,
  selectInline: `${control} min-h-[34px] w-auto px-2 py-0.5 text-md`,
  textarea: `${control} min-h-35 w-full resize-y ruled-lines bg-local px-2.5`,
  fieldError: "text-xs text-danger",

  // 읽기 작업의 버튼 줄
  actions: "mt-2 flex flex-wrap gap-1.5",

  // 필터: 휴대폰에서는 한 줄로 옆으로 밀고, sm(561px) 이상에서는 줄바꿈
  filters: "mb-[18px] flex w-fit max-w-full overflow-x-auto border border-ink sm:flex-wrap sm:overflow-visible",

  // 로그인·안내 화면
  centerPage: "grid min-h-screen place-items-center p-gutter",
  loginBox: "w-[min(420px,100%)] border-t-3 border-ink pt-4",
  loginTitle: "mb-6 font-title text-login leading-none font-semibold tracking-[-0.04em]",

  // 기타
  stars: "text-sm tracking-[2px]",
  empty: "py-3 text-sm text-gray",
  notice: "my-4 border-y border-ink py-3 text-sm",
};

/** 필터 버튼 하나. on = 지금 고른 것 */
export function filterItem(on: boolean) {
  return "min-h-10 flex-none cursor-pointer border-r border-ink px-3 py-1.5 text-sm last:border-r-0 sm:min-h-0 "
    + (on ? "bg-ink text-paper no-underline" : "");
}

/** 버튼. 사용 예: btn("primary"), btn("ghost", "sm") */
export function btn(kind: "primary" | "line" | "ghost" = "line", size: "md" | "sm" = "md") {
  const base = "inline-flex cursor-pointer items-center justify-center border font-semibold disabled:cursor-default disabled:opacity-40";
  const color = {
    primary: "border-ink bg-ink text-paper hover:no-underline hover:opacity-85",
    line: "border-ink hover:bg-paper-2 hover:no-underline",
    ghost: "border-transparent text-gray hover:text-ink hover:underline",
  }[kind];
  // pointer-coarse: 손가락으로 누르는 기기에서는 작은 버튼도 40px 로
  const height = { md: "min-h-10 text-sm", sm: "min-h-8 text-xs pointer-coarse:min-h-10" }[size];
  const padding = kind === "ghost" ? "px-1" : size === "sm" ? "px-2.5" : "px-3.5";
  return `${base} ${color} ${height} ${padding}`;
}
