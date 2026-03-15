import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';

const ICONS = ['🛒','🚌','💡','💊','🎬','👗','📚','📦','🏠','✈️','🍔','☕','🎮','💰','🐾','🎵','💪','🔧'];
const COLORS = ['#1a1a18','#16a34a','#dc2626','#2563eb','#d97706','#7c3aed','#db2777','#0891b2','#65a30d','#9a3412'];

const CategoryForm = ({ initial, onSave, onClose }) => {
  const [form, setForm] = useState(initial || { name: '', icon: '📦', color: '#1a1a18' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      if (initial?._id) await api.put(`/categories/${initial._id}`, form);
      else await api.post('/categories', form);
      onSave();
    } catch (err) {
      setError(err.response?.data?.error || 'Bir hata oluştu');
    } finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {error && (
        <div style={{ background: 'var(--red-bg)', border: '1px solid var(--red)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--red)' }}>{error}</div>
      )}

      {/* Preview */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div style={{
          width: 64, height: 64, borderRadius: 16,
          background: form.color + '20',
          border: `2px solid ${form.color}40`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28,
        }}>{form.icon}</div>
      </div>

      <Input label="Kategori Adı" placeholder="örn: Yiyecek" value={form.name}
        onChange={e => set('name', e.target.value)} required />

      {/* Icon Picker */}
      <div>
        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text2)', marginBottom: 8 }}>İkon</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {ICONS.map(icon => (
            <button key={icon} type="button" onClick={() => set('icon', icon)}
              style={{
                width: 38, height: 38, borderRadius: 8, fontSize: 18, cursor: 'pointer',
                border: form.icon === icon ? '2px solid var(--text)' : '1px solid var(--border)',
                background: form.icon === icon ? 'var(--accent-bg)' : 'var(--surface2)',
              }}>{icon}</button>
          ))}
        </div>
      </div>

      {/* Color Picker */}
      <div>
        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text2)', marginBottom: 8 }}>Renk</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {COLORS.map(color => (
            <button key={color} type="button" onClick={() => set('color', color)}
              style={{
                width: 28, height: 28, borderRadius: '50%', background: color,
                border: form.color === color ? '3px solid var(--text)' : '2px solid transparent',
                cursor: 'pointer', outline: form.color === color ? '2px solid var(--bg)' : 'none',
                outlineOffset: 1,
              }} />
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
        <Button type="button" variant="secondary" fullWidth onClick={onClose}>İptal</Button>
        <Button type="submit" loading={loading} fullWidth>
          {initial?._id ? 'Güncelle' : 'Oluştur'}
        </Button>
      </div>
    </form>
  );
};

const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get('/categories');
      setCategories(res.data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleSave = () => { setModalOpen(false); setEditItem(null); fetchCategories(); };
  const handleDelete = async () => {
    try { await api.delete(`/categories/${deleteId}`); setDeleteId(null); fetchCategories(); }
    catch (e) { console.error(e); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.5px', marginBottom: 4 }}>Kategoriler</h1>
          <p style={{ fontSize: 14, color: 'var(--text2)' }}>Gider kategorilerinizi yönetin</p>
        </div>
        <Button onClick={() => { setEditItem(null); setModalOpen(true); }}>
          <span style={{ fontSize: 18 }}>+</span> Yeni Kategori
        </Button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
          <div style={{ width: 28, height: 28, border: '3px solid var(--border)', borderTopColor: 'var(--text)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
          {categories.map(cat => (
            <Card key={cat._id} style={{ padding: '20px 24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 12, fontSize: 22,
                  background: cat.color + '20', border: `1px solid ${cat.color}30`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>{cat.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{cat.name}</div>
                  {cat.isDefault && (
                    <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>Varsayılan</div>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => { setEditItem(cat); setModalOpen(true); }}
                  style={{
                    flex: 1, height: 32, borderRadius: 'var(--radius-sm)', fontSize: 12, fontWeight: 500,
                    border: '1px solid var(--border)', background: 'var(--surface2)',
                    color: 'var(--text2)', cursor: 'pointer',
                  }}>Düzenle</button>
                {!cat.isDefault && (
                  <button onClick={() => setDeleteId(cat._id)}
                    style={{
                      width: 32, height: 32, borderRadius: 'var(--radius-sm)', fontSize: 14,
                      border: '1px solid transparent', background: 'var(--red-bg)',
                      color: 'var(--red)', cursor: 'pointer',
                    }}>✕</button>
                )}
              </div>
            </Card>
          ))}

          {/* Add card */}
          <div
            onClick={() => { setEditItem(null); setModalOpen(true); }}
            style={{
              border: '2px dashed var(--border)', borderRadius: 'var(--radius)',
              padding: '20px 24px', cursor: 'pointer', display: 'flex',
              flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              gap: 8, minHeight: 120, transition: 'all var(--transition)',
              color: 'var(--text3)',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border2)'; e.currentTarget.style.color = 'var(--text2)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text3)'; }}
          >
            <span style={{ fontSize: 28 }}>+</span>
            <span style={{ fontSize: 13, fontWeight: 500 }}>Yeni Kategori</span>
          </div>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setEditItem(null); }}
        title={editItem ? 'Kategori Düzenle' : 'Yeni Kategori'}>
        <CategoryForm initial={editItem} onSave={handleSave} onClose={() => { setModalOpen(false); setEditItem(null); }} />
      </Modal>

      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Kategoriyi Sil" width={380}>
        <p style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 24 }}>
          Bu kategoriyi silmek istediğinizden emin misiniz? Bağlı giderler "Diğer" kategorisine taşınacak.
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button variant="secondary" fullWidth onClick={() => setDeleteId(null)}>İptal</Button>
          <Button variant="danger" fullWidth onClick={handleDelete}>Sil</Button>
        </div>
      </Modal>
    </div>
  );
};

export default CategoriesPage;
