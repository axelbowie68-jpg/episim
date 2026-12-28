import React from 'react';
export default function FeedbackSection({ scenario, level }) {
  const text = level >= 75
    ? `À ce niveau élevé (${level}/99), la rapidité d’alerte et la protection de la tête sont déterminantes.`
    : `Sur « ${scenario.title} » (niveau ${level}/99), pensez à chronométrer calmement et à noter chaque détail dans le carnet.`;
  return (
    <div className="card"><h3 style={{ marginTop: 0 }}>Retour pédagogique</h3><p style={{ marginBottom: 0 }}>{text}</p></div>
  );
}
