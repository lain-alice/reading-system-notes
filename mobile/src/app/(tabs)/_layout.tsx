/* (tabs)/_layout.tsx — 아래쪽 탭 메뉴. 웹의 상단 메뉴를 엄지손가락이 닿는 곳으로 옮겼습니다. */
import { Feather } from "@expo/vector-icons";
import { Tabs } from "expo-router/js-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/theme";

export default function TabLayout() {
  const c = useColors();
  const insets = useSafeAreaInsets(); // 아이폰 홈 막대 등 아래쪽이 가려지는 크기
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.ink,
        tabBarInactiveTintColor: c.gray,
        tabBarStyle: { backgroundColor: c.paper, borderTopColor: c.ink, borderTopWidth: 1, elevation: 0, height: 58 + insets.bottom },
        sceneStyle: { backgroundColor: c.paper },
      }}
    >
      {/* name 은 같은 폴더의 파일 이름 */}
      <Tabs.Screen name="index" options={{ title: "대시보드", tabBarIcon: ({ color }) => <Feather name="home" size={20} color={color as string} /> }} />
      <Tabs.Screen name="library" options={{ title: "서재", tabBarIcon: ({ color }) => <Feather name="book" size={20} color={color as string} /> }} />
      <Tabs.Screen name="notes" options={{ title: "기록", tabBarIcon: ({ color }) => <Feather name="edit-3" size={20} color={color as string} /> }} />
    </Tabs>
  );
}
