import { useState } from "react";
import { ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SettingsScreen() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>Cài đặt</Text>
        <Text style={styles.subtitle}>Quản lý tùy chọn ứng dụng của bạn.</Text>
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>TÀI KHOẢN</Text>
          <View style={styles.row}><View><Text style={styles.title}>Thông tin cá nhân</Text><Text style={styles.detail}>Tên, email và hồ sơ</Text></View><Text style={styles.chevron}>›</Text></View>
          <View style={styles.row}><View><Text style={styles.title}>Bảo mật</Text><Text style={styles.detail}>Thiết lập bảo vệ tài khoản</Text></View><Text style={styles.chevron}>›</Text></View>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>ỨNG DỤNG</Text>
          <View style={styles.row}><View><Text style={styles.title}>Thông báo</Text><Text style={styles.detail}>Tùy chọn thông báo trên thiết bị</Text></View><Switch value={notificationsEnabled} onValueChange={setNotificationsEnabled} /></View>
          <View style={styles.row}><View><Text style={styles.title}>Phiên bản</Text><Text style={styles.detail}>0.1.0 · Starter build</Text></View></View>
        </View>
        <Text style={styles.footer}>Field Companion · Built with Expo</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F7F8FA" },
  content: { padding: 20 },
  heading: { color: "#182230", fontSize: 25, fontWeight: "800" },
  subtitle: { color: "#7B8795", fontSize: 12, marginTop: 7, marginBottom: 22 },
  section: { backgroundColor: "#FFFFFF", borderRadius: 13, paddingHorizontal: 14, paddingTop: 15, marginBottom: 15, borderWidth: 1, borderColor: "#EDF0F3" },
  sectionLabel: { color: "#98A1AE", fontSize: 9, fontWeight: "750", letterSpacing: 1, marginBottom: 7 },
  row: { minHeight: 57, borderTopWidth: 1, borderTopColor: "#F0F2F5", flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { color: "#273343", fontSize: 12, fontWeight: "650" },
  detail: { color: "#8993A1", fontSize: 10, marginTop: 4 },
  chevron: { color: "#9AA3AF", fontSize: 23 },
  footer: { textAlign: "center", color: "#A1AAB5", fontSize: 10, marginTop: 20 },
});
