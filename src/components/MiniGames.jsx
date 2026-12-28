import React, { useState } from 'react';
export default function MiniGames({ onScore }) {
  const [step, setStep] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [calm, setCalm] = useState(0);
  const sequence = [
    { label: 'Déclencher le chronomètre', ok: true },
    { label: 'Mettre un objet dans la bouche', ok: false },
    { label: 'Protéger la tête et dégager l’espace', ok: true }
  ];
  const handleSeq = (ok) => {
    if (ok) { setFeedback('Excellent réflexe !'); onScore(1); }
    else { setFeedback('Mauvais réflexe : ne jamais rien mettre dans la bouche.'); }
    setStep((s) => (s + 1) % sequence.length);
  };
  return (
    <div className="grid">
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Mini-jeu : Tri des réflexes</h3>
        <p style={{ color: 'var(--muted)' }}>Action proposée :</p>
        <p><strong>{sequence[step].label}</strong></p>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-primary" onClick={() => handleSeq(sequence[step].ok)}>Bon réflexe</button>
          <button className="btn" onClick={() => handleSeq(!sequence[step].ok)}>À éviter</button>
        </div>
        {feedback && <p style={{ fontWeight: 600, marginBottom: 0 }}>{feedback}</p>}
      </div>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Mini-jeu : Défi Calme</h3>
        <p style={{ color: 'var(--muted)' }}>Cliquez 5 fois en rythme pour simuler un accompagnement calme et régulier.</p>
        <div className="kpi" style={{ marginBottom: '0.7rem' }}><div className="val">{calm} / 5</div><div className="lbl">Cycles de respiration</div></div>
        <button className="btn btn-primary" onClick={() => {
          const next = calm + 1;
          if (next >= 5) { setCalm(0); onScore(1); } else { setCalm(next); }
        }}>Inspirer / Expirer</button>
      </div>
    </div>
  );
}
