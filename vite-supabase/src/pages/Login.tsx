/* Login.tsx — 이메일·비밀번호 로그인/가입. 인증은 Supabase Auth가 전부 처리합니다.
   가입할 때는 "비밀번호 확인" 칸을 하나 더 보여 주고, 두 값이 같을 때만 보냅니다. */
import { useRef, useState, type FormEvent } from "react";
import { supabase } from "../lib/supabase";
import OfflineNotice from "../components/OfflineNotice";
import PasswordInput from "../components/PasswordInput";
import { btn, ui } from "../shared/ui";

export default function Login() {
  // "제어 컴포넌트": 입력값을 state에 두고, 입력할 때마다 state를 갱신
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  // 확인 칸을 다 쓰기도 전에 "불일치"부터 뜨면 거슬리므로,
  // 칸을 벗어났거나(blur) 제출을 눌렀을 때부터 검사 결과를 보여 줍니다.
  const [confirmTouched, setConfirmTouched] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [sending, setSending] = useState(false); // 요청을 보내고 답을 기다리는 중인가?
  // useRef: 화면을 다시 그리지 않고 DOM 요소를 붙잡아 두는 상자. 여기선 포커스를 옮기려고 씁니다.
  const confirmRef = useRef<HTMLInputElement>(null);

  const isSignup = mode === "signup";
  // 값에서 바로 계산되는 것은 state로 따로 두지 않습니다(두 곳에 두면 서로 어긋날 수 있음).
  const mismatch = isSignup && passwordConfirm !== "" && password !== passwordConfirm;
  const showMismatch = mismatch && confirmTouched;

  async function submit(e: FormEvent) {
    e.preventDefault(); // 폼 기본 동작(페이지 새로고침)을 막고 JS로 처리
    setMessage(null);

    // 가입인데 두 비밀번호가 다르면 서버에 보내지 않고 확인 칸으로 돌려보냅니다.
    // (빈 확인 칸은 input 의 required 가 먼저 막아 줍니다.)
    if (isSignup && password !== passwordConfirm) {
      setConfirmTouched(true);
      confirmRef.current?.focus();
      return;
    }

    setSending(true); // 버튼을 잠가서 엔터를 여러 번 쳐도 요청은 한 번만 나가게 함
    const { error } = isSignup
      ? await supabase.auth.signUp({
          email,
          password,
          // 인증 메일의 링크를 누른 뒤 돌아올 주소. 지금 열려 있는 사이트 주소를 넣어서
          // 로컬(localhost:5173)에서 가입하면 로컬로, 배포 사이트에서 가입하면 배포 사이트로 돌아옵니다.
          // 단, 이 주소가 Supabase 대시보드 Authentication → URL Configuration 의
          // "Redirect URLs" 목록에 없으면 무시되고 "Site URL"로 갑니다(아무 사이트로나 보내지 못하게 막는 장치).
          options: { emailRedirectTo: window.location.origin },
        })
      : await supabase.auth.signInWithPassword({ email, password });
    setSending(false);
    if (error) setMessage(error.message);
    else if (isSignup) setMessage("가입했어요. 확인 메일이 오면 링크를 누른 뒤 로그인하세요.");
    // 로그인에 성공하면 App의 onAuthStateChange 가 알아채고 화면을 바꿉니다.
  }

  function toggleMode() {
    setMode(isSignup ? "signin" : "signup");
    // 모드를 바꾸면 확인 칸 관련 상태는 처음으로 되돌립니다.
    setPasswordConfirm("");
    setConfirmTouched(false);
    setMessage(null);
  }

  return (
    <div className={ui.centerPage}>
      <form className={`${ui.loginBox} ${ui.formStack}`} onSubmit={submit}>
        <h1 className={ui.loginTitle}>Reading<br />Notes</h1>
        <OfflineNotice />
        <div className={ui.field}>
          <label className={ui.label} htmlFor="email">이메일</label>
          <input className={ui.input} id="email" type="email" required autoComplete="email"
                 value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className={ui.field}>
          <label className={ui.label} htmlFor="pw">비밀번호</label>
          {/* autoComplete: 로그인은 저장된 비밀번호를, 가입은 새 비밀번호 제안을 띄우게 알려 줌 */}
          <PasswordInput id="pw" required minLength={6}
                         autoComplete={isSignup ? "new-password" : "current-password"}
                         value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>

        {/* 조건부 렌더링: isSignup 이 true 일 때만 && 오른쪽을 그립니다 */}
        {isSignup && (
          <div className={ui.field}>
            <label className={ui.label} htmlFor="pw2">비밀번호 확인</label>
            <PasswordInput id="pw2" ref={confirmRef} required autoComplete="new-password"
                           value={passwordConfirm}
                           onChange={(e) => setPasswordConfirm(e.target.value)}
                           onBlur={() => setConfirmTouched(true)}
                           aria-invalid={showMismatch}                         // 화면 낭독기에 "잘못된 값" 알림
                           aria-describedby={showMismatch ? "pw2-error" : undefined} />
            {showMismatch && (
              <p id="pw2-error" className={ui.fieldError} role="alert">비밀번호가 일치하지 않습니다.</p>
            )}
          </div>
        )}

        {/* type 을 안 쓰면 submit 버튼. 폼 안에 submit 버튼이 있으면 입력칸에서 엔터를 쳐도 제출됩니다 */}
        <button className={btn("primary")} disabled={sending}>
          {sending ? "처리 중…" : isSignup ? "가입하기" : "로그인"}
        </button>
        <button type="button" className={btn("ghost")} onClick={toggleMode}>
          {isSignup ? "이미 계정이 있어요" : "처음이면 가입하기"}
        </button>
        {message && <p className={ui.notice}>{message}</p>}
      </form>
    </div>
  );
}
