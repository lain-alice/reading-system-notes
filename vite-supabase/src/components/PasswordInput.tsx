/* PasswordInput.tsx — 눈 모양 버튼으로 입력한 비밀번호를 보거나 숨길 수 있는 입력칸.

   원리: <input type="password"> 는 글자를 ●로 가리고, type="text" 로 바꾸면 그대로 보입니다.
   그래서 "보이는 중인가?"를 state 하나(visible)로 들고, type 을 그 값에 따라 바꿔 줍니다.

   ComponentProps<"input"> = <input> 이 받을 수 있는 모든 속성(id, value, onChange …)의 타입.
   Omit 으로 type 만 빼서, 부모가 실수로 type 을 넘겨 이 기능을 덮어쓰지 못하게 합니다. */
import { useState, type ComponentProps, type MouseEvent } from "react";
import { ui } from "../shared/ui";

export default function PasswordInput(props: Omit<ComponentProps<"input">, "type">) {
  const [visible, setVisible] = useState(false);

  function toggle(e: MouseEvent<HTMLButtonElement>) {
    setVisible((prev) => !prev); // 이전 값을 뒤집기
    // 버튼을 누르면 포커스가 버튼으로 옮겨 가서, 그 상태로 엔터를 치면
    // 로그인 대신 이 버튼이 또 눌립니다. 그래서 포커스를 입력칸으로 돌려놓습니다.
    // e.detail 은 마우스 클릭 횟수(키보드로 누르면 0). 키보드 사용자는 버튼에 그대로 둡니다.
    if (e.detail > 0) e.currentTarget.parentElement?.querySelector("input")?.focus();
  }

  return (
    <div className="relative">
      {/* {...props}: 부모가 준 속성을 input 에 그대로 펼쳐 넣기 (value, onChange, required …) */}
      <input {...props} className={`${ui.input} pr-11 [&::-ms-reveal]:hidden`} type={visible ? "text" : "password"} />
      <button
        type="button" // button 의 기본값은 submit 이라, 이걸 빼면 누를 때 폼이 제출돼 버립니다
        className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center text-gray hover:text-ink aria-pressed:text-ink"
        onClick={toggle}
        aria-label={visible ? "비밀번호 숨기기" : "비밀번호 보기"} // 화면 낭독기용 이름
        aria-pressed={visible} // 켜짐/꺼짐 상태가 있는 버튼임을 알려 줌
      >
        {visible ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  );
}

/* 아이콘은 라이브러리 없이 SVG 를 직접 그립니다. stroke="currentColor" 라서
   글자색(CSS color)을 따라가고, 다크 모드에서도 자동으로 색이 바뀝니다. */
function EyeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-2.6 3.6" />
      <path d="M6.6 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      <path d="M2 2l20 20" />
    </svg>
  );
}
