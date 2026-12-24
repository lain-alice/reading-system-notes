/* =====================================================================
   ui.tsx — 여러 화면에서 쓰는 작은 부품들 (글자, 버튼, 입력칸, 섹션, 선택 칩)

   웹에서는 className="btn primary" 처럼 CSS 이름을 붙이면 됐지만,
   React Native 에는 CSS 가 없으므로 스타일이 들어 있는 컴포넌트를 만들어 재사용합니다.

   HTML → React Native 대응
     <div>    → <View>        모든 배치가 flex 이고, 기본 방향이 세로
     글자     → <Text>        글자는 반드시 <Text> 안에 있어야 함(아니면 오류)
     <button> → <Pressable>   onClick 이 아니라 onPress
     <input>  → <TextInput>   onChange 대신 onChangeText(글자만 바로 받음)
   ===================================================================== */
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type TextProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TITLE_FONT, useColors } from "@/theme";

/** 기본 글자. 웹처럼 부모의 색을 물려받지 않아서, 색을 넣어 둔 Text 를 만들어 씁니다. */
export function T({ muted, bold, size = 16, style, ...props }: TextProps & { muted?: boolean; bold?: boolean; size?: number }) {
  const c = useColors();
  return (
    <Text
      // style 은 배열로 줄 수 있고, 뒤에 있는 것이 이깁니다
      style={[{ color: muted ? c.gray : c.ink, fontSize: size, lineHeight: Math.round(size * 1.5), fontWeight: bold ? "700" : "400" }, style]}
      {...props}
    />
  );
}

/** 화면 바탕: 종이색 + 노치 여백 + 키보드가 올라오면 내용을 밀어 올림 */
export function Screen({ children }: { children: ReactNode }) {
  const c = useColors();
  const insets = useSafeAreaInsets(); // 노치·상태 표시줄이 가리는 크기
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: c.paper, paddingTop: insets.top }}
      behavior="padding"
      // 아이폰은 ScrollView 의 automaticallyAdjustKeyboardInsets 가 대신 처리
      enabled={Platform.OS === "android"}
    >
      {children}
    </KeyboardAvoidingView>
  );
}

export function PageTitle({ title, sub }: { title: string; sub?: string }) {
  const c = useColors();
  return (
    <View style={[styles.pageTitle, { borderColor: c.ink }]}>
      <Text accessibilityRole="header" style={{ color: c.ink, fontSize: 38, lineHeight: 46, fontWeight: "800", letterSpacing: -1 }}>{title}</Text>
      {sub ? <T muted>{sub}</T> : null}
    </View>
  );
}

export function Wordmark({ size = 22, twoLines = false }: { size?: number; twoLines?: boolean }) {
  const c = useColors();
  return (
    <Text style={{ fontFamily: TITLE_FONT, fontSize: size, lineHeight: size * 1.15, color: c.ink, letterSpacing: -0.5 }}>
      {twoLines ? "Reading\nNotes" : "Reading Notes"}
    </Text>
  );
}

/** 굵은 선이 여는 섹션 */
export function Section({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  const c = useColors();
  return (
    <View style={styles.section}>
      <View style={[styles.sectionHead, { borderColor: c.ink }]}>
        <T bold size={15}>{title}</T>
        {typeof right === "string" ? <T muted size={14}>{right}</T> : right}
      </View>
      {children}
    </View>
  );
}

export function Button({ label, onPress, kind = "line", disabled }: {
  label: string;
  onPress: () => void;
  kind?: "primary" | "line" | "ghost";
  disabled?: boolean;
}) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      // 함수로 주면 "누르고 있는 중"인지 알 수 있음 = 웹의 :active. 손가락에는 :hover 가 없음
      style={({ pressed }) => [
        styles.button,
        { borderColor: kind === "ghost" ? "transparent" : c.ink, opacity: disabled ? 0.4 : pressed ? 0.6 : 1 },
        kind === "primary" && { backgroundColor: c.ink },
        kind === "ghost" && { paddingHorizontal: 6 },
      ]}
    >
      <Text style={{ fontSize: 14, fontWeight: "600", color: kind === "primary" ? c.paper : kind === "ghost" ? c.gray : c.ink }}>{label}</Text>
    </Pressable>
  );
}

/** 라벨 + 입력칸 */
export function Field({ label, multiline, style, ...props }: TextInputProps & { label: string }) {
  const c = useColors();
  return (
    <View style={{ gap: 4 }}>
      <T muted size={13}>{label}</T>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={c.gray}
        multiline={multiline}
        style={[
          styles.input,
          { color: c.ink, backgroundColor: c.card, borderColor: c.ink },
          multiline && { minHeight: 130, textAlignVertical: "top", lineHeight: 24 },
          style,
        ]}
        {...props}
      />
    </View>
  );
}

/** 여러 개 중 하나 고르기. 웹의 <select> 와 필터 버튼을 이것 하나로 대신합니다.
    <V extends string>: 어떤 글자 목록이 와도 그 타입을 기억해 onChange 로 돌려줌(제네릭) */
export function Chips<V extends string>({ options, value, onChange, disabled, label }: {
  options: readonly { value: V; label: string }[];
  value: V;
  onChange: (v: V) => void;
  disabled?: boolean;
  label: string;
}) {
  const c = useColors();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" accessibilityLabel={label} style={{ flexGrow: 0 }}>
      <View style={[styles.chips, { borderColor: c.ink }]}>
        {options.map((o, i) => {
          const on = o.value === value;
          return (
            <Pressable
              key={o.value}
              accessibilityRole="button"
              accessibilityState={{ selected: on, disabled }}
              disabled={disabled}
              onPress={() => onChange(o.value)}
              style={[styles.chip, { borderColor: c.ink, borderLeftWidth: i === 0 ? 0 : 1 }, on && { backgroundColor: c.ink }]}
            >
              <Text style={{ fontSize: 14, color: on ? c.paper : c.ink }}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

/** 데이터가 아직 없을 때: 불러오는 중이거나, 실패했으면 이유와 다시 시도 버튼 */
export function Loading({ error, onRetry }: { error: string | null; onRetry: () => void }) {
  return (
    <View style={{ padding: 20, gap: 12, alignItems: "flex-start" }}>
      <T muted>{error ? `기록을 불러오지 못했어요.\n${error}` : "불러오는 중…"}</T>
      {error ? <Button label="다시 시도" onPress={onRetry} /> : null}
    </View>
  );
}

// StyleSheet.create: 스타일 이름을 잘못 쓰면 에디터가 알려 줍니다. 단위(px)는 쓰지 않습니다.
const styles = StyleSheet.create({
  pageTitle: { paddingTop: 20, paddingBottom: 16, borderBottomWidth: 1 },
  section: { marginTop: 32 },
  sectionHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderTopWidth: 2, paddingTop: 8, marginBottom: 12, minHeight: 34 },
  button: { minHeight: 44, paddingHorizontal: 14, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  input: { minHeight: 46, paddingHorizontal: 10, paddingVertical: 10, borderBottomWidth: 1, fontSize: 16 },
  chips: { flexDirection: "row", borderWidth: 1 },
  chip: { minHeight: 42, paddingHorizontal: 12, justifyContent: "center" },
});
