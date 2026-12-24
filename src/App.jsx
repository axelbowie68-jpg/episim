import React, { useEffect, useMemo, useState } from 'react';
import { SCENARIOS } from './data/scenarios.js';
import { createInitialState, stepSimulation } from './engine/v4Engine.js';
import { computeAgeFromBirthDate, estimateWeightKg, sexLabel } from './engine/childProfile.js';
import { buildActionPlan } from './engine/actionPlan.js';
import ChildBuilder from './components/ChildBuilder.jsx';
import ActionPlanCard from './components/ActionPlanCard.jsx';
import Monitor from './components/Monitor.jsx';

function defaultBirthDateFor4Years() {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 4);
  return d.toISOString().slice(0, 10);
}

function hydrateChild(raw) {
  const ageInfo = computeAgeFromBirthDate(raw.birthDate);
  return { ...raw, ageInfo };
}

function interpolatePrompt(text, child) {
  return text
    .replaceAll('{name}', child?.name || 'Enfant')
    .replaceAll('{ageLabel}', child?.ageInfo?.label || 'âge non défini')
    .replaceAll('{weightKg}', String(child?.weightKg || '—'));
}

export default function App() {
  const [space, setSpace] = useState('family');
  const [childRaw, setChildRaw] = useState(() => {
    const birthDate = defaultBirthDateFor4Years();
    const ageInfo = computeAgeFromBirthDate(birthDate);
    return {
      name: 'Lucas',
      sex: 'M',
      birthDate,
      weightKg: estimateWeightKg(ageInfo),
      context: 'À la maison',
      knownEpilepsy: false
    };
  });

  const child = useMemo(() => hydrateChild(childRaw), [childRaw]);

  const handleChildChange = (next) => {
    const prevAge = childRaw.ageInfo?.label;
    const nextAgeInfo = computeAgeFromBirthDate(next.birthDate);
    const nextWeight =
      nextAgeInfo && nextAgeInfo.label !== prevAge && next.weightKg === childRaw.weightKg
        ? estimateWeightKg(nextAgeInfo)
        : next.weightKg;
    setChildRaw({ ...next, weightKg: nextWeight, ageInfo: nextAgeInfo });
  };

  const actionPlan = useMemo(() => buildActionPlan(child, space), [child, space]);

  const [simState, setSimState] = useState(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [xp, setXp] = useState(() => Number(localStorage.getItem('episim_xp') || 0));

  useEffect(() => {
    if (!isRunning || !simState) return;
    const node = simState.scenario.nodes[simState.currentNodeId];
    if (node.terminal) {
      setIsRunning(false);
      return;
    }
    const id = setInterval(() => setElapsedSec((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [isRunning, simState]);

  const startScenario = (scenario) => {
    setSimState(createInitialState(scenario, child));
    setElapsedSec(0);
    setIsRunning(true);
  };

  const handleChoice = (idx) => {
    const next = stepSimulation(simState, idx, elapsedSec);
    setSimState(next);
    const nextNode = next.scenario.nodes[next.currentNodeId];
    if (nextNode.terminal) {
      setIsRunning(false);
      const newXp = xp + next.scenario.xp;
      setXp(newXp);
      localStorage.setItem('episim_xp', String(newXp));
    }
  };

  const level = Math.floor(xp / 200) + 1;
  const filtered = SCENARIOS.filter((s) => s.space === space);

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Épi'Sim <span className="badge">V5</span></h1>
          <p className="subtitle">Profil enfant personnalisé · Plan d’action par âge · Moteur à embranchements</p>
        </div>
        <div className="xp-pill">Niveau {level} · {xp} XP</div>
      </header>

      {!simState ? (
        <main>
          <div className="space-switch">
            <button className={space === 'family' ? 'active' : ''} onClick={() => setSpace('family')}>
              Espace Familles
            </button>
            <button className={space === 'pro' ? 'active' : ''} onClick={() => setSpace('pro')}>
              Espace Professionnels
            </button>
          </div>

          <ChildBuilder child={child} onChange={handleChildChange} />
          <ActionPlanCard plan={actionPlan} />

          <section className="catalog">
            {filtered.map((sc) => (
              <article key={sc.id} className="card">
                <div className="card-meta">
                  <span className="tag">{sc.difficulty}</span>
                  <span className="xp-tag">+{sc.xp} XP</span>
                </div>
                <h2>{sc.title}</h2>
                <p>
                  Enfant : <strong>{child.name}</strong> ({sexLabel(child.sex)}, {child.ageInfo?.label || '—'}, {child.weightKg} kg)
                </p>
                <button className="primary-btn" onClick={() => startScenario(sc)}>
                  Lancer la simulation
                </button>
              </article>
            ))}
          </section>
        </main>
      ) : (
        <main className="sim-layout">
          <div className="sim-top">
            <button className="ghost-btn" onClick={() => { setSimState(null); setIsRunning(false); }}>
              ← Retour au catalogue
            </button>
            <button className="ghost-btn" onClick={() => setIsRunning((r) => !r)}>
              {isRunning ? 'Pause' : 'Reprendre'}
            </button>
          </div>

          <h2>{simState.scenario.title}</h2>
          <p className="muted">
            {simState.childProfile.name} · {sexLabel(simState.childProfile.sex)} · {simState.childProfile.ageInfo?.label} · {simState.childProfile.weightKg} kg
          </p>

          <Monitor vitals={simState.vitals} elapsedSec={elapsedSec} isRunning={isRunning} />

          {(() => {
            const node = simState.scenario.nodes[simState.currentNodeId];
            if (node.terminal) {
              return (
                <section className="debrief-card">
                  <h3>Débriefing final</h3>
                  <p className="summary">{node.summary}</p>
                  <ActionPlanCard plan={buildActionPlan(simState.childProfile, space)} />
                  <p className="score">Score de décision : {simState.score} pts · +{simState.scenario.xp} XP ajoutés</p>
                  <ul className="history-list">
                    {simState.history.map((h, i) => (
                      <li key={i} className={h.quality}>
                        <strong>T+{h.timeSec}s :</strong> {h.choiceLabel}
                        <div className="feedback">{h.feedback}</div>
                      </li>
                    ))}
                  </ul>
                  <button className="primary-btn" onClick={() => startScenario(simState.scenario)}>
                    Rejouer ce scénario
                  </button>
                </section>
              );
            }

            return (
              <section className="node-card">
                <p className="prompt">{interpolatePrompt(node.prompt, simState.childProfile)}</p>
                <div className="choices">
                  {node.choices.map((c, idx) => (
                    <button key={idx} className="choice-btn" onClick={() => handleChoice(idx)}>
                      {c.label}
                    </button>
                  ))}
                </div>
              </section>
            );
          })()}
        </main>
      )}
    </div>
  );
}
