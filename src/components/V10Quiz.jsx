import React, { useState } from 'react';

const QUESTIONS = [
  {
    q: "Lorsqu'un épisode commence, quelle information faut-il relever en premier ?",
    a: ["L'heure de début", "La couleur préférée de l'enfant", "Attendre la fin pour estimer la durée"],
    correct: 0,
    why: "Chronométrer dès le début permet de transmettre une durée fiable (repères 5 min et 10 min)."
  },
  {
    q: "Pendant un épisode, quelle attitude générale est la plus adaptée ?",
    a: ["Garder son calme et sécuriser l'environnement", "Maintenir les mouvements de l'enfant", "Faire boire immédiatement"],
    correct: 0,
    why: "On protège l'enfant des dangers et on évite toute contention ou liquide pendant la crise."
  },
  {
    q: "Une réponse piège fréquente consiste à…",
    a: ["Noter ce qui a été observé", "Supposer que tous les épisodes se ressemblent", "Transmettre la durée"],
    correct: 1,
    why: "Les manifestations et consignes varient : il faut observer et suivre le protocole individualisé."
  },
  {
    q: "Après l'épisode, que faut-il faire ?",
    a: ["Considérer automatiquement que tout est terminé", "Surveiller l'état de l'enfant et transmettre les observations", "Reprendre immédiatement toutes les activités"],
    correct: 1,
    why: "La phase post-critique demande une surveillance active (PLS si inconscient qui respire)."
  },
  {
    q: "Si un protocole individualisé (PAI ou consignes médicales) existe…",
    a: ["On le suit et on vérifie qu'il correspond à la situation", "On le remplace par un conseil trouvé en ligne", "On improvise une dose de médicament"],
    correct: 0,
    why: "Le PAI et la prescription médicale encadrent la conduite à tenir."
  },
  {
    q: "À quel seuil de crise convulsive persistante faut-il déclencher l'alerte d'urgence (15 / 112) ?",
    a: ["5 minutes", "25 minutes", "Uniquement après le réveil complet"],
    correct: 0,
    why: "Dans Épi'Sim V11, l'alerte d'urgence se déclenche dès 5 minutes (300 s) de crise persistante."
  }
];

export default function V10Quiz() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);

  const q = QUESTIONS[index];

  const choose = (i) => {
    if (selected !== null) return;
    setSelected(i);
    if (i === q.correct) setScore((s) => s + 1);
  };

  const next = () => {
    setSelected(null);
    setIndex((i) => (i + 1) % QUESTIONS.length);
  };

  return (
    <section className="builder-card">
      <div className="builder-header">
        <div>
          <h2>Quiz & Pièges V10 / V11</h2>
          <p className="muted">Question {index + 1} / {QUESTIONS.length} · Score : {score} / {QUESTIONS.length}</p>
        </div>
      </div>

      <p className="prompt" style={{ marginTop: 12 }}>{q.q}</p>
      <div className="choices">
        {q.a.map((opt, i) => {
          let cls = 'choice-btn';
          if (selected !== null) {
            if (i === q.correct) cls += ' recommended-choice';
            else if (i === selected) cls += ' trap-choice';
          }
          return (
            <button key={i} className={cls} onClick={() => choose(i)}>
              {opt}
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <div className="guide-banner" style={{ marginTop: 14 }}>
          <div>
            <strong>{selected === q.correct ? 'Bonne réponse !' : 'Piège !'}</strong> {q.why}
          </div>
          <button type="button" className="guide-apply-btn" onClick={next}>
            Question suivante →
          </button>
        </div>
      )}
    </section>
  );
}
