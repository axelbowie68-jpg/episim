import React, { useState } from 'react';
const QUESTIONS = [
  { q: 'À partir de quelle durée de crise faut-il appeler immédiatement les secours (15 / 112) ?', opts: ['30 secondes', '5 minutes', '15 minutes'], ans: 1 },
  { q: 'Quel est le bon réflexe concernant la bouche pendant une crise convulsive ?', opts: ['Mettre un objet pour éviter la morsure', 'Ne rien mettre dans la bouche', 'Donner de l’eau'], ans: 1 },
  { q: 'Que faire dès la fin des convulsions ?', opts: ['Placer la personne en PLS', 'La relever immédiatement', 'La laisser seule'], ans: 0 }
];
export default function V10Quiz({ onScore }) {
  const [idx, setIdx] = useState(0);
  const [msg, setMsg] = useState('');
  const q = QUESTIONS[idx];
  const pick = (i) => {
    if (i === q.ans) { setMsg('Bonne réponse !'); onScore(1); }
    else { setMsg(`Réponse attendue : ${q.opts[q.ans]}`); }
    setIdx((prev) => (prev + 1) % QUESTIONS.length);
  };
  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Quiz rapide EpiSim 1.9</h3>
      <p><strong>{q.q}</strong></p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
        {q.opts.map((o, i) => <button key={i} className="btn" onClick={() => pick(i)}>{o}</button>)}
      </div>
      {msg && <p style={{ fontWeight: 600, marginBottom: 0 }}>{msg}</p>}
    </div>
  );
}
