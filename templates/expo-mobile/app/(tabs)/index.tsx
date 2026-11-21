import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { TaskBoard } from "../../components/TaskBoard";

const cards = [
  { label: "Dự án đang hoạt động", value: "12", note: "Đang triển khai", color: "#F0EFFF" },
  { label: "Thành viên", value: "08", note: "Trong workspace", color: "#EAF7F1" },
];

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>KHÔNG GIAN LÀM VIỆC</Text>
          <Text style={styles.title}>Xin chào! 👋</Text>
          <Text style={styles.subtitle}>Công việc của bạn được đồng bộ với Web.</Text>
        </View>
        <Text style={styles.sectionTitle}>Tổng quan</Text>
        <View style={styles.cardGrid}>
          {cards.map((card) => (
            <View key={card.label} style={[styles.metricCard, { backgroundColor: card.color }]}>
              <Text style={styles.metricLabel}>{card.label}</Text>
              <Text style={styles.metricValue}>{card.value}</Text>
              <Text style={styles.metricNote}>{card.note}</Text>
            </View>
          ))}
        </View>
        <TaskBoard />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F7F8FA" },
  content: { padding: 20, paddingBottom: 36 },
  hero: { backgroundColor: "#625BD5", borderRadius: 18, padding: 22, marginBottom: 25 },
  eyebrow: { color: "#D9D6FF", fontSize: 10, letterSpacing: 1.3, fontWeight: "700" },
  title: { color: "#FFFFFF", fontSize: 27, fontWeight: "800", marginTop: 10 },
  subtitle: { color: "#E7E5FF", fontSize: 13, marginTop: 7 },
  sectionTitle: { color: "#182230", fontSize: 17, fontWeight: "700", marginBottom: 13 },
  cardGrid: { flexDirection: "row", gap: 12, marginBottom: 3 },
  metricCard: { flex: 1, borderRadius: 13, padding: 15 },
  metricLabel: { color: "#596575", fontSize: 11 },
  metricValue: { color: "#182230", fontSize: 27, fontWeight: "800", marginTop: 9 },
  metricNote: { color: "#788393", fontSize: 10, marginTop: 4 },
});
