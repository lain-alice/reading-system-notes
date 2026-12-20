/* Login.tsx — 이메일·비밀번호 로그인/가입. 인증은 Supabase Auth가 전부 처리합니다. */
import { useState, type FormEvent } from "react";
import { supabase } from "../lib/supabase";

export default function Login() {
  // "제어 컴포넌트": 입력값을 state에 두고, 입력할 때마다 state를 갱신
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [mode, setMode] = useState<"signin" | "signup">("signin");

  async function submit(e: FormEvent) {
    e.preventDefault(); // 폼 기본 동작(페이지 새로고침)을 막고 JS로 처리
    setMessage(null);
    const { error } =
      mode === "signin"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
    if (error) setMessage(error.message);
    else if (mode === "signup") setMessage("가입했어요. 확인 메일이 오면 링크를 누른 뒤 로그인하세요.");
    // 로그인에 성공하면 App의 onAuthStateChange 가 알아채고 화면을 바꿉니다.
  }

  return (
    <div className="center-page">
      <form className="login form-stack" onSubmit={submit}>
        <h1>Reading<br />Notes</h1>
        <div className="field">
          <label htmlFor="email">이메일</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="pw">비밀번호</label>
          <input id="pw" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button className="btn primary">{mode === "signin" ? "로그인" : "가입하기"}</button>
        <button type="button" className="btn ghost" onClick={() => setMode(mode === "signin" ? "signup" : "signin")}>
          {mode === "signin" ? "처음이면 가입하기" : "이미 계정이 있어요"}
        </button>
        {message && <p className="notice">{message}</p>}
      </form>
    </div>
  );
}
