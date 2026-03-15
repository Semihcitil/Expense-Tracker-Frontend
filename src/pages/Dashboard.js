import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { API } from '../context/AuthContext';
import { useAuth } from '../context/AuthContext';

const StatCard = ({ label, value, sub, color, icon }) => (
  <div className="card" style={{ padding: '20px 24px' }}>
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
      <div>
        <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>{label}</div>
        <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--text)', lineHeight: 1 }}>{value}</div>
        {sub && <div style={{ fontSize: 12, color: sub.startsWith('+') ? 'var(--accent)' : sub.startsWith('-') ? 'var(--red)' : 'var(--text3)', marginTop: 6 }}>{sub}</div>}
      </div>
      <div style={{ width: 40, height: 40, borderRadius: 12, background: color + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{icon}</div>
    </div>
  </div>
);

const fmt = (n) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(n || 0);

const COLORS = ['#2d6a4f','#52b788','#74c69d','#95d5b2','#b7e4c7','#d8f3dc','#e8a838','#e07c5a'];

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [yearly, setYearly] = useState(null);
  const [monthly, setMonthly] = useState(null);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const now = new Date();
    Promise.all([
      axios.get(`${API}/reports/summary`),
      axios.get(`${API}/reports/yearly?year=${now.getFullYear()}`),
      axios.get(`${API}/reports/monthly?year=${now.getFullYear()}&month=${now.getMonth() + 1}`),
      axios.get(`${API}/expenses?limit=5&sortBy=date&order=desc`),
    ]).then(([s, y, m, e]) => {
      setSummary(s.data.data);
      setYearly(y.data.data);
      setMonthly(m.data.data);
      setRecentExpenses(e.data.data || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
      <div style={{ width: 32, height: 32, border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  const changeStr = summary?.changePercent != null
    ? (summary.changePercent >= 0 ? `+${summary.changePercent}%` : `${summary.changePercent}%`) + ' geçen aya göre'
    : 'İlk ay verisi';

  return (
    <div style={{ padding: '32px 36px', maxWidth: 1200 }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)' }}>
          Merhaba, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text2)', marginTop: 4 }}>
          {new Date().toLocaleDateString('tr-TR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginBottom: 28 }}>
        <StatCard label="Bu Ay" value={fmt(summary?.thisMonth)} sub={changeStr} color="#2d6a4f" icon="📅" />
        <StatCard label="Geçen Ay" value={fmt(summary?.lastMonth)} color="#52b788" icon="📆" />
        <StatCard label="Toplam Harcama" value={fmt(summary?.totalAllTime)} color="#e8a838" icon="💰" />
        <StatCard label="Bu Ay İşlem" value={`${summary?.thisMonthCount || 0} kayıt`} color="#5dade2" icon="📋" />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20, marginBottom: 24 }}>
        {/* Area chart */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)' }}>Yıllık Harcama Trendi</h3>
            <p style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>{new Date().getFullYear()} yılı aylık dağılımı</p>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={yearly?.months || []} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="var(--accent)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text3)' }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
              <Tooltip
                contentStyle={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }}
                formatter={v => [fmt(v), 'Harcama']}
              />
              <Area type="monotone" dataKey="total" stroke="var(--accent)" strokeWidth={2} fill="url(#colorAmt)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)' }}>Bu Ay Kategoriler</h3>
          </div>
          {monthly?.byCategory?.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie data={monthly.byCategory} dataKey="total" cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3}>
                    {monthly.byCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }} formatter={v => [fmt(v), '']} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                {monthly.byCategory.slice(0, 4).map((c, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <div style={{ width: 8, height: 8, borderRadius: 2, background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                      <span style={{ color: 'var(--text2)' }}>{c.icon} {c.category}</span>
                    </div>
                    <span style={{ color: 'var(--text)', fontWeight: 500 }}>{c.percentage}%</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 160, color: 'var(--text3)', fontSize: 13 }}>
              Bu ay gider yok
            </div>
          )}
        </div>
      </div>

      {/* Recent expenses */}
      <div className="card" style={{ padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)' }}>Son Giderler</h3>
          <a href="/expenses" style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 500 }}>Tümünü gör →</a>
        </div>
        {recentExpenses.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text3)', fontSize: 13 }}>Henüz gider eklenmemiş</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {recentExpenses.map((e, i) => (
              <div key={e._id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 12px', borderRadius: 10,
                background: i % 2 === 0 ? 'transparent' : 'var(--bg3)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--accent-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                    {e.category?.icon || '📦'}
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text)' }}>{e.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text3)' }}>{e.category?.name} · {new Date(e.date).toLocaleDateString('tr-TR')}</div>
                  </div>
                </div>
                <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--red)' }}>-{fmt(e.amount)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
