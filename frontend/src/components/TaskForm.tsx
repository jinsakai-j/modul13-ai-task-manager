
import { useEffect, useState } from 'react';
import type { CreateTaskInput, Priority } from '../types/task';
interface TaskFormProps {
  initialValues?: CreateTaskInput | null;
  onSubmit: (data: CreateTaskInput) => Promise<void>;
  onCancel?: () => void;
}

export default function TaskForm({
  initialValues,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');

  useEffect(() => {
    setTitle(initialValues?.title ?? '');
    setDescription(initialValues?.description ?? '');
    setDueDate(initialValues?.dueDate?.slice(0, 10) ?? '');
    setPriority(initialValues?.priority ?? 'medium');
  }, [initialValues]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    await onSubmit({
      title,
      description: description || undefined,
      dueDate: dueDate || undefined,
      priority,
    });

    setTitle('');
    setDescription('');
    setDueDate('');
    setPriority('medium');
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>{initialValues ? 'Data Task' : 'Tambah Task'}</h2>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Judul task"
        minLength={3}
        maxLength={200}
        required
      />

      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Deskripsi task"
      />

      <label>Deadline</label>
      <input
        type="date"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
      />

      <label>Prioritas</label>
      <select
        value={priority}
        onChange={(e) => setPriority(e.target.value as Priority)}
      >
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>

      <button type="submit">
        {initialValues ? 'Simpan Task' : 'Tambah Task'}
      </button>

      {onCancel && (
        <button type="button" onClick={onCancel}>
          Batal
        </button>
      )}
    </form>
  );
}
