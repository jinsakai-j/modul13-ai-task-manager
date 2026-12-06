
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import TaskForm from '../components/TaskForm';
import type { Task, CreateTaskInput } from '../types/task';
import { AiTaskComposer } from '../components/AiTaskComposer';

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [aiDraft, setAiDraft] = useState<CreateTaskInput | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const navigate = useNavigate();

  const fetchTasks = async () => {
    try {
      const response = await api.get<Task[]>('/tasks');
      setTasks(response.data);
    } catch {
      setMessage('Gagal mengambil data task.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }

    void fetchTasks();
  }, [navigate]);

  const createTask = async (data: CreateTaskInput) => {
    try {
      await api.post('/tasks', data);
      setEditingTask(null);
      setAiDraft(null);
      setMessage('Task berhasil ditambahkan!');
      await fetchTasks();
    } catch {
      setMessage('Gagal menambahkan task.');
    }
  };

  const updateTask = async (data: CreateTaskInput) => {
    if (!editingTask) return;

    try {
      await api.put(`/tasks/${editingTask.id}`, data);
      setEditingTask(null);
      setMessage('Task berhasil diperbarui!');
      await fetchTasks();
    } catch {
      setMessage('Gagal memperbarui task.');
    }
  };

  const deleteTask = async (id: string) => {
    if (!window.confirm('Yakin ingin menghapus task ini?')) return;

    try {
      await api.delete(`/tasks/${id}`);
      setMessage('Task berhasil dihapus!');
      await fetchTasks();
    } catch {
      setMessage('Gagal menghapus task.');
    }
  };

  const toggleCompleted = async (task: Task) => {
    try {
      await api.put(`/tasks/${task.id}`, {
        completed: !task.completed,
      });
      await fetchTasks();
    } catch {
      setMessage('Gagal mengubah status task.');
    }
  };

  const startEdit = (task: Task) => {
    setAiDraft(null);
    setEditingTask(task);
  };

  const cancelForm = () => {
    setEditingTask(null);
    setAiDraft(null);
  };

  const logout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <main>
      <header>
        <h1>Task Manager</h1>
        <button onClick={logout}>Logout</button>
      </header>
      <AiTaskComposer
        onParsed={(draft) => {
          setEditingTask(null);
          setAiDraft(draft);
          setMessage('Draft dari AI siap diperiksa.');
        }}
      />

      <TaskForm
        key={editingTask?.id ?? (aiDraft ? JSON.stringify(aiDraft) : 'new')}
        initialValues={
          editingTask
            ? {
                title: editingTask.title,
                description: editingTask.description ?? '',
                dueDate: editingTask.dueDate ?? '',
                priority: editingTask.priority,
              }
            : aiDraft
        }
        onSubmit={editingTask ? updateTask : createTask}
        onCancel={editingTask || aiDraft ? cancelForm : undefined}
      />

      {message && <p>{message}</p>}

      <section>
        <h2>Daftar Task</h2>

        {loading ? (
          <p>Memuat task...</p>
        ) : tasks.length === 0 ? (
          <p>Belum ada task. Yuk tambahkan task pertama!</p>
        ) : (
          tasks.map((task) => (
            <article key={task.id}>
              <h3>{task.title}</h3>

              <p>{task.description || 'Tidak ada deskripsi'}</p>

              <p>
                Deadline: {task.dueDate
                  ? new Date(task.dueDate).toLocaleDateString('id-ID')
                  : '-'}
              </p>

              <p>Prioritas: {task.priority}</p>

              <label>
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => void toggleCompleted(task)}
                />
                Selesai
              </label>

              <button onClick={() => startEdit(task)}>
                Edit
              </button>

              <button onClick={() => void deleteTask(task.id)}>
                Hapus
              </button>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
