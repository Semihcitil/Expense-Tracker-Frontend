import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { API } from '../context/AuthContext';

const fmt = (n) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(n || 0);

const inputStyle = {
  width: '100%', padding: '10px 14px',
  background: 'var(--bg3)', border: '1px solid var(--border)',
  borderRadius: 10, fontSize: 14, color: 'var(--text)',
};

const labelStyle = { fontSize: 13, fontWeight: 500, color: 'var(--text2)', display: 'block', marginBottom: 6 };

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [filters, setFilters] = useState({ search: '', category: '', startDate: '', endDate: '' });
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [form, setForm] = useState({ title: '', amount: '', category: '', date: new Date().toISOString().split('T')[0], note: '', currency: 'TRY' });

  const fetchExpenses = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 10, ...filters };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const { data } = await axios.get(`${API}/expenses`, { params });
      setExpenses(data.data || []);
      setMeta(data.meta || { total: 0, page: 1, totalPages: 1 });
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  useEffect(() => {
    axios.get(`${API}/categories`).then(({ data }) => setCategories(data.data || []));
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ title: '', amount: '', category: categories[0]?._id || '', date: new Date().toISOString().split('T')[0], note: '', currency: 'TRY' });
    setShowModal(true);
  };

  const openEdit = (exp) => {
    setEditing(exp);
    setForm({ title: exp.title, amount: exp.amount, category: exp.category?._id || '', date: exp.date?.split('T')[0] || '', note: exp.note || '', currency: exp.currency || 'TRY' });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) await axios.put(`${API}/expenses/${editing._id}`, form);
      else await axios.post(`${API}/expenses`, form);
      setShowModal(false);
      fetchExpenses(meta.page);
    } catch (err) { alert(err.response?.data?.error || 'Hata'); }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`${API}/expenses/${deleting._id}`);
      setDeleting(null);
      fetchExpenses(meta.page);
    } catch (err) { alert(err.response?.data?.error || 'Hata'); }
  };

  return (
    <div style={{ padding: '32px 36px', maxWidth: 1000 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)' }}>Giderler</h1>
          <p style={{ fontSize: 14, color: 'var(--text2)', marginTop: 4 }}>Toplam {meta.total} kayıt</p>
        </div>
        <button onClick={openAdd} style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '10px 20px', background: 'var(--accent)', color: '#fff',
          borderRadius: 10, fontSize: 14, fontWeight: 600,
        }}>+ Gider Ekle</button>
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          placeholder="🔍  Başlıkta ara..."
          value={filters.search}
          onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
          style={{ ...inputStyle, width: 200, flex: 'none' }}
        />
        <select
          value={filters.category}
          onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}
          style={{ ...inputStyle, width: 160, flex: 'none' }}
        >
          <option value="">Tüm kategoriler</option>
          {categories.map(c => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
        </select>
        <input type="date" value={filters.startDate} onChange={e => setFilters(f => ({ ...f, startDate: e.target.value }))} style={{ ...inputStyle, width: 150, flex: 'none' }} />
        <span style={{ color: 'var(--text3)', fontSize: 13 }}>—</span>
        <input type="date" value={filters.endDate} onChange={e => setFilters(f => ({ ...f, endDate: e.target.value }))} style={{ ...inputStyle, width: 150, flex: 'none' }} />
        {(filters.search || filters.category || filters.startDate || filters.endDate) && (
          <button onClick={() => setFilters({ search: '', category: '', startDate: '', endDate: '' })} style={{ fontSize: 13, color: 'var(--red)', background: 'none', padding: '6px 10px' }}>✕ Temizle</button>
        )}
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--text3)' }}>Yükleniyor...</div>
        ) : expenses.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
            <div style={{ fontSize: 15, fontWeight: 500, color: 'var(--text2)' }}>Gider bulunamadı</div>
            <div style={{ fontSize: 13, color: 'var(--text3)', marginTop: 4 }}>Filtrelerinizi değiştirin ya da yeni gider ekleyin</div>
          </div>
        ) : (
          <>
            {/* Head */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 130px 130px 100px 100px', gap: 0, padding: '10px 20px', borderBottom: '1px solid var(--border)', background: 'var(--bg3)' }}>
              {['Başlık', 'Kategori', 'Tarih', 'Tutar', ''].map((h, i) => (
                <div key={i} style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: i >= 3 ? 'right' : 'left' }}>{h}</div>
              ))}
            </div>
            {expenses.map((exp, idx) => (
              <div key={exp._id} style={{
                display: 'grid', gridTemplateColumns: '1fr 130px 130px 100px 100px',
                padding: '13px 20px', borderBottom: idx < expenses.length - 1 ? '1px solid var(--border)' : 'none',
                alignItems: 'center',
                transition: 'background 0.15s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg3)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text)' }}>{exp.title}</div>
                  {exp.note && <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 300 }}>{exp.note}</div>}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text2)' }}>{exp.category?.icon} {exp.category?.name}</div>
                <div style={{ fontSize: 13, color: 'var(--text2)' }}>{new Date(exp.date).toLocaleDateString('tr-TR')}</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--red)', textAlign: 'right' }}>-{fmt(exp.amount)}</div>
                <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                  <button onClick={() => openEdit(exp)} style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--bg3)', border: '1px solid var(--border)', fontSize: 14, color: 'var(--text2)' }}>✎</button>
                  <button onClick={() => setDeleting(exp)} style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--red-bg)', border: '1px solid var(--red)', fontSize: 14, color: 'var(--red)' }}>✕</button>
                </div>
              </div>
            ))}
            {/* Pagination */}
            {meta.totalPages > 1 && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '16px 20px', borderTop: '1px solid var(--border)' }}>
                {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => fetchExpenses(p)} style={{
                    width: 32, height: 32, borderRadius: 8, fontSize: 13, fontWeight: 500,
                    background: p === meta.page ? 'var(--accent)' : 'var(--bg3)',
                    color: p === meta.page ? '#fff' : 'var(--text2)',
                    border: '1px solid var(--border)',
                  }}>{p}</button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: 24 }}>
          <div className="card" style={{ width: '100%', maxWidth: 480, padding: 32, position: 'relative' }}>
            <button onClick={() => setShowModal(false)} style={{ position: 'absolute', top: 16, right: 16, width: 32, height: 32, borderRadius: 8, background: 'var(--bg3)', border: '1px solid var(--border)', color: 'var(--text2)', fontSize: 16 }}>✕</button>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)', marginBottom: 24 }}>{editing ? 'Gider Düzenle' : 'Yeni Gider'}</h2>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div><label style={labelStyle}>Başlık</label><input required value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Gider başlığı" style={inputStyle} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div><label style={labelStyle}>Tutar (₺)</label><input required type="number" step="0.01" min="0.01" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} placeholder="0.00" style={inputStyle} /></div>
                <div><label style={labelStyle}>Tarih</label><input required type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} style={inputStyle} /></div>
              </div>
              <div><label style={labelStyle}>Kategori</label>
                <select required value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} style={inputStyle}>
                  <option value="">Seçin...</option>
                  {categories.map(c => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
                </select>
              </div>
              <div><label style={labelStyle}>Not (opsiyonel)</label><textarea value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} placeholder="Açıklama..." rows={2} style={{ ...inputStyle, resize: 'vertical' }} /></div>
              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '11px', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 14, fontWeight: 500, color: 'var(--text2)' }}>İptal</button>
                <button type="submit" style={{ flex: 1, padding: '11px', background: 'var(--accent)', color: '#fff', borderRadius: 10, fontSize: 14, fontWeight: 600 }}>{editing ? 'Güncelle' : 'Ekle'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleting && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: 24 }}>
          <div className="card" style={{ width: '100%', maxWidth: 360, padding: 28, textAlign: 'center' }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>🗑️</div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>Gideri Sil</h3>
            <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 20 }}>
              <strong>"{deleting.title}"</strong> giderini silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setDeleting(null)} style={{ flex: 1, padding: '10px', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 14, color: 'var(--text2)', fontWeight: 500 }}>İptal</button>
              <button onClick={handleDelete} style={{ flex: 1, padding: '10px', background: 'var(--red)', color: '#fff', borderRadius: 10, fontSize: 14, fontWeight: 600 }}>Evet, Sil</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
