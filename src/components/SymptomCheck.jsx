import React, { useState } from 'react';

export default function SymptomCheck({ scenario, childProfile, onComplete }) {
  const check = scenario.symptomCheck;
  const [selectedList, setSelectedList] = useState([]);
  const [validated, setValidated] = useState(false);

  if (!check) {
    return null;
  }

  const isGirl = childProfile?.sex === 'F';
  const pronoun = isGirl ? 'a-t-elle' : 'a-t-il';
  const name = childProfile?.name || 'Enfant';

  const correctIndices = Array.isArray(check.correctIndices)
    ? check.correctIndices
    : [check.correctIndex ?? 0];
  const isMulti = Boolean(check.multiSelect || correctIndices.length > 1);

  const toggleOption = (idx) => {
    if (validated) return;
    if (isMulti) {
      setSelectedList((prev) =>
        prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
      );
    } else {
      setSelectedList([idx]);
      setValidated(true);
    }
  };

  const handleValidate = () => {
    if (selectedList.length === 0 || validated) return;
    setValidated(true);
  };

  const sortedSel = [...selectedList].sort((a, b) => a - b);
  const sortedCor = [...correctIndices].sort((a, b) => a - b);
  const isCorrect =
    validated &&
    sortedSel.length === sortedCor.length &&
    sortedSel.every((v, i) => v === sortedCor[i]);
  const bonusXp = isCorrect ? 5 : 0;

  return (
    <section className="node-card symptom-check-card">
      <div className="card-meta">
        <span className="tag special-tag">
          Question symptômes · {isMulti ? 'Choix multiples' : 'Choix unique'}
        </span>
        <span className="xp-tag">Bonus : +5 XP (sinon +0 XP)</span>
      </div>
      <p className="prompt">
        Quels symptômes {pronoun} ? ({name})
      </p>
      <p className="muted" style={{ marginBottom: 14 }}>
        {isMulti
          ? 'Plusieurs réponses peuvent être correctes : cochez tous les symptômes présents puis validez. '
          : ''}
        Cette question ne compte pas dans les statistiques de réussite/échec du scénario.
      </p>
      <div className="choices">
        {check.options.map((opt, idx) => {
          const isPicked = selectedList.includes(idx);
          const isRightOpt = correctIndices.includes(idx);
          let cls = 'choice-btn';
          if (validated) {
            if (isRightOpt) cls += ' recommended-choice';
            else if (isPicked && !isRightOpt) cls += ' trap-choice';
          } else if (isPicked) {
            cls += ' recommended-choice';
          }
          return (
            <button
              key={idx}
              type="button"
              className={cls}
              onClick={() => toggleOption(idx)}
            >
              {isMulti ? (isPicked ? '☑ ' : '☐ ') : ''}
              {opt}
            </button>
          );
        })}
      </div>

      {isMulti && !validated && (
        <div style={{ marginTop: 14 }}>
          <button
            type="button"
            className="primary-btn"
            disabled={selectedList.length === 0}
            onClick={handleValidate}
          >
            Valider mes réponses ({selectedList.length})
          </button>
        </div>
      )}

      {validated && (
        <div className="guide-banner" style={{ marginTop: 14 }}>
          <div>
            <strong>{isCorrect ? 'Exact ! Bonus +5 XP' : 'Incorrect (+0 XP)'}</strong>{' '}
            {check.explanation}
          </div>
          <button
            type="button"
            className="guide-apply-btn"
            onClick={() =>
              onComplete(
                bonusXp,
                isCorrect,
                selectedList.map((i) => check.options[i])
              )
            }
          >
            Démarrer le scénario →
          </button>
        </div>
      )}
    </section>
  );
}
