import React, { useEffect, useState } from 'react';
import { UI_TEXT } from '../i18n.js';

export default function SymptomCheck({ scenario, childProfile, onComplete }) {
  const check = scenario.symptomCheck;
  const [selectedList, setSelectedList] = useState([]);
  const [validated, setValidated] = useState(false);
  const [lang, setLang] = useState(() => localStorage.getItem('episim_lang') || 'fr');

  useEffect(() => {
    const onLang = (e) => setLang(e.detail || 'fr');
    window.addEventListener('episim-lang-change', onLang);
    return () => window.removeEventListener('episim-lang-change', onLang);
  }, []);

  if (!check) {
    return null;
  }

  const t = UI_TEXT[lang] || UI_TEXT.fr;
  const isGirl = childProfile?.sex === 'F';
  const name = childProfile?.name || (lang === 'en' ? 'Child' : 'Enfant');

  const extraSymptom = t.extraSymptomLabel;
  const hasExtra = check.options.some((o) =>
    /vessie|intestin|bladder|bowel/i.test(o)
  );
  const options = hasExtra ? check.options : [...check.options, extraSymptom];

  const correctIndices = Array.isArray(check.correctIndices)
    ? check.correctIndices
    : [check.correctIndex ?? 0];
  const isMulti = Boolean(check.multiSelect || correctIndices.length > 1 || !hasExtra);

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
          {t.symptomTag} · {isMulti ? t.symptomMulti : t.symptomSingle}
        </span>
        <span className="xp-tag">{t.symptomBonus}</span>
      </div>
      <p className="prompt">
        {isGirl ? t.symptomPromptGirl : t.symptomPromptBoy} ({name})
      </p>
      <p className="muted" style={{ marginBottom: 14 }}>
        {isMulti ? t.symptomMultiHint : ''}
        {t.symptomNoStats}
      </p>
      <div className="choices">
        {options.map((opt, idx) => {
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
            {t.symptomValidate} ({selectedList.length})
          </button>
        </div>
      )}

      {validated && (
        <div className="guide-banner" style={{ marginTop: 14 }}>
          <div>
            <strong>{isCorrect ? t.symptomExact : t.symptomWrong}</strong>{' '}
            {check.explanation}
          </div>
          <button
            type="button"
            className="guide-apply-btn"
            onClick={() =>
              onComplete(
                bonusXp,
                isCorrect,
                selectedList.map((i) => options[i])
              )
            }
          >
            {t.symptomStart}
          </button>
        </div>
      )}
    </section>
  );
}
