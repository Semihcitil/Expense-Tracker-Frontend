import React from 'react';

const styles = {
  base: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    gap: '8px', fontFamily: 'var(--font-sans)', fontWeight: 500,
    borderRadius: 'var(--radius-sm)', transition: 'all var(--transition)',
    cursor: 'pointer', border: 'none', whiteSpace: 'nowrap',
  },
  sizes: {
    sm: { fontSize: '13px', padding: '6px 14px', height: '32px' },
    md: { fontSize: '14px', padding: '8px 18px', height: '40px' },
    lg: { fontSize: '15px', padding: '12px 24px', height: '48px' },
  },
  variants: {
    primary: {
      background: 'var(--text)', color: 'var(--bg)',
    },
    secondary: {
      background: 'var(--accent-bg)', color: 'var(--text)',
      border: '1px solid var(--border)',
    },
    ghost: {
      background: 'transparent', color: 'var(--text2)',
    },
    danger: {
      background: 'var(--red-bg)', color: 'var(--red)',
      border: '1px solid transparent',
    },
  },
};

const Button = ({
  children, variant = 'primary', size = 'md',
  disabled, loading, fullWidth, onClick, type = 'button', style = {},
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        ...styles.base,
        ...styles.sizes[size],
        ...styles.variants[variant],
        ...(fullWidth && { width: '100%' }),
        ...(disabled || loading ? { opacity: 0.5, cursor: 'not-allowed' } : {}),
        ...style,
      }}
    >
      {loading ? <span style={{ width: 16, height: 16, border: '2px solid currentColor', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} /> : null}
      {children}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </button>
  );
};

export default Button;
