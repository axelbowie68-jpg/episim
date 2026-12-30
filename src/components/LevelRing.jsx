import React from 'react';

export default function LevelRing({ info, xp, lang }) {
  const en = lang === 'en';
  const ratio = info.next ? Math.min(1, (xp - info.minXp) / (info.next.minXp - info.minXp)) : 1;
  const length = 2 * Math.PI * 42;
  return (
    <div className="level-card">
      <svg width="96" height="96" viewBox="0 0 100 100" role="img" aria-label={`${en ? 'Level' : 'Niveau'} ${info.level}`}>
        <circle cx="50" cy="50" r="42" fill="none" stroke="var(--border)" strokeWidth="9" />
        <circle cx="50" cy="50" r="42" fill="none" stroke="var(--accent)" strokeWidth="9" strokeLinecap="round"
          strokeDasharray={`${ratio * length} ${length}`} transform="rotate(-90 50 50)" />
        <text x="50" y="51" textAnchor="middle" dominantBaseline="middle" fill="var(--text)" fontSize="32" fontWeight="700">{info.level}</text>
      </svg>
      <div>
        <h2>{en ? 'Level' : 'Niveau'} {info.level}</h2>
        {!en && <p>{info.rank}</p>}
        <p className="muted">
          {info.next
            ? en ? `${info.next.minXp - xp} XP left before level ${info.next.level}` : `Encore ${info.next.minXp - xp} XP avant le niveau ${info.next.level}`
            : en ? 'Maximum level reached' : 'Niveau maximum atteint'}
        </p>
      </div>
    </div>
  );
}
