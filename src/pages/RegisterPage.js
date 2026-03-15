import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const RegisterPage = () => {
  const { register } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) { setError('Şifre en az 6 karakter olmalı'); return; }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Kayıt başarısız');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: 'var(--bg)', padding: 24,
      position: 'relative',
    }}>
      <button onClick={toggleTheme} style={{
        position: 'absolute', top: 24, right: 24,
        width: 36, height: 36, borderRadius: 'var(--radius-sm)',
        background: 'var(--surface)', border: '1px solid var(--border)',
        color: 'var(--text2)', cursor: 'pointer', fontSize: 16,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {theme === 'dark' ? '☀' : '☾'}
      </button>

      <div style={{ width: '100%', maxWidth: 400 }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            width: 48, height: 48, background: 'var(--text)', borderRadius: 12,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--bg)', fontSize: 22, fontWeight: 700, marginBottom: 16,
          }}>₺</div>
          <h1 style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.5px', marginBottom: 6 }}>
            Hesap Oluşturun
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text2)' }}>
            Giderlerinizi takip etmeye başlayın
          </p>
        </div>

        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: 32, boxShadow: 'var(--shadow)',
        }}>
          {error && (
            <div style={{
              background: 'var(--red-bg)', border: '1px solid var(--red)',
              borderRadius: 'var(--radius-sm)', padding: '10px 14px',
              fontSize: 13, color: 'var(--red)', marginBottom: 20,
            }}>{error}</div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Input label="Ad Soyad" type="text" placeholder="Adınız Soyadınız"
              value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
            <Input label="E-posta" type="email" placeholder="ornek@email.com"
              value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
            <Input label="Şifre" type="password" placeholder="En az 6 karakter"
              value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required />
            <Button type="submit" loading={loading} fullWidth style={{ marginTop: 8 }}>
              Kayıt Ol
            </Button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: 'var(--text2)' }}>
            Zaten hesabınız var mı?{' '}
            <Link to="/login" style={{ color: 'var(--text)', fontWeight: 600 }}>Giriş Yap</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
