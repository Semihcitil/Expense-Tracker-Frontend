import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { formatCurrency, formatDateShort } from '../utils/formatters';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';

const CURRENCIES = ['TRY', 'USD', 'EUR', 'GBP'];

const ExpenseForm = ({ initial, categories, onSave, onClose }) => {
  const [form, setForm] = useState(initial || {
    title: '', amount: '', category: '', date: new Date().toISOString().split('T')[0],
    currency: 'TRY', note: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      if (initial?._id) {
        await api.put(`/expenses/${initial._id}`, form);
      } else {
        await api.post('/expenses', form);
      }
      onSave();
    } catch (err) {
      setError(err.response?.data?.error || 'Bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', height: 40, padding: '0 14px', fontSize: 14,
    color: 'var(--text)', background: 'var(--surface)',
    border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
    outline: 'none', fontFamily: 'var(--font-sans)',
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {error && (
        <div style={{ background: 'var(--red-bg)', border: '1px solid var(--red)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--red)' }}>{error}</div>
      )}
      <Input label="Başlık" placeholder="Gider başlığı" value={form.title}
        onChange={e => set('title', e.target.value)} required />

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
        <Input label="Tutar" type="number" placeholder="0.00" step="0.01" min="0.01"
          value={form.amount} onChange={e => set('amount', e.target.value)} required />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text2)' }}>Para Birimi</label>
          <select value={form.currency} onChange={e => set('currency', e.target.value)} style={inputStyle}>
            {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text2)' }}>Kategori</label>
        <select value={form.category} onChange={e => set('category', e.target.value)} required style={inputStyle}>
          <option value="">Kategori seçin</option>
          {categories.map(c => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
        </select>
      </div>

      <Input label="Tarih" type="date" value={form.date}
        onChange={e => set('date', e.target.value)} required />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text2)' }}>Not (opsiyonel)</label>
        <textarea
          placeholder="Açıklama notu..."
          value={form.note}
          onChange={e => set('note', e.target.value)}
          rows={3}
          style={{ ...inputStyle, height: 'auto', padding: '10px 14px', resize: 'vertical' }}
        />
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
        <Button type="button" variant="secondary" fullWidth onClick={onClose}>İptal</Button>
        <Button type="submit" loading={loading} fullWidth>
          {initial?._id ? 'Güncelle' : 'Ekle'}
        </Button>
      </div>
    </form>
  );
};

const ExpensesPage = () => {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [filters, setFilters] = useState({ search: '', category: '', startDate: '', endDate: '' });
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({});

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (filters.search) params.set('search', filters.search);
      if (filters.category) params.set('category', filters.category);
      if (filters.startDate) params.set('startDate', filters.startDate);
      if (filters.endDate) params.set('endDate', filters.endDate);
      const res = await api.get(`/expenses?${params}`);
      setExpenses(res.data.data);
      setMeta(res.data.meta);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [page, filters]);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data.data)).catch(() => {});
  }, []);

  const handleDelete = async () => {
    try {
      await api.delete(`/expenses/${deleteId}`);
      setDeleteId(null);
      fetchExpenses();
    } catch (e) { console.error(e); }
  };

  const handleSave = () => {
    setModalOpen(false);
    setEditItem(null);
    fetchExpenses();
  };

  const openEdit = (exp) => { setEditItem(exp); setModalOpen(true); };
  const openAdd = () => { setEditItem(null); setModalOpen(true); };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.5px', marginBottom: 4 }}>Giderler</h1>
          <p style={{ fontSize: 14, color: 'var(--text2)' }}>Tüm harcamalarınızı görün ve yönetin</p>
        </div>
        <Button onClick={openAdd} style={{ gap: 8 }}>
          <span style={{ fontSize: 18, lineHeight: 1 }}>+</span> Yeni Gider
        </Button>
      </div>

      {/* Filters */}
      <Card style={{ padding: '16px 20px', marginBottom: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 12, alignItems: 'end' }}>
          <Input placeholder="Gider ara..." value={filters.search}
            onChange={e => setFilters(p => ({ ...p, search: e.target.value }))} />
          <select
            value={filters.category}
            onChange={e => setFilters(p => ({ ...p, category: e.target.value }))}
            style={{
              height: 40, padding: '0 14px', fontSize: 14, color: 'var(--text)',
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)', outline: 'none', fontFamily: 'var(--font-sans)',
            }}
          >
            <option value="">Tüm kategoriler</option>
            {categories.map(c => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
          </select>
          <Input type="date" value={filters.startDate}
            onChange={e => setFilters(p => ({ ...p, startDate: e.target.value }))} />
          <Input type="date" value={filters.endDate}
            onChange={e => setFilters(p => ({ ...p, endDate: e.target.value }))} />
        </div>
      </Card>

      {/* Table */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {/* Table Header */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 120px 160px 120px 80px',
          padding: '12px 20px', borderBottom: '1px solid var(--border)',
          fontSize: 12, fontWeight: 600, color: 'var(--text3)',
          letterSpacing: '0.5px', textTransform: 'uppercase',
        }}>
          <span>Başlık</span><span>Tutar</span><span>Kategori</span><span>Tarih</span><span></span>
        </div>

        {loading ? (
          <div style={{ padding: 48, textAlign: 'center' }}>
            <div style={{ width: 28, height: 28, border: '3px solid var(--border)', borderTopColor: 'var(--text)', borderRadius: '50%', animation: 'spin 0.7s linear infinite', margin: '0 auto' }} />
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        ) : expenses.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--text3)', fontSize: 14 }}>
            Gider bulunamadı
          </div>
        ) : (
          expenses.map((exp, i) => (
            <div key={exp._id} style={{
              display: 'grid', gridTemplateColumns: '1fr 120px 160px 120px 80px',
              padding: '14px 20px', alignItems: 'center',
              borderBottom: i < expenses.length - 1 ? '1px solid var(--border)' : 'none',
              transition: 'background var(--transition)',
            }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--surface2)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{exp.title}</div>
                {exp.note && <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>{exp.note}</div>}
              </div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>
                {formatCurrency(exp.amount, exp.currency)}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 16 }}>{exp.category?.icon || '📦'}</span>
                <span style={{ fontSize: 13, color: 'var(--text2)' }}>{exp.category?.name || 'Kategorisiz'}</span>
              </div>
              <div style={{ fontSize: 13, color: 'var(--text2)' }}>
                {formatDateShort(exp.date)}
              </div>
              <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                <button onClick={() => openEdit(exp)} style={{
                  width: 30, height: 30, borderRadius: 6, border: '1px solid var(--border)',
                  background: 'var(--surface2)', cursor: 'pointer', fontSize: 13,
                  color: 'var(--text2)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>✎</button>
                <button onClick={() => setDeleteId(exp._id)} style={{
                  width: 30, height: 30, borderRadius: 6, border: '1px solid transparent',
                  background: 'var(--red-bg)', cursor: 'pointer', fontSize: 13,
                  color: 'var(--red)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>✕</button>
              </div>
            </div>
          ))
        )}

        {/* Pagination */}
        {meta.totalPages > 1 && (
          <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--text3)' }}>
              {meta.total} giderden {(page - 1) * 10 + 1}–{Math.min(page * 10, meta.total)} gösteriliyor
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <Button variant="secondary" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Önceki</Button>
              <Button variant="secondary" size="sm" disabled={page === meta.totalPages} onClick={() => setPage(p => p + 1)}>Sonraki →</Button>
            </div>
          </div>
        )}
      </Card>

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setEditItem(null); }}
        title={editItem ? 'Gider Düzenle' : 'Yeni Gider Ekle'}>
        <ExpenseForm initial={editItem} categories={categories} onSave={handleSave}
          onClose={() => { setModalOpen(false); setEditItem(null); }} />
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Gideri Sil" width={380}>
        <p style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 24 }}>
          Bu gideri silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button variant="secondary" fullWidth onClick={() => setDeleteId(null)}>İptal</Button>
          <Button variant="danger" fullWidth onClick={handleDelete}>Sil</Button>
        </div>
      </Modal>
    </div>
  );
};

export default ExpensesPage;
