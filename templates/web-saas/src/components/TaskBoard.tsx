"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { createTaskApiClient } from "@template/api-client";
import type { Task, TaskStatus } from "@template/contracts";

const statusLabels: Record<TaskStatus, string> = {
  todo: "Chưa bắt đầu",
  in_progress: "Đang thực hiện",
  done: "Hoàn thành",
};

export function TaskBoard() {
  const api = useMemo(() => createTaskApiClient({
    baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000",
  }), []);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const nextTasks = await api.list();
      setTasks(nextTasks);
      setError("");
    } catch {
      setError("Không kết nối được API. Hãy kiểm tra Fastify và NEXT_PUBLIC_API_BASE_URL.");
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    let active = true;

    async function loadInitialTasks() {
      try {
        const nextTasks = await api.list();
        if (active) {
          setTasks(nextTasks);
          setError("");
        }
      } catch {
        if (active) {
          setError("Không kết nối được API. Hãy kiểm tra Fastify và NEXT_PUBLIC_API_BASE_URL.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadInitialTasks();
    return () => {
      active = false;
    };
  }, [api]);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
    <section id="tasks" className="task-board" aria-labelledby="task-board-title">
      <div className="task-board-heading">
        <div><h2 id="task-board-title">Công việc dùng chung</h2><p>Đồng bộ qua API với ứng dụng Expo.</p></div>
        <span className="task-live-badge">● API</span>
      </div>
      <form className="task-create-form" onSubmit={handleCreate}>
        <input aria-label="Tên công việc" placeholder="Nhập tên công việc..." value={title} onChange={(event) => setTitle(event.target.value)} maxLength={160} required />
        <input aria-label="Mô tả" placeholder="Mô tả (không bắt buộc)" value={description} onChange={(event) => setDescription(event.target.value)} maxLength={2000} />
        <button className="primary-button" type="submit" disabled={saving || !title.trim()}>{saving ? "Đang lưu..." : "＋ Thêm việc"}</button>
      </form>
      {error && <p className="task-error" role="alert">{error}</p>}
      {loading ? <p className="task-empty">Đang tải công việc...</p> : tasks.length === 0 ? <p className="task-empty">Chưa có công việc. Hãy tạo công việc đầu tiên.</p> : (
        <div className="task-list">
          {tasks.map((task) => <article className="task-row" key={task.id}>
            <div className={`task-status-mark status-${task.status}`}>{task.status === "done" ? "✓" : task.status === "in_progress" ? "◷" : "○"}</div>
            <div className="task-copy"><strong>{task.title}</strong>{task.description && <span>{task.description}</span>}</div>
            <span className={`task-status-label status-text-${task.status}`}>{statusLabels[task.status]}</span>
            <button className="task-action" type="button" onClick={() => void advance(task)}>{task.status === "done" ? "Mở lại" : task.status === "todo" ? "Bắt đầu" : "Hoàn thành"}</button>
          </article>)}
        </div>
      )}
    </section>
  );
}
