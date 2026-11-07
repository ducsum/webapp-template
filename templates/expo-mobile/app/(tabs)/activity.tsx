import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const events = [
  { title: "Đã cập nhật kế hoạch triển khai", description: "Dự án A", time: "10 phút trước", mark: "↗" },
  { title: "Hoàn thành hồ sơ nghiệm thu", description: "Dự án B", time: "1 giờ trước", mark: "✓" },
  { title: "Tạo công việc mới", description: "Dự án C", time: "Hôm qua", mark: "+" },
];

export default function ActivityScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>Hoạt động</Text>
        <Text style={styles.subtitle}>Các cập nhật mới trong workspace.</Text>
        {events.map((event) => (
          <View style={styles.row} key={event.title}>
            <View style={styles.mark}><Text style={styles.markText}>{event.mark}</Text></View>
            <View style={styles.copy}>
              <Text style={styles.title}>{event.title}</Text>
              <Text style={styles.description}>{event.description}</Text>
            </View>
            <Text style={styles.time}>{event.time}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F7F8FA" },
  content: { padding: 20 },
  heading: { color: "#182230", fontSize: 25, fontWeight: "800" },
  subtitle: { color: "#7B8795", fontSize: 12, marginTop: 7, marginBottom: 22 },
  row: { backgroundColor: "#FFFFFF", borderRadius: 12, padding: 14, flexDirection: "row", alignItems: "center", marginBottom: 10, borderWidth: 1, borderColor: "#EDF0F3" },
  mark: { width: 34, height: 34, borderRadius: 10, backgroundColor: "#F0EFFF", alignItems: "center", justifyContent: "center" },
  markText: { color: "#625BD5", fontSize: 16, fontWeight: "700" },
  copy: { flex: 1, marginLeft: 10 },
  title: { color: "#273343", fontSize: 11, fontWeight: "650" },
  description: { color: "#8993A1", fontSize: 10, marginTop: 5 },
  time: { color: "#9AA3AF", fontSize: 9, marginLeft: 5 },
});
