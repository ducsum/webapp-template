import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { createTaskApiClient } from "@template/api-client";
import type { Task, TaskStatus } from "@template/contracts";

const statusLabels: Record<TaskStatus, string> = {
  todo: "Chưa bắt đầu",
  in_progress: "Đang thực hiện",
  done: "Hoàn thành",
};

export function TaskBoard() {
  const api = useMemo(() => createTaskApiClient({
    baseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:4000",
  }), []);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      setError("");
      setTasks(await api.list());
    } catch {
      setError("Không kết nối được API. Kiểm tra địa chỉ API và mạng nội bộ.");
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => { void refresh(); }, [refresh]);

  async function createTask() {
    if (!title.trim()) return;
    setSaving(true);
    setError("");
    try {
      await api.create({ title, description });
      setTitle("");
      setDescription("");
      await refresh();
    } catch {
      setError("Không thể tạo công việc. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  }

  async function advance(task: Task) {
    const nextStatus: TaskStatus = task.status === "todo" ? "in_progress"
      : task.status === "in_progress" ? "done" : "in_progress";
    try {
      setError("");
      await api.update(task.id, { status: nextStatus });
      await refresh();
    } catch {
      setError("Không thể cập nhật trạng thái công việc.");
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.headingRow}>
        <View><Text style={styles.heading}>Công việc dùng chung</Text><Text style={styles.subheading}>Đồng bộ với Web qua API</Text></View>
        <Text style={styles.badge}>● API</Text>
      </View>
      <TextInput style={styles.input} placeholder="Tên công việc..." value={title} onChangeText={setTitle} maxLength={160} />
      <TextInput style={styles.input} placeholder="Mô tả (không bắt buộc)" value={description} onChangeText={setDescription} maxLength={2000} />
      <Pressable style={[styles.addButton, (saving || !title.trim()) && styles.disabled]} onPress={() => void createTask()} disabled={saving || !title.trim()}>
        <Text style={styles.addButtonText}>{saving ? "Đang lưu..." : "＋ Thêm công việc"}</Text>
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? <ActivityIndicator style={styles.loader} color="#625BD5" /> : tasks.length === 0 ? <Text style={styles.empty}>Chưa có công việc. Hãy tạo công việc đầu tiên.</Text> : (
        <View style={styles.list}>
          {tasks.map((task) => <View style={styles.task} key={task.id}>
            <View style={styles.taskCopy}><Text style={styles.taskTitle}>{task.title}</Text>{task.description ? <Text style={styles.taskDescription}>{task.description}</Text> : null}<Text style={styles.status}>{statusLabels[task.status]}</Text></View>
            <Pressable style={styles.action} onPress={() => void advance(task)}><Text style={styles.actionText}>{task.status === "done" ? "Mở lại" : task.status === "todo" ? "Bắt đầu" : "Hoàn thành"}</Text></Pressable>
          </View>)}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 22, padding: 15, backgroundColor: "#FFFFFF", borderRadius: 16, borderWidth: 1, borderColor: "#EDF0F3" },
  headingRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  heading: { color: "#182230", fontSize: 16, fontWeight: "800" },
  subheading: { color: "#8993A1", fontSize: 10, marginTop: 4 },
  badge: { color: "#16845B", fontSize: 10, fontWeight: "700" },
  input: { borderWidth: 1, borderColor: "#E4E8EE", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, fontSize: 12, color: "#182230", marginBottom: 8, backgroundColor: "#FFFFFF" },
  addButton: { backgroundColor: "#625BD5", borderRadius: 10, padding: 12, alignItems: "center" },
  disabled: { opacity: 0.5 },
  addButtonText: { color: "#FFFFFF", fontWeight: "700", fontSize: 12 },
  error: { color: "#B42318", fontSize: 11, marginTop: 10 },
  loader: { margin: 20 },
  empty: { color: "#8993A1", fontSize: 11, textAlign: "center", paddingVertical: 20 },
  list: { marginTop: 12 },
  task: { flexDirection: "row", alignItems: "center", borderTopWidth: 1, borderTopColor: "#F0F2F5", paddingVertical: 12 },
  taskCopy: { flex: 1, paddingRight: 8 },
  taskTitle: { color: "#263242", fontSize: 12, fontWeight: "700" },
  taskDescription: { color: "#8993A1", fontSize: 10, marginTop: 4 },
  status: { color: "#625BD5", fontSize: 10, marginTop: 5 },
  action: { backgroundColor: "#F0EFFF", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8 },
  actionText: { color: "#625BD5", fontSize: 10, fontWeight: "700" },
});
