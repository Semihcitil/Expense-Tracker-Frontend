import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const NAV = [
  { to: '/',            icon: '▣',  label: 'Dashboard' },
  { to: '/expenses',    icon: '↕',  label: 'Giderler' },
  { to: '/categories',  icon: '◈',  label: 'Kategoriler' },
  { to: '/reports',     icon: '◎',  label: 'Raporlar' },
];

const Sidebar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside style={{
      width: 240, minHeight: '100vh', background: 'var(--surface)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      position: 'fixed', top: 0, left: 0, zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{ padding: '28px 24px 20px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, background: 'var(--text)',
            borderRadius: 8, display: 'flex', alignItems: 'center',
            justifyContent: 'center', color: 'var(--bg)', fontSize: 14, fontWeight: 700,
          }}>₺</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: '-0.3px' }}>Gider Takip</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 1 }}>Kişisel Finans</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding: '16px 12px', flex: 1 }}>
        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '1.5px', color: 'var(--text3)', padding: '4px 12px 10px', textTransform: 'uppercase' }}>Menü</div>
        {NAV.map(({ to, icon, label }) => (
          <NavLink key={to} to={to} end={to === '/'}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 12px', borderRadius: 'var(--radius-sm)',
              fontSize: 14, fontWeight: isActive ? 600 : 400,
              color: isActive ? 'var(--text)' : 'var(--text2)',
              background: isActive ? 'var(--accent-bg)' : 'transparent',
              marginBottom: 2, transition: 'all var(--transition)',
              textDecoration: 'none',
            })}
          >
            <span style={{ fontSize: 16, opacity: 0.7 }}>{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div style={{ padding: '12px', borderTop: '1px solid var(--border)' }}>
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 12,
            padding: '10px 12px', borderRadius: 'var(--radius-sm)',
            fontSize: 14, color: 'var(--text2)', background: 'transparent',
            border: 'none', cursor: 'pointer', marginBottom: 4,
            transition: 'all var(--transition)',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-bg)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <span style={{ fontSize: 16 }}>{theme === 'dark' ? '☀' : '☾'}</span>
          {theme === 'dark' ? 'Aydınlık Mod' : 'Karanlık Mod'}
        </button>

        {/* User */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 12px', borderRadius: 'var(--radius-sm)',
          background: 'var(--surface2)', border: '1px solid var(--border)',
        }}>
          <div style={{
            width: 28, height: 28, borderRadius: '50%',
            background: 'var(--text)', color: 'var(--bg)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 700, flexShrink: 0,
          }}>
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name}
            </div>
          </div>
          <button onClick={handleLogout} title="Çıkış" style={{
            fontSize: 14, color: 'var(--text3)', cursor: 'pointer',
            background: 'none', border: 'none', padding: 4,
            borderRadius: 4, transition: 'color var(--transition)',
          }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--red)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text3)'}
          >⏻</button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
