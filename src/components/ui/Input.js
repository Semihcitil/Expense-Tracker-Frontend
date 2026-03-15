import React from 'react';

const Input = ({ label, error, prefix, suffix, ...props }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && (
        <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text2)' }}>
          {label}
        </label>
      )}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {prefix && (
          <span style={{
            position: 'absolute', left: 12, fontSize: 13,
            color: 'var(--text3)', pointerEvents: 'none',
          }}>{prefix}</span>
        )}
        <input
          {...props}
          style={{
            width: '100%',
            height: 40,
            padding: `0 ${suffix ? '40px' : '14px'} 0 ${prefix ? '36px' : '14px'}`,
            fontSize: 14,
            color: 'var(--text)',
            background: 'var(--surface)',
            border: `1px solid ${error ? 'var(--red)' : 'var(--border)'}`,
            borderRadius: 'var(--radius-sm)',
            outline: 'none',
            transition: 'border-color var(--transition)',
            fontFamily: 'var(--font-sans)',
          }}
          onFocus={e => e.target.style.borderColor = 'var(--text3)'}
          onBlur={e => e.target.style.borderColor = error ? 'var(--red)' : 'var(--border)'}
        />
        {suffix && (
          <span style={{
            position: 'absolute', right: 12, fontSize: 13,
            color: 'var(--text3)', pointerEvents: 'none',
          }}>{suffix}</span>
        )}
      </div>
      {error && <span style={{ fontSize: 12, color: 'var(--red)' }}>{error}</span>}
    </div>
  );
};

export default Input;
