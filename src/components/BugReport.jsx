import React, { useState } from 'react';

// Mets ton adresse ici pour recevoir les signalements
const BUG_EMAIL = '';

export default function BugReport({ lang }) {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);
  const en = lang === 'en';
  const report = `${text}\n\n---\n${navigator.userAgent}\n${window.innerWidth}×${window.innerHeight}\n${new Date().toISOString()}`;
  return (
    <section className="builder-card">
      <h3>{en ? 'Report a bug or problem' : 'Signaler un bug ou un problème'}</h3>
      <p className="muted">{en ? 'Describe what happened. Do not include real personal or health data.' : 'Décris ce qui s’est passé. N’écris aucune donnée personnelle ou de santé réelle.'}</p>
      <textarea rows="5" style={{ width: '100%' }} value={text} onChange={(e) => { setText(e.target.value); setCopied(false); }} />
      <p>
        <button className="secondary-btn" disabled={!text.trim()} onClick={() => navigator.clipboard.writeText(report).then(() => setCopied(true)).catch(() => {})}>
          {copied ? (en ? 'Copied ✓' : 'Copié ✓') : en ? 'Copy report' : 'Copier le signalement'}
        </button>{' '}
        {BUG_EMAIL && text.trim() && (
          <a href={`mailto:${BUG_EMAIL}?subject=Bug Épi'Sim&body=${encodeURIComponent(report)}`}>{en ? 'Send by email' : 'Envoyer par e-mail'}</a>
        )}
      </p>
    </section>
  );
}
