/* =====================================================================
   SubmitButton.tsx — 제출 중이면 스스로 비활성화되는 버튼 (클라이언트)

   useFormStatus(): 이 버튼을 감싼 <form> 이 서버 액션을 실행 중인지 알려 주는 React 훅.
   Vite 버전에서는 Context의 busy 값을 직접 관리했는데, 여기서는 React가 대신 알려 줍니다.
   ===================================================================== */
"use client";

import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";
import { btn } from "@/shared/ui";

export default function SubmitButton({ children, className = btn("primary"), confirm, disabled = false }: {
  children: ReactNode;
  className?: string;
  confirm?: string;          // 있으면 누를 때 확인창을 띄움(삭제 버튼용)
  disabled?: boolean;        // 입력값이 잘못됐을 때 등, 제출 중이 아니어도 잠그고 싶을 때
}) {
  const { pending } = useFormStatus();
  return (
    <button
      className={className}
      disabled={pending || disabled}
      onClick={(e) => {
        // 확인창에서 "취소"를 누르면 폼 제출 자체를 막음
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
