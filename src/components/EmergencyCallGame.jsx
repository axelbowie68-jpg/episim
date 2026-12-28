import React, { useMemo, useState } from 'react';
import { emergencyDoseHint } from '../engine/spaceFeedback.js';

/**
 * Mini-jeu : structurer l'appel au 15 / 112 (/ 144) dans le bon ordre.
 * Ordre attendu :
 * 1. Âge / poids
 * 2. Durée exacte au chrono
 * 3. Antécédent connu ou 1re crise
 * 4. Traitement d'urgence administré ou non
 * 5. État respiratoire actuel (PLS / respiration)
 */
const STEPS = [
  {
    id: 'age_weight',
    title: '1. Identité & mensurations',
    prompt: 'Que transmets-tu en premier au régulateur ?',
    correctKey: 'age_weight'
  },
  {
    id: 'duration',
    title: '2. Durée de la crise',
    prompt: 'Quelle information chronométrée donnes-tu ensuite ?',
    correctKey: 'duration'
  },
  {
    id: 'history',
    title: '3. Antécédents',
    prompt: 'Comment présentes-tu le contexte médical ?',
    correctKey: 'history'
  },
  {
    id: 'treatment',
    title: '4. Traitement de secours',
    prompt: 'Que dis-tu concernant le traitement d’urgence ?',
    correctKey: 'treatment'
  },
  {
    id: 'breathing',
    title: '5. État respiratoire',
    prompt: 'Quelle est la dernière info vitale à transmettre ?',
    correctKey: 'breathing'
  }
];

function buildChoices(stepId, child, elapsedSec, context) {
  const name = child?.name || 'Enfant';
  const age = child?.ageInfo?.label || 'âge non précisé';
  const weight = child?.weightKg || '—';
  const mins = Math.floor(elapsedSec / 60);
  const secs = elapsedSec % 60;
  const durationStr = `${mins} min ${String(secs).padStart(2, '0')} s`;
  const known = child?.knownEpilepsy;
  const dose = emergencyDoseHint(weight);
  const space = context.space || 'family';

  const bank = {
    age_weight: {
      good: `Enfant ${name}, ${age}, environ ${weight} kg`,
      traps: [
        'Je ne connais pas le poids, ce n’est pas important',
        'C’est un adulte d’environ 70 kg'
      ]
    },
    duration: {
      good: `La crise dure exactement ${durationStr} (chronométrée depuis le début)`,
      traps: [
        'Ça fait un moment, je ne sais plus trop',
        'Moins d’une minute (alors que le chrono indique autre chose)'
      ]
    },
    history: {
      good: known
        ? 'Épilepsie connue, PAI / protocole existant'
        : 'Première crise connue — pas d’antécédent signalé',
      traps: [
        'Il a juste un peu de fièvre, rien de plus',
        known ? 'Première crise, aucun antécédent' : 'Épilepsie connue depuis longtemps (sans preuve)'
      ]
    },
    treatment: {
      good: context.rescueGiven
        ? `Traitement de secours administré : ${dose.drug} ${dose.dose} (selon protocole)`
        : 'Aucun traitement de secours administré pour l’instant',
      traps: [
        `J’ai donné ${dose.drug} ${dose.dose} au hasard sans protocole`,
        'Je lui ai fait boire de l’eau pendant la crise'
      ]
    },
    breathing: {
      good: context.inPls
        ? 'Inconscient qui respire, placé en PLS, surveillance continue'
        : context.spo2Low
        ? 'Respiration anormale / SpO₂ basse, cyanose possible — urgence'
        : 'Respiration présente, coloration à surveiller, pas encore en PLS',
      traps: [
        'Il dort tranquillement, pas besoin de vérifier la respiration',
        space === 'pro'
          ? 'Les autres enfants peuvent rester autour pour le rassurer'
          : 'Je le secoue pour le réveiller plus vite'
      ]
    }
  };

  const entry = bank[stepId];
  const options = [
    { key: 'good', label: entry.good, correct: true },
    { key: 'trap1', label: entry.traps[0], correct: false },
    { key: 'trap2', label: entry.traps[1], correct: false }
  ];
  // shuffle
  for (let i = options.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return options;
}

export default function EmergencyCallGame({
  child,
  elapsedSec,
  context = {},
  onComplete
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [done, setDone] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const step = STEPS[stepIndex];
  const choices = useMemo(
    () => (step ? buildChoices(step.id, child, elapsedSec, context) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stepIndex, child?.id, elapsedSec, context.rescueGiven, context.inPls, context.spo2Low, context.space]
  );

  const dose = emergencyDoseHint(child?.weightKg);

  const handlePick = (option) => {
    if (done || feedback) return;
    const ok = option.correct;
    const nextScore = score + (ok ? 1 : 0);
    const nextAnswers = [...answers, { stepId: step.id, ok, label: option.label }];
    setAnswers(nextAnswers);
    setFeedback(ok ? 'Correct — info claire pour le régulateur.' : 'Pas optimal — le régulateur a besoin d’une info précise et ordonnée.');
    setScore(nextScore);

    setTimeout(() => {
      setFeedback(null);
      if (stepIndex + 1 >= STEPS.length) {
        setDone(true);
      } else {
        setStepIndex((i) => i + 1);
      }
    }, 900);
  };

  if (done) {
    return (
      <section className="debrief-card call-game-card">
        <h3>Appel au 15 / 112 — bilan</h3>
        <p className="summary">
          Tu as structuré l’appel : <strong>{score} / {STEPS.length}</strong> informations dans le bon ordre et avec le bon contenu.
        </p>
        <p className="muted">
          Rappel dose de secours (pédagogique) pour {child?.weightKg || '—'} kg :{' '}
          <strong>{dose.drug} {dose.dose}</strong> — {dose.note}
        </p>
        <ul className="history-list">
          {answers.map((a, i) => (
            <li key={i} className={a.ok ? 'good' : 'bad'}>
              <strong>{STEPS[i].title}</strong> : {a.label}
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="primary-btn"
          style={{ marginTop: 14 }}
          onClick={() =>
            onComplete?.({
              score,
              max: STEPS.length,
              answers
            })
          }
        >
          Continuer le débriefing →
        </button>
      </section>
    );
  }

  return (
    <section className="node-card call-game-card">
      <div className="call-game-header">
        <h3>Mini-jeu — Appel au 15 / 112 (/ 144)</h3>
        <span className="tag">Étape {stepIndex + 1} / {STEPS.length}</span>
      </div>
      <p className="muted">
        Structure ton message au régulateur dans l’ordre. Enfant actif :{' '}
        <strong>{child?.name}</strong> · {child?.ageInfo?.label} · {child?.weightKg} kg
      </p>
      <p className="prompt">{step.prompt}</p>
      <div className="choices">
        {choices.map((c) => (
          <button
            key={c.key}
            type="button"
            className={`choice-btn ${feedback && c.correct ? 'recommended-choice' : ''}`}
            onClick={() => handlePick(c)}
            disabled={Boolean(feedback)}
          >
            {c.label}
          </button>
        ))}
      </div>
      {feedback && <p className={`call-feedback ${feedback.startsWith('Correct') ? 'ok' : 'ko'}`}>{feedback}</p>}
      <p className="muted" style={{ marginTop: 10, fontSize: '0.82rem' }}>
        Repère secours (poids) : {dose.drug} {dose.dose} — {dose.note}
      </p>
    </section>
  );
}
