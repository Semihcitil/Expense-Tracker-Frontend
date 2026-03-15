import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { formatCurrency, formatMonth } from '../utils/formatters';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

const COLORS = ['#1a1a18','#4b5563','#6b7280','#9ca3af','#d1d5db','#16a34a','#dc2626','#2563eb','#d97706','#7c3aed'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 8, padding: '8px 14px', fontSize: 13, boxShadow: 'var(--shadow)',
    }}>
      <div style={{ fontWeight: 600, marginBottom: 2 }}>{label || payload[0]?.name}</div>
      <div style={{ color: 'var(--text2)' }}>{formatCurrency(payload[0]?.value)}</div>
    </div>
  );
};

const ReportsPage = () => {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [monthly, setMonthly] = useState(null);
  const [yearly, setYearly] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const [mRes, yRes] = await Promise.all([
          api.get(`/reports/monthly?year=${year}&month=${month}`),
          api.get(`/reports/yearly?year=${year}`),
        ]);
        setMonthly(mRes.data.data);
        setYearly(yRes.data.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetch();
  }, [year, month]);

  const months = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
  const years = [now.getFullYear(), now.getFullYear() - 1, now.getFullYear() - 2];

  const yearlyChartData = yearly?.months?.map(m => ({ name: m.label, value: m.total })) || [];
  const pieData = monthly?.byCategory?.slice(0, 8).map(c => ({ name: c.category, value: c.total, icon: c.icon })) || [];

  const selectStyle = {
    height: 40, padding: '0 14px', fontSize: 14, color: 'var(--text)',
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)', outline: 'none', fontFamily: 'var(--font-sans)', cursor: 'pointer',
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.5px', marginBottom: 4 }}>Raporlar</h1>
          <p style={{ fontSize: 14, color: 'var(--text2)' }}>Harcama analizinizi inceleyin</p>
        </div>
        {/* Date Pickers */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <select value={month} onChange={e => setMonth(Number(e.target.value))} style={selectStyle}>
            {months.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
          </select>
          <select value={year} onChange={e => setYear(Number(e.target.value))} style={selectStyle}>
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
          <div style={{ width: 32, height: 32, border: '3px solid var(--border)', borderTopColor: 'var(--text)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : (
        <>
          {/* Monthly Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
            <Card style={{ padding: '20px 24px' }}>
              <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 10 }}>
                {formatMonth(month, year)} Toplam
              </div>
              <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.5px' }}>
                {formatCurrency(monthly?.totalSpent || 0)}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>
                {monthly?.expenseCount || 0} işlem
              </div>
            </Card>
            <Card style={{ padding: '20px 24px' }}>
              <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 10 }}>
                {year} Yıllık Toplam
              </div>
              <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.5px' }}>
                {formatCurrency(yearly?.yearTotal || 0)}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>Tüm yıl</div>
            </Card>
            <Card style={{ padding: '20px 24px' }}>
              <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 10 }}>
                Aylık Ortalama
              </div>
              <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.5px' }}>
                {formatCurrency(yearly?.avgMonthly || 0)}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>{year} yılı</div>
            </Card>
          </div>

          {/* Charts */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
            {/* Bar Chart - Yearly */}
            <Card style={{ padding: '24px 24px 16px' }}>
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 15, fontWeight: 600 }}>{year} Yıllık Dağılım</div>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>Her ay toplam harcama</div>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={yearlyChartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text3)' }} axisLine={false} tickLine={false}
                    tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--accent-bg)' }} />
                  <Bar dataKey="value" fill="var(--text)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            {/* Pie Chart - Categories */}
            <Card style={{ padding: '24px' }}>
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 15, fontWeight: 600 }}>Kategori Dağılımı</div>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>{formatMonth(month, year)}</div>
              </div>
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90}
                      paddingAngle={3} dataKey="value">
                      {pieData.map((_, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => formatCurrency(v)} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 220, color: 'var(--text3)', fontSize: 13 }}>
                  Bu ay için veri yok
                </div>
              )}
            </Card>
          </div>

          {/* Category Breakdown Table */}
          <Card style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)' }}>
              <div style={{ fontSize: 15, fontWeight: 600 }}>Kategori Detayı</div>
              <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>{formatMonth(month, year)} harcama dağılımı</div>
            </div>
            {monthly?.byCategory?.length === 0 || !monthly ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--text3)', fontSize: 14 }}>Bu ay için veri bulunamadı</div>
            ) : (
              monthly.byCategory.map((cat, i) => (
                <div key={i} style={{
                  display: 'grid', gridTemplateColumns: '40px 1fr 120px 80px 100px',
                  gap: 16, padding: '14px 24px', alignItems: 'center',
                  borderBottom: i < monthly.byCategory.length - 1 ? '1px solid var(--border)' : 'none',
                }}>
                  <span style={{ fontSize: 20 }}>{cat.icon}</span>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{cat.category}</div>
                    <div style={{ marginTop: 6, height: 4, background: 'var(--border)', borderRadius: 99, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${cat.percentage}%`, background: 'var(--text)', borderRadius: 99, transition: 'width 0.6s ease' }} />
                    </div>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text2)' }}>{cat.count} işlem</div>
                  <div style={{ fontSize: 13, color: 'var(--text2)', fontFamily: 'var(--font-mono)' }}>%{cat.percentage}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, textAlign: 'right' }}>{formatCurrency(cat.total)}</div>
                </div>
              ))
            )}
          </Card>
        </>
      )}
    </div>
  );
};

export default ReportsPage;
