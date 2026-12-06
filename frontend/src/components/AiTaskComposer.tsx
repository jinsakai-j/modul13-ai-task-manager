import { useState } from 'react';
import { api } from '../lib/api';
import type { CreateTaskInput } from '../types/task';

interface AiTaskComposerProps {
  onParsed: (draft: CreateTaskInput) => void;
}

export function AiTaskComposer({ onParsed }: AiTaskComposerProps) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (text.trim().length < 3) return;

    setLoading(true);
    setError(null);

    try {
      const response = await api.post<CreateTaskInput>('/ai/parse-task', {
        text,
      });

      onParsed(response.data);
      setText('');
    } catch (error: any) {
      const data = error.response?.data;

      setError(
        Array.isArray(data?.message)
          ? data.message.join(', ')
          : data?.message || 'Gagal memproses dengan AI.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section>
      <h2>Buat Task dari Bahasa Natural</h2>

      <form onSubmit={handleSubmit}>
        <textarea
          placeholder="Contoh: besok saya harus belajar Prisma, deadline Jumat, prioritas tinggi"
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={loading}
        />

        {error && <p role="alert">{error}</p>}

        <button type="submit" disabled={loading || text.trim().length < 3}>
          {loading ? 'Memproses...' : 'Buat dengan AI'}
        </button>
      </form>
    </section>
  );
}

export default AiTaskComposer;
