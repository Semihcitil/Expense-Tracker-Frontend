import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { formatCurrency } from '../utils/formatters';
import Card from '../components/ui/Card';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';

const StatCard = ({ label, value, sub, color }) => (
  <Card style={{ padding: '20px 24px' }}>
    <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 500, letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: 10 }}>{label}</div>
    <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.5px', color: color || 'var(--text)', marginBottom: 4 }}>{value}</div>
    {sub && <div style={{ fontSize: 12, color: 'var(--text3)' }}>{sub}</div>}
  </Card>
);

const COLORS = ['#1a1a18','#6b7280','#9ca3af','#d1d5db','#e5e7eb','#4ade80','#f87171','#60a5fa'];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 8, padding: '8px 14px', fontSize: 13,
      boxShadow: 'var(--shadow)',
    }}>
      <div style={{ fontWeight: 600 }}>{payload[0]?.payload?.label}</div>
      <div style={{ color: 'var(--text2)' }}>{formatCurrency(payload[0]?.value)}</div>
    </div>
  );
};

const DashboardPage = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [yearly, setYearly] = useState(null);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  const now = new Date();

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [sumRes, yearRes, expRes] = await Promise.all([
          api.get('/reports/summary'),
          api.get(`/reports/yearly?year=${now.getFullYear()}`),
          api.get('/expenses?limit=5&sortBy=date&order=desc'),
        ]);
        setSummary(sumRes.data.data);
        setYearly(yearRes.data.data);
        setRecentExpenses(expRes.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div style={{ width: 32, height: 32, border: '3px solid var(--border)', borderTopColor: 'var(--text)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  const chartData = yearly?.months?.map(m => ({ label: m.label, value: m.total })) || [];
  const pieData = summary ? [] : [];

  const changeColor = summary?.changePercent > 0 ? 'var(--red)' : 'var(--green)';
  const changeIcon = summary?.changePercent > 0 ? '↑' : '↓';

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.5px', marginBottom: 4 }}>
          Merhaba, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text2)' }}>
          {new Date().toLocaleDateString('tr-TR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
        <StatCard
          label="Bu Ay"
          value={formatCurrency(summary?.thisMonth || 0)}
          sub={`${summary?.thisMonthCount || 0} işlem`}
        />
        <StatCard
          label="Geçen Ay"
          value={formatCurrency(summary?.lastMonth || 0)}
          sub="Karşılaştırma"
        />
        <StatCard
          label="Değişim"
          value={summary?.changePercent ? `${changeIcon} %${Math.abs(summary.changePercent)}` : '—'}
          sub="Geçen aya göre"
          color={summary?.changePercent ? changeColor : undefined}
        />
        <StatCard
          label="Toplam"
          value={formatCurrency(summary?.totalAllTime || 0)}
          sub={`${summary?.totalExpenseCount || 0} toplam işlem`}
        />
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 32 }}>
        {/* Area Chart */}
        <Card style={{ padding: '24px 24px 16px' }}>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 15, fontWeight: 600 }}>{now.getFullYear()} Yıllık Harcama</div>
            <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>Aylık dağılım</div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--text)" stopOpacity={0.12} />
                  <stop offset="95%" stopColor="var(--text)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text3)' }} axisLine={false} tickLine={false}
                tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="value" stroke="var(--text)" strokeWidth={2}
                fill="url(#colorVal)" dot={false} activeDot={{ r: 4, fill: 'var(--text)' }} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Top category */}
        <Card style={{ padding: '24px' }}>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 15, fontWeight: 600 }}>En Yüksek Kategori</div>
            <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>Bu ay</div>
          </div>
          {summary?.topCategory ? (
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', height: 160, gap: 8,
            }}>
              <div style={{ fontSize: 48 }}>📊</div>
              <div style={{ fontSize: 16, fontWeight: 600 }}>{summary.topCategory}</div>
              <div style={{ fontSize: 13, color: 'var(--text2)' }}>En çok harcama</div>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 160, color: 'var(--text3)', fontSize: 13 }}>
              Henüz veri yok
            </div>
          )}
        </Card>
      </div>

      {/* Recent Expenses */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>Son İşlemler</div>
            <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>En son eklenen giderler</div>
          </div>
        </div>
        {recentExpenses.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text3)', fontSize: 14 }}>
            Henüz gider eklenmemiş
          </div>
        ) : (
          recentExpenses.map((exp, i) => (
            <div key={exp._id} style={{
              display: 'flex', alignItems: 'center', gap: 16,
              padding: '14px 24px',
              borderBottom: i < recentExpenses.length - 1 ? '1px solid var(--border)' : 'none',
            }}>
              <div style={{
                width: 36, height: 36, borderRadius: 'var(--radius-sm)',
                background: 'var(--accent-bg)', display: 'flex',
                alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0,
              }}>
                {exp.category?.icon || '📦'}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {exp.title}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>
                  {exp.category?.name} · {new Date(exp.date).toLocaleDateString('tr-TR')}
                </div>
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', flexShrink: 0 }}>
                {formatCurrency(exp.amount, exp.currency)}
              </div>
            </div>
          ))
        )}
      </Card>
    </div>
  );
};

export default DashboardPage;
