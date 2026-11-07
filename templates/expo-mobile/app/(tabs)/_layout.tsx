import { Tabs } from "expo-router";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: "#FFFFFF" },
        headerTitleStyle: { color: "#182230", fontWeight: "700" },
        tabBarActiveTintColor: "#625BD5",
        tabBarInactiveTintColor: "#8B95A3",
        tabBarStyle: { borderTopColor: "#E9EDF2", height: 62, paddingTop: 7 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Trang chủ", tabBarLabel: "Trang chủ", headerTitle: "Field Companion" }} />
      <Tabs.Screen name="activity" options={{ title: "Hoạt động", tabBarLabel: "Hoạt động" }} />
      <Tabs.Screen name="settings" options={{ title: "Cài đặt", tabBarLabel: "Cài đặt" }} />
    </Tabs>
  );
}
