import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { API } from '../context/AuthContext';

const PRESET_ICONS = ['🛒','🚌','💡','💊','🎬','👗','📚','📦','🍕','☕','🏋️','✈️','🏠','🎮','🐾','💈','📱','🎁'];
const PRESET_COLORS = ['#2d6a4f','#52b788','#e8a838','#e07c5a','#5dade2','#a855f7','#ec4899','#14b8a6','#f59e0b','#ef4444'];

const inputStyle = { width: '100%', padding: '10px 14px', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 14, color: 'var(--text)' };
const labelStyle = { fontSize: 13, fontWeight: 500, color: 'var(--text2)', display: 'block', marginBottom: 6 };

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [form, setForm] = useState({ name: '', icon: '📦', color: '#2d6a4f' });
  const [error, setError] = useState('');

  const fetch = async () => {
    setLoading(true);
    const { data } = await axios.get(`${API}/categories`);
    setCategories(data.data || []);
    setLoading(false);
  };

  useEffect(() => { fetch(); }, []);

  const openAdd = () => { setEditing(null); setForm({ name: '', icon: '📦', color: '#2d6a4f' }); setError(''); setShowModal(true); };
  const openEdit = (cat) => { setEditing(cat); setForm({ name: cat.name, icon: cat.icon, color: cat.color }); setError(''); setShowModal(true); };

  const handleSave = async (e) => {
    e.preventDefault(); setError('');
    try {
      if (editing) await axios.put(`${API}/categories/${editing._id}`, form);
      else await axios.post(`${API}/categories`, form);
      setShowModal(false); fetch();
    } catch (err) { setError(err.response?.data?.error || 'Hata'); }
  };

  const handleDelete = async () => {
    try { await axios.delete(`${API}/categories/${deleting._id}`); setDeleting(null); fetch(); }
    catch (err) { alert(err.response?.data?.error || 'Hata'); }
  };

  return (
    <div style={{ padding: '32px 36px', maxWidth: 900 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)' }}>Kategoriler</h1>
          <p style={{ fontSize: 14, color: 'var(--text2)', marginTop: 4 }}>{categories.length} kategori</p>
        </div>
        <button onClick={openAdd} style={{ padding: '10px 20px', background: 'var(--accent)', color: '#fff', borderRadius: 10, fontSize: 14, fontWeight: 600 }}>+ Kategori Ekle</button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 48, color: 'var(--text3)' }}>Yükleniyor...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
          {categories.map(cat => (
            <div key={cat._id} className="card" style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 46, height: 46, borderRadius: 14, background: cat.color + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>{cat.icon}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{cat.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: cat.color }} />
                  {cat.isDefault ? 'Varsayılan' : 'Özel'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                <button onClick={() => openEdit(cat)} style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--bg3)', border: '1px solid var(--border)', fontSize: 14, color: 'var(--text2)' }}>✎</button>
                {!cat.isDefault && (
                  <button onClick={() => setDeleting(cat)} style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--red-bg)', border: '1px solid var(--red)', fontSize: 14, color: 'var(--red)' }}>✕</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: 24 }}>
          <div className="card" style={{ width: '100%', maxWidth: 440, padding: 32, position: 'relative' }}>
            <button onClick={() => setShowModal(false)} style={{ position: 'absolute', top: 16, right: 16, width: 32, height: 32, borderRadius: 8, background: 'var(--bg3)', border: '1px solid var(--border)', color: 'var(--text2)', fontSize: 16 }}>✕</button>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)', marginBottom: 24 }}>{editing ? 'Kategori Düzenle' : 'Yeni Kategori'}</h2>
            {error && <div style={{ background: 'var(--red-bg)', border: '1px solid var(--red)', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: 'var(--red)' }}>{error}</div>}
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div><label style={labelStyle}>Kategori Adı</label><input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="ör. Yeme-içme" style={inputStyle} /></div>

              {/* Icon picker */}
              <div>
                <label style={labelStyle}>İkon</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {PRESET_ICONS.map(ic => (
                    <button type="button" key={ic} onClick={() => setForm(f => ({ ...f, icon: ic }))} style={{
                      width: 38, height: 38, borderRadius: 10, fontSize: 20, border: '2px solid',
                      borderColor: form.icon === ic ? 'var(--accent)' : 'var(--border)',
                      background: form.icon === ic ? 'var(--accent-bg)' : 'var(--bg3)',
                    }}>{ic}</button>
                  ))}
                </div>
              </div>

              {/* Color picker */}
              <div>
                <label style={labelStyle}>Renk</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                  {PRESET_COLORS.map(clr => (
                    <button type="button" key={clr} onClick={() => setForm(f => ({ ...f, color: clr }))} style={{
                      width: 30, height: 30, borderRadius: 8, background: clr,
                      border: '3px solid', borderColor: form.color === clr ? 'var(--text)' : 'transparent',
                    }} />
                  ))}
                  <input type="color" value={form.color} onChange={e => setForm(f => ({ ...f, color: e.target.value }))} style={{ width: 30, height: 30, borderRadius: 8, border: '1px solid var(--border)', padding: 2, background: 'var(--bg3)', cursor: 'pointer' }} />
                </div>
              </div>

              {/* Preview */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: 'var(--bg3)', borderRadius: 12 }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: form.color + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{form.icon}</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>{form.name || 'Önizleme'}</div>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '11px', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 14, fontWeight: 500, color: 'var(--text2)' }}>İptal</button>
                <button type="submit" style={{ flex: 1, padding: '11px', background: 'var(--accent)', color: '#fff', borderRadius: 10, fontSize: 14, fontWeight: 600 }}>{editing ? 'Güncelle' : 'Oluştur'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleting && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: 24 }}>
          <div className="card" style={{ width: '100%', maxWidth: 360, padding: 28, textAlign: 'center' }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>⚠️</div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>Kategori Sil</h3>
            <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 20 }}>
              <strong>"{deleting.name}"</strong> silinecek. Bu kategorideki giderler "Diğer"e taşınacak.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setDeleting(null)} style={{ flex: 1, padding: '10px', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 14, color: 'var(--text2)', fontWeight: 500 }}>İptal</button>
              <button onClick={handleDelete} style={{ flex: 1, padding: '10px', background: 'var(--red)', color: '#fff', borderRadius: 10, fontSize: 14, fontWeight: 600 }}>Sil</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
