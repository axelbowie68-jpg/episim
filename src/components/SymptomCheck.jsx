import React, { useState } from 'react';

export default function SymptomCheck({ scenario, childProfile, onComplete }) {
  const [selected, setSelected] = useState(null);
  const check = scenario.symptomCheck;
  if (!check) {
    return null;
  }

  const isGirl = childProfile?.sex === 'F';
  const pronoun = isGirl ? 'a-t-elle' : 'a-t-il';
  const name = childProfile?.name || 'Enfant';

  const handleChoose = (idx) => {
    if (selected !== null) return;
    setSelected(idx);
  };

  const isCorrect = selected === check.correctIndex;
  const bonusXp = isCorrect ? 5 : 0;

  return (
    <section className="node-card symptom-check-card">
      <div className="card-meta">
        <span className="tag special-tag">Question symptômes · Début de piste</span>
        <span className="xp-tag">Bonus : +5 XP (sinon +0 XP)</span>
      </div>
      <p className="prompt">
        Quels symptômes {pronoun} ? ({name})
      </p>
      <p className="muted" style={{ marginBottom: 14 }}>
        Cette question ne compte pas dans les statistiques de réussite/échec du scénario.
      </p>
      <div className="choices">
        {check.options.map((opt, idx) => {
          let cls = 'choice-btn';
          if (selected !== null) {
            if (idx === check.correctIndex) cls += ' recommended-choice';
            else if (idx === selected) cls += ' trap-choice';
          }
          return (
            <button key={idx} className={cls} onClick={() => handleChoose(idx)}>
              {opt}
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <div className="guide-banner" style={{ marginTop: 14 }}>
          <div>
            <strong>{isCorrect ? 'Exact ! Bonus +5 XP' : 'Incorrect (+0 XP)'}</strong>{' '}
            {check.explanation}
          </div>
          <button
            type="button"
            className="guide-apply-btn"
            onClick={() => onComplete(bonusXp, isCorrect, check.options[selected])}
          >
            Démarrer le scénario →
          </button>
        </div>
      )}
    </section>
  );
}
