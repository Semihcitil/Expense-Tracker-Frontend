import React from 'react';

const Card = ({ children, style = {}, onClick, hover = false }) => (
  <div
    onClick={onClick}
    style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius)',
      padding: '24px',
      transition: 'all var(--transition)',
      ...(hover && { cursor: 'pointer' }),
      ...style,
    }}
    onMouseEnter={hover ? e => {
      e.currentTarget.style.borderColor = 'var(--border2)';
      e.currentTarget.style.boxShadow = 'var(--shadow)';
    } : undefined}
    onMouseLeave={hover ? e => {
      e.currentTarget.style.borderColor = 'var(--border)';
      e.currentTarget.style.boxShadow = 'none';
    } : undefined}
  >
    {children}
  </div>
);

export default Card;
