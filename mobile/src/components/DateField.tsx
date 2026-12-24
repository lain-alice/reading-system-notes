/* =====================================================================
   DateField.tsx — 날짜 고르기. 웹의 <input type="date"> 에 해당

   React Native 에는 날짜 입력이 없어서 휴대폰의 기본 달력을 불러옵니다.
   같은 라이브러리여도 두 휴대폰의 방식이 달라 Platform.OS 로 나눕니다.
     - 안드로이드: 버튼을 누르면 달력 창이 뜸 (함수로 열기)
     - 아이폰: 화면 안에 날짜 버튼이 바로 놓임 (컴포넌트로 그리기)
   ===================================================================== */
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { Platform, View } from "react-native";
import { formatDate, today } from "@/shared/logic";
import { Button, T } from "./ui";

/** "YYYY-MM-DD" ↔ Date. 시간대 때문에 하루 밀리지 않도록 직접 나누고 붙입니다. */
function toDate(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}
function toText(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function DateField({ label, value, onChange }: { label: string; value: string | null; onChange: (v: string) => void }) {
  const openAndroid = () =>
    DateTimePickerAndroid.open({ mode: "date", value: toDate(value ?? today()), onValueChange: (_event, date) => onChange(toText(date)) });

  return (
    <View style={{ gap: 4, alignItems: "flex-start" }}>
      <T muted size={13}>{label}</T>
      {Platform.OS === "ios" && value ? (
        <DateTimePicker
          mode="date" display="compact" locale="ko-KR" accessibilityLabel={label}
          value={toDate(value)} onValueChange={(_event, date) => onChange(toText(date))}
        />
      ) : (
        <Button
          label={value ? formatDate(value) : "날짜 넣기"}
          onPress={() => (Platform.OS === "android" ? openAndroid() : onChange(today()))}
        />
      )}
    </View>
  );
}
