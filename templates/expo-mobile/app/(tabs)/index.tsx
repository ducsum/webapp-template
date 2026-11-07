import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const cards = [
  { label: "Công việc hôm nay", value: "08", note: "03 việc cần ưu tiên", color: "#F0EFFF" },
  { label: "Đã hoàn thành", value: "24", note: "Trong tuần này", color: "#EAF7F1" },
];

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>KHÔNG GIAN LÀM VIỆC</Text>
          <Text style={styles.title}>Xin chào! 👋</Text>
          <Text style={styles.subtitle}>Sẵn sàng cho một ngày làm việc hiệu quả?</Text>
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
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Việc cần chú ý</Text>
          <Text style={styles.link}>Xem tất cả</Text>
        </View>
        <View style={styles.listCard}>
          <View style={styles.listIcon}><Text>✓</Text></View>
          <View style={styles.listCopy}>
            <Text style={styles.listTitle}>Hoàn thiện báo cáo tiến độ</Text>
            <Text style={styles.listSubtitle}>Dự án A · Hạn hôm nay</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </View>
        <View style={styles.listCard}>
          <View style={[styles.listIcon, { backgroundColor: "#FFF4E7" }]}><Text>◷</Text></View>
          <View style={styles.listCopy}>
            <Text style={styles.listTitle}>Rà soát kế hoạch tuần</Text>
            <Text style={styles.listSubtitle}>Công việc cá nhân · Ngày mai</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </View>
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
  cardGrid: { flexDirection: "row", gap: 12, marginBottom: 25 },
  metricCard: { flex: 1, borderRadius: 13, padding: 15 },
  metricLabel: { color: "#596575", fontSize: 11 },
  metricValue: { color: "#182230", fontSize: 27, fontWeight: "800", marginTop: 9 },
  metricNote: { color: "#788393", fontSize: 10, marginTop: 4 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  link: { color: "#625BD5", fontSize: 11, fontWeight: "600", marginBottom: 13 },
  listCard: { backgroundColor: "#FFFFFF", borderRadius: 12, padding: 13, flexDirection: "row", alignItems: "center", marginBottom: 10, borderWidth: 1, borderColor: "#EDF0F3" },
  listIcon: { width: 35, height: 35, borderRadius: 10, backgroundColor: "#EAF7F1", alignItems: "center", justifyContent: "center" },
  listCopy: { flex: 1, marginLeft: 11 },
  listTitle: { color: "#263242", fontSize: 12, fontWeight: "600" },
  listSubtitle: { color: "#8993A1", fontSize: 10, marginTop: 5 },
  chevron: { color: "#9AA3AF", fontSize: 23, paddingHorizontal: 4 },
});
