import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend } from 'recharts';
import { API } from '../context/AuthContext';

const fmt = (n) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(n || 0);
const COLORS = ['#2d6a4f','#52b788','#74c69d','#e8a838','#e07c5a','#5dade2','#a855f7','#ec4899'];

export default function Reports() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [summary, setSummary] = useState(null);
  const [monthly, setMonthly] = useState(null);
  const [yearly, setYearly] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      axios.get(`${API}/reports/summary`),
      axios.get(`${API}/reports/monthly?year=${year}&month=${month}`),
      axios.get(`${API}/reports/yearly?year=${year}`),
    ]).then(([s, m, y]) => {
      setSummary(s.data.data);
      setMonthly(m.data.data);
      setYearly(y.data.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, [year, month]);

  const MONTHS = ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
      <div style={{ width: 32, height: 32, border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div style={{ padding: '32px 36px', maxWidth: 1100 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)' }}>Raporlar</h1>
          <p style={{ fontSize: 14, color: 'var(--text2)', marginTop: 4 }}>Harcama analizi ve istatistikler</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <select value={year} onChange={e => setYear(Number(e.target.value))} style={{ padding: '8px 12px', background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 14, color: 'var(--text)' }}>
            {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <select value={month} onChange={e => setMonth(Number(e.target.value))} style={{ padding: '8px 12px', background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 14, color: 'var(--text)' }}>
            {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
          </select>
        </div>
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Tüm Zamanlar', value: fmt(summary?.totalAllTime), icon: '💰', color: '#e8a838' },
          { label: 'Bu Ay', value: fmt(monthly?.totalSpent), icon: '📅', color: '#2d6a4f' },
          { label: 'Aylık Ort.', value: fmt(yearly?.avgMonthly), icon: '📊', color: '#5dade2' },
          { label: 'Seçili Ay İşlem', value: `${monthly?.expenseCount || 0}`, icon: '📋', color: '#a855f7' },
        ].map(({ label, value, icon, color }) => (
          <div key={label} className="card" style={{ padding: '18px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</span>
              <span style={{ fontSize: 20 }}>{icon}</span>
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)' }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Yearly bar chart */}
      <div className="card" style={{ padding: 24, marginBottom: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>{year} Yılı Aylık Harcamalar</h3>
        <p style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 20 }}>Yıllık toplam: {fmt(yearly?.yearTotal)}</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={yearly?.months || []} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: 'var(--text3)' }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
            <Tooltip
              contentStyle={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }}
              formatter={v => [fmt(v), 'Harcama']}
              cursor={{ fill: 'var(--bg3)' }}
            />
            <Bar dataKey="total" fill="var(--accent)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Monthly breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Pie */}
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>
            {MONTHS[month - 1]} Kategori Dağılımı
          </h3>
          <p style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 16 }}>Toplam: {fmt(monthly?.totalSpent)}</p>
          {monthly?.byCategory?.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={monthly.byCategory} dataKey="total" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3}>
                    {monthly.byCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }} formatter={v => [fmt(v), '']} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                {monthly.byCategory.map((c, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                      <div style={{ width: 10, height: 10, borderRadius: 3, background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                      <span style={{ color: 'var(--text2)' }}>{c.icon} {c.category}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 10, fontSize: 13 }}>
                      <span style={{ color: 'var(--text)', fontWeight: 500 }}>{fmt(c.total)}</span>
                      <span style={{ color: 'var(--text3)', minWidth: 36, textAlign: 'right' }}>{c.percentage}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 180, color: 'var(--text3)', fontSize: 13 }}>Bu ay gider yok</div>
          )}
        </div>

        {/* Daily breakdown */}
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>
            {MONTHS[month - 1]} Günlük Dağılım
          </h3>
          <p style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 16 }}>{monthly?.expenseCount || 0} işlem</p>
          {monthly?.dailyBreakdown?.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={monthly.dailyBreakdown} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text3)' }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }}
                  formatter={v => [fmt(v), 'Harcama']}
                />
                <Line type="monotone" dataKey="total" stroke="var(--accent)" strokeWidth={2} dot={{ fill: 'var(--accent)', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 260, color: 'var(--text3)', fontSize: 13 }}>Bu ay gider yok</div>
          )}
        </div>
      </div>
    </div>
  );
}
