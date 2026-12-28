import React, { useState } from 'react';
const CHECKLIST = [
  'Perte de connaissance ou regard fixe',
  'Mouvements involontaires / convulsions',
  'Respiration bruyante ou ralentie',
  'Confusion ou grande fatigue après l’épisode'
];
export default function SymptomCheck() {
  const [checked, setChecked] = useState([]);
  const toggle = (item) => setChecked((prev) => prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]);
  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Vérification rapide des symptômes</h3>
      {CHECKLIST.map((item) => (
        <label key={item} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text)', fontWeight: 400, marginBottom: '0.45rem' }}>
          <input type="checkbox" style={{ width: 'auto' }} checked={checked.includes(item)} onChange={() => toggle(item)} />
          <span>{item}</span>
        </label>
      ))}
      <p style={{ marginBottom: 0, color: 'var(--muted)', fontSize: '0.88rem' }}>
        {checked.length >= 2 ? 'Plusieurs signes observés : restez vigilant et envisagez un appel au 15/112.' : 'Cochez les signes observés pour affiner votre suivi.'}
      </p>
    </div>
  );
}
