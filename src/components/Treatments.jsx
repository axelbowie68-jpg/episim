import React from 'react';
import { TRAITEMENTS } from '../data/traitements.js';

const Bloc = ({ titre, items }) => (
  <section className="plan-card">
    <div className="plan-header"><h3>{titre}</h3></div>
    <ul className="plan-steps">{items.map((t) => <li key={t}>{t}</li>)}</ul>
  </section>
);

export default function Treatments() {
  return (
    <div>
      <p className="muted">Information générale, non exhaustive. Le choix et les doses relèvent du médecin : ne jamais commencer, arrêter ou modifier un traitement sans lui. Avec un syndrome de Dravet, certains médicaments (ex. carbamazépine, oxcarbazépine, lamotrigine) peuvent aggraver les crises.</p>
      <Bloc titre="Traitements d’urgence" items={TRAITEMENTS.urgence} />
      <Bloc titre="Traitements de fond" items={TRAITEMENTS.fond} />
      <Bloc titre="Approches non médicamenteuses" items={TRAITEMENTS.autres} />
    </div>
  );
}
