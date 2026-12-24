/* Login.tsx — 로그인·가입. 웹사이트와 같은 계정을 씁니다. */
import { Feather } from "@expo/vector-icons";
import { useRef, useState, type ComponentRef } from "react";
import { Pressable, ScrollView, TextInput, View, type TextInputProps } from "react-native";
import { supabase } from "@/lib/supabase";
import { useColors } from "@/theme";
import { Button, Field, Screen, T, Wordmark } from "./ui";

export default function Login() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const isSignup = mode === "signup";

  async function submit() {
    if (sending) return;
    // 웹에서는 <input required minLength={6}> 을 브라우저가 검사해 줬지만, 여기서는 직접 해야 합니다
    if (!email.trim() || !password) return setMessage("이메일과 비밀번호를 입력해 주세요.");
    if (isSignup && password.length < 6) return setMessage("비밀번호는 6글자 이상이어야 합니다.");
    if (isSignup && password !== confirm) return setMessage("비밀번호가 일치하지 않습니다.");
    setMessage(null);
    setSending(true);
    const account = { email: email.trim(), password };
    // 가입 확인 메일의 링크는 웹사이트(Supabase 의 Site URL)로 열립니다. 확인한 뒤 앱에서 로그인하면 됩니다.
    const { data, error } = isSignup ? await supabase.auth.signUp(account) : await supabase.auth.signInWithPassword(account);
    setSending(false);
    if (error) setMessage(error.message);
    else if (!data.session) setMessage("가입했어요. 확인 메일의 링크를 누른 뒤 로그인하세요.");
    // 로그인에 성공하면 app/_layout.tsx 의 onAuthStateChange 가 화면을 바꿉니다.
  }

  return (
    <Screen>
      {/* keyboardShouldPersistTaps: 키보드가 떠 있어도 버튼이 한 번에 눌리게 함(기본은 키보드만 닫힘) */}
      <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 24, gap: 16 }}>
        <View style={{ marginBottom: 16 }}><Wordmark size={46} twoLines /></View>
        <Field label="이메일" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="username" />
        <PasswordField label="비밀번호" value={password} onChangeText={setPassword} onSubmitEditing={() => { if (!isSignup) void submit(); }} autoComplete={isSignup ? "new-password" : "current-password"} />
        {isSignup && <PasswordField label="비밀번호 확인" value={confirm} onChangeText={setConfirm} onSubmitEditing={() => void submit()} autoComplete="new-password" />}
        {message && <T accessibilityRole="alert" size={14}>{message}</T>}
        <Button kind="primary" label={sending ? "처리 중…" : isSignup ? "가입하기" : "로그인"} disabled={sending} onPress={() => void submit()} />
        <Button kind="ghost" label={isSignup ? "이미 계정이 있어요" : "처음이면 가입하기"} onPress={() => { setMode(isSignup ? "signin" : "signup"); setConfirm(""); setMessage(null); }} />
      </ScrollView>
    </Screen>
  );
}

/** 웹의 type="password" 는 여기서 secureTextEntry */
function PasswordField({ label, ...props }: TextInputProps & { label: string }) {
  const c = useColors();
  const [visible, setVisible] = useState(false);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  return (
    <View style={{ gap: 4 }}>
      <T muted size={13}>{label}</T>
      <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: c.card, borderBottomWidth: 1, borderColor: c.ink }}>
        <TextInput
          ref={input} accessibilityLabel={label} secureTextEntry={!visible} autoCapitalize="none" autoCorrect={false} returnKeyType="go"
          style={{ flex: 1, minHeight: 46, paddingHorizontal: 10, fontSize: 16, color: c.ink }}
          {...props}
        />
        <Pressable accessibilityRole="button" accessibilityLabel={visible ? "비밀번호 숨기기" : "비밀번호 보기"} onPress={() => { setVisible(!visible); input.current?.focus(); }} style={{ padding: 12 }}>
          <Feather name={visible ? "eye-off" : "eye"} size={18} color={c.gray} />
        </Pressable>
      </View>
    </View>
  );
}
