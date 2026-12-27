import React, { useEffect, useMemo, useState } from 'react';
import { SCENARIOS, computeLevelInfo } from './data/scenarios.js';
import {
  createInitialState,
  stepSimulation,
  triggerDoNothing,
  triggerEmergencyCall
} from './engine/v4Engine.js';
import { computeAgeFromBirthDate, estimateWeightKg, sexLabel } from './engine/childProfile.js';
import { buildActionPlan } from './engine/actionPlan.js';
import ChildBuilder from './components/ChildBuilder.jsx';
import ActionPlanCard from './components/ActionPlanCard.jsx';
import ScenarioCreator from './components/ScenarioCreator.jsx';
import Monitor from './components/Monitor.jsx';

function defaultBirthDateForYears(n) {
  const d = new Date();
  d.setFullYear(d.getFullYear() - n);
  return d.toISOString().slice(0, 10);
}

function hydrateChild(raw) {
  return { ...raw, ageInfo: computeAgeFromBirthDate(raw.birthDate) };
}

function interpolatePrompt(text, child) {
  return text
    .replaceAll('{name}', child?.name || 'Enfant')
    .replaceAll('{ageLabel}', child?.ageInfo?.label || 'âge non défini')
    .replaceAll('{weightKg}', String(child?.weightKg || '—'));
}

const DEFAULT_CHILD = (() => {
  const birthDate = defaultBirthDateForYears(4);
  const ageInfo = computeAgeFromBirthDate(birthDate);
  return {
    id: 'default-lucas',
    name: 'Lucas',
    sex: 'M',
    birthDate,
    weightKg: estimateWeightKg(ageInfo),
    context: 'À la maison',
    knownEpilepsy: false
  };
})();

export default function App() {
  const [activeTab, setActiveTab] = useState('simulations');
  const [space, setSpace] = useState('family');
  const [unlockAll, setUnlockAll] = useState(false);

  const [savedChildren, setSavedChildren] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('episim_children') || '[]');
      return stored.length > 0 ? stored : [DEFAULT_CHILD];
    } catch {
      return [DEFAULT_CHILD];
    }
  });
  const [activeChildId, setActiveChildId] = useState(savedChildren[0].id);

  const [customScenarios, setCustomScenarios] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('episim_custom_scenarios') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('episim_children', JSON.stringify(savedChildren));
  }, [savedChildren]);

  useEffect(() => {
    localStorage.setItem('episim_custom_scenarios', JSON.stringify(customScenarios));
  }, [customScenarios]);

  const activeChildRaw = savedChildren.find((c) => c.id === activeChildId) || savedChildren[0] || DEFAULT_CHILD;
  const child = useMemo(() => hydrateChild(activeChildRaw), [activeChildRaw]);

  const updateActiveChild = (nextRaw) => {
    const clean = { ...nextRaw };
    delete clean.ageInfo;
    setSavedChildren((list) => list.map((c) => (c.id === activeChildRaw.id ? clean : c)));
  };

  const saveNewChild = () => {
    const clean = { ...activeChildRaw, id: `child-${Date.now()}` };
    setSavedChildren((list) => [...list, clean]);
    setActiveChildId(clean.id);
  };

  const deleteChild = (id) => {
    setSavedChildren((list) => {
      const next = list.filter((c) => c.id !== id);
      if (id === activeChildId && next.length > 0) setActiveChildId(next[0].id);
      return next.length > 0 ? next : [DEFAULT_CHILD];
    });
  };

  const actionPlan = useMemo(() => buildActionPlan(child, space), [child, space]);
  const allScenarios = useMemo(() => [...SCENARIOS, ...customScenarios], [customScenarios]);

  const [simState, setSimState] = useState(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [xp, setXp] = useState(() => Number(localStorage.getItem('episim_xp') || 0));

  const levelInfo = useMemo(() => computeLevelInfo(xp), [xp]);

  useEffect(() => {
    if (!isRunning || !simState) return;
    if (simState.stoppedByEmergency) {
      setIsRunning(false);
      return;
    }
    const node = simState.scenario.nodes[simState.currentNodeId];
    if (node?.terminal) {
      setIsRunning(false);
      return;
    }
    const id = setInterval(() => setElapsedSec((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [isRunning, simState]);

  const finalizeXpIfEnded = (nextState) => {
    const isEnded =
      nextState.stoppedByEmergency ||
      nextState.scenario.nodes[nextState.currentNodeId]?.terminal;
    if (isEnded) {
      setIsRunning(false);
      const newXp = xp + nextState.scenario.xp;
      setXp(newXp);
      localStorage.setItem('episim_xp', String(newXp));
    }
  };

  const startScenario = (scenario) => {
    setSimState(createInitialState(scenario, child));
    setElapsedSec(0);
    setIsRunning(true);
  };

  const handleChoice = (idx) => {
    const next = stepSimulation(simState, idx, elapsedSec);
    setSimState(next);
    finalizeXpIfEnded(next);
  };

  const handleEmergencyStop = () => {
    const next = triggerEmergencyCall(simState, elapsedSec);
    setSimState(next);
    finalizeXpIfEnded(next);
  };

  const handleDoNothing = () => {
    const next = triggerDoNothing(simState, elapsedSec);
    setSimState(next);
    finalizeXpIfEnded(next);
  };

  const filtered = allScenarios
    .filter((s) => s.space === space)
    .sort((a, b) => (a.levelRequired || 1) - (b.levelRequired || 1));

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Épi'Sim <span className="badge">V6</span></h1>
          <p className="subtitle">Parcours progressif (Absence → Crise tonico-clonique sévère) · Profils & Actions rapides</p>
        </div>
        <div className="xp-pill">
          Niveau {levelInfo.level} · {xp} XP
        </div>
      </header>

      {!simState ? (
        <main>
          <div className="xp-progress-card">
            <div className="xp-progress-top">
              <span><strong>{levelInfo.label}</strong></span>
              <span className="muted">
                {levelInfo.next ? `Prochain palier : ${levelInfo.next.minXp} XP` : 'Niveau maximum atteint'}
              </span>
            </div>
            <div className="xp-bar">
              <div
                className="xp-bar-fill"
                style={{
                  width: levelInfo.next
                    ? `${Math.min(100, ((xp - levelInfo.minXp) / (levelInfo.next.minXp - levelInfo.minXp)) * 100)}%`
                    : '100%'
                }}
              />
            </div>
          </div>

          <nav className="main-menu" aria-label="Menu principal">
            <button className={activeTab === 'simulations' ? 'active' : ''} onClick={() => setActiveTab('simulations')}>
              Simulations
            </button>
            <button className={activeTab === 'child' ? 'active' : ''} onClick={() => setActiveTab('child')}>
              Créer un enfant
            </button>
            <button className={activeTab === 'plan' ? 'active' : ''} onClick={() => setActiveTab('plan')}>
              Plan d’action
            </button>
            <button className={activeTab === 'creator' ? 'active' : ''} onClick={() => setActiveTab('creator')}>
              Créer un scénario
            </button>
          </nav>

          <div className="space-switch">
            <button className={space === 'family' ? 'active' : ''} onClick={() => setSpace('family')}>
              Espace Familles
            </button>
            <button className={space === 'pro' ? 'active' : ''} onClick={() => setSpace('pro')}>
              Espace Professionnels
            </button>
          </div>

          <div className="active-child-banner">
            <span>
              Enfant actif : <strong>{child.name}</strong> ({sexLabel(child.sex)}, {child.ageInfo?.label || '—'}, {child.weightKg} kg)
            </span>
            <div className="banner-actions">
              <label className="unlock-toggle">
                <input
                  type="checkbox"
                  checked={unlockAll}
                  onChange={(e) => setUnlockAll(e.target.checked)}
                />
                Mode test (tout débloquer)
              </label>
              {activeTab !== 'child' && (
                <button className="link-btn" onClick={() => setActiveTab('child')}>Modifier</button>
              )}
            </div>
          </div>

          {activeTab === 'child' && (
            <ChildBuilder
              child={child}
              savedChildren={savedChildren}
              activeChildId={activeChildId}
              onSelectChild={setActiveChildId}
              onChange={updateActiveChild}
              onSaveNew={saveNewChild}
              onDeleteChild={deleteChild}
            />
          )}

          {activeTab === 'plan' && <ActionPlanCard plan={actionPlan} />}

          {activeTab === 'creator' && (
            <ScenarioCreator
              customScenarios={customScenarios}
              onCreate={(sc) => setCustomScenarios((list) => [sc, ...list])}
              onDelete={(id) => setCustomScenarios((list) => list.filter((s) => s.id !== id))}
            />
          )}

          {activeTab === 'simulations' && (
            <section className="catalog">
              {filtered.map((sc) => {
                const locked = !unlockAll && xp < (sc.minXp || 0);
                return (
                  <article key={sc.id} className={`card ${locked ? 'locked-card' : ''}`}>
                    <div className="card-meta">
                      <span className="tag">{sc.difficulty}</span>
                      <span className="xp-tag">+{sc.xp} XP</span>
                    </div>
                    <h2>{sc.title}</h2>
                    <p>
                      {locked
                        ? `Débloqué à ${sc.minXp} XP (tu as ${xp} XP).`
                        : `Enfant : ${child.name} (${sexLabel(child.sex)}, ${child.ageInfo?.label || '—'}, ${child.weightKg} kg)`}
                    </p>
                    <button
                      className="primary-btn"
                      disabled={locked}
                      onClick={() => startScenario(sc)}
                    >
                      {locked ? `Verrouillé (${sc.minXp} XP requis)` : 'Lancer la simulation'}
                    </button>
                  </article>
                );
              })}
            </section>
          )}
        </main>
      ) : (
        <main className="sim-layout">
          <div className="sim-top">
            <button className="ghost-btn" onClick={() => { setSimState(null); setIsRunning(false); }}>
              ← Retour au menu
            </button>
            {!simState.stoppedByEmergency && (
              <button className="ghost-btn" onClick={() => setIsRunning((r) => !r)}>
                {isRunning ? 'Pause' : 'Reprendre'}
              </button>
            )}
          </div>

          <h2>{simState.scenario.title}</h2>
          <p className="muted">
            {simState.childProfile.name} · {sexLabel(simState.childProfile.sex)} · {simState.childProfile.ageInfo?.label} · {simState.childProfile.weightKg} kg
          </p>

          <Monitor vitals={simState.vitals} elapsedSec={elapsedSec} isRunning={isRunning} />

          {(() => {
            const isEmergencyStop = simState.stoppedByEmergency;
            const node = isEmergencyStop ? null : simState.scenario.nodes[simState.currentNodeId];

            if (isEmergencyStop || node?.terminal) {
              const summary = isEmergencyStop
                ? simState.emergencyOutcome.summary
                : node.summary;

              return (
                <section className="debrief-card">
                  <h3>{isEmergencyStop ? 'Simulation stoppée — Secours appelés (15 / 112)' : 'Débriefing final'}</h3>
                  <p className="summary">{summary}</p>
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
              <>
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

                <div className="quick-actions-bar">
                  <button type="button" className="nothing-btn" onClick={handleDoNothing}>
                    Ne rien faire (laisser évoluer)
                  </button>
                  <button type="button" className="emergency-btn" onClick={handleEmergencyStop}>
                    Appeler les secours (15 / 112) — Stopper
                  </button>
                </div>
              </>
            );
          })()}
        </main>
      )}
    </div>
  );
}
