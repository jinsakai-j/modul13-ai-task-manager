
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';

export function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);

    try {
      await api.post('/auth/register', {
        name,
        email,
        password,
      });

      setMessage('Registrasi berhasil! Mengalihkan ke login...');

      navigate('/login');
    } catch (error: any) {
      console.error(
        'REGISTER ERROR:',
        error.response?.data || error
      );

      const errorMessage = error.response?.data?.message;

      setMessage(
        Array.isArray(errorMessage)
          ? errorMessage.join(', ')
          : errorMessage || 'Registrasi gagal. Periksa koneksi backend.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>Register Task Manager</h1>

      <form onSubmit={handleRegister}>
        <input
          type="text"
          placeholder="Nama lengkap"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={100}
          required
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Memproses...' : 'Daftar'}
        </button>
      </form>

      {message && <p>{message}</p>}

      <p>
        Sudah punya akun? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}

export default RegisterPage;
