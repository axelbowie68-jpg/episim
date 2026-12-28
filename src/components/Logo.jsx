import React from 'react';

/** Logo neutre 1.6 — bouclier minimal + tracé de vigilance */
export default function Logo({ size = 40 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="Logo Épi'Sim"
      style={{ verticalAlign: 'middle', marginRight: 10 }}
    >
      <defs>
        <linearGradient id="ep16g" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop stopColor="#64748b" />
          <stop offset="1" stopColor="#334155" />
        </linearGradient>
      </defs>
      {/* Bouclier */}
      <path
        d="M32 6L12 14v16c0 14.5 8.8 26.2 20 30 11.2-3.8 20-15.5 20-30V14L32 6z"
        fill="#f8fafc"
        stroke="url(#ep16g)"
        strokeWidth="2.5"
      />
      {/* Point central */}
      <circle cx="32" cy="28" r="5.5" fill="#334155" />
      {/* Tracé type vigilance / ECG discret */}
      <path
        d="M16 40h8l3-8 5 16 4-10 3 2h9"
        fill="none"
        stroke="#64748b"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
