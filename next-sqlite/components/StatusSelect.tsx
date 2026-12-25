/* =====================================================================
   StatusSelect.tsx — 고르면 바로 저장되는 책 상태 선택 (클라이언트)
   select 의 값이 바뀌면 감싼 form 을 제출(requestSubmit) → 서버 액션 실행

   주의: React 19는 서버 액션이 끝나면 그 form 을 자동으로 reset 합니다.
   reset 은 입력칸을 "처음 그려질 때의 defaultValue"로 되돌리므로, 그대로 두면
   방금 고른 값이 예전 값으로 돌아가 보입니다. form 에 key={value} 를 주면
   저장된 값이 바뀔 때 form 을 새로 만들어 새 defaultValue 로 시작합니다.
   ===================================================================== */
"use client";

import { BOOK_STATUSES, type BookStatus } from "@/shared/types";
import { ui } from "@/shared/ui";

export default function StatusSelect({ value, action }: { value: BookStatus; action: (fd: FormData) => Promise<void> }) {
  return (
    <form key={value} action={action}>
      <select className={ui.selectInline} name="status" aria-label="상태" defaultValue={value} onChange={(e) => e.currentTarget.form?.requestSubmit()}>
        {BOOK_STATUSES.map((s) => <option key={s}>{s}</option>)}
      </select>
    </form>
  );
}
