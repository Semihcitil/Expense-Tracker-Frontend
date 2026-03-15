import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Register() {
  const { register } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Kayıt başarısız');
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24, position: 'relative',
    }}>
      <button onClick={toggleTheme} style={{
        position: 'absolute', top: 24, right: 24,
        background: 'var(--bg2)', border: '1px solid var(--border)',
        borderRadius: 10, width: 40, height: 40, fontSize: 18,
        color: 'var(--text2)', display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer',
      }}>{theme === 'dark' ? '☀' : '◑'}</button>

      <div style={{ width: '100%', maxWidth: 400 }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 16, background: 'var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontSize: 24, fontWeight: 700, margin: '0 auto 16px',
          }}>₺</div>
          <h1 style={{ fontSize: 26, fontWeight: 700, color: 'var(--text)' }}>Hesap oluşturun</h1>
          <p style={{ fontSize: 14, color: 'var(--text2)', marginTop: 6 }}>Giderlerinizi takip etmeye başlayın</p>
        </div>

        <div className="card" style={{ padding: 32 }}>
          {error && (
            <div style={{
              background: 'var(--red-bg)', border: '1px solid var(--red)',
              borderRadius: 8, padding: '10px 14px', marginBottom: 20,
              fontSize: 13, color: 'var(--red)',
            }}>{error}</div>
          )}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              { key: 'name', label: 'Ad Soyad', type: 'text', placeholder: 'Semih Citil' },
              { key: 'email', label: 'E-posta', type: 'email', placeholder: 'ornek@email.com' },
              { key: 'password', label: 'Şifre', type: 'password', placeholder: '••••••' },
            ].map(({ key, label, type, placeholder }) => (
              <div key={key}>
                <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text2)', display: 'block', marginBottom: 6 }}>{label}</label>
                <input
                  type={type} required
                  value={form[key]}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  placeholder={placeholder}
                  style={{
                    width: '100%', padding: '10px 14px',
                    background: 'var(--bg3)', border: '1px solid var(--border)',
                    borderRadius: 10, fontSize: 14, color: 'var(--text)',
                  }}
                />
              </div>
            ))}
            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '12px',
              background: 'var(--accent)', color: '#fff',
              borderRadius: 10, fontSize: 14, fontWeight: 600,
              marginTop: 4, opacity: loading ? 0.7 : 1,
            }}>
              {loading ? 'Hesap oluşturuluyor...' : 'Kayıt Ol'}
            </button>
          </form>
          <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text2)', marginTop: 20 }}>
            Zaten hesabınız var mı?{' '}
            <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Giriş Yap</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
