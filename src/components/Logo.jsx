import React from 'react';

export default function Logo({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Logo Épi'Sim" style={{ verticalAlign: 'middle', marginRight: 10 }}>
      <rect width="64" height="64" rx="18" fill="#4f46e5" />
      <path d="M32 52C18 43 11 35 11 25a11 11 0 0 1 21-5 11 11 0 0 1 21 5c0 10-7 18-21 27Z" fill="#fff" />
      <path d="M14 32h11l4-9 7 18 4-9h10" fill="none" stroke="#06b6d4" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
