import React, { useEffect, useState } from 'react';
import { SCENARIOS } from './data/scenarios.js';
import { createInitialState, stepSimulation } from './engine/v4Engine.js';
import Monitor from './components/Monitor.jsx';

export default function App() {
  const [space, setSpace] = useState('family');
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
    setSimState(createInitialState(scenario));
    setElapsedSec(0);
    setIsRunning(true);
  };

  const handleChoice = (idx) => {
    const next = stepSimulation(simState, idx, elapsedSec);
    setSimState(next);
    const nextNode = next.scenario.nodes[next.currentNodeId];
    if (nextNode.terminal) {
      setIsRunning(false);
      const earned = next.scenario.xp;
      const newXp = xp + earned;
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
          <h1>Épi'Sim <span className="badge">V4</span></h1>
          <p className="subtitle">Apprendre. Simuler. Protéger. — Moteur à embranchements</p>
        </div>
        <div className="xp-pill">Niveau {level} · {xp} XP</div>
      </header>

      {!simState ? (
        <main>
          <div className="space-switch">
            <button
              className={space === 'family' ? 'active' : ''}
              onClick={() => setSpace('family')}
            >
              Espace Familles
            </button>
            <button
              className={space === 'pro' ? 'active' : ''}
              onClick={() => setSpace('pro')}
            >
              Espace Professionnels
            </button>
          </div>

          <section className="catalog">
            {filtered.map((sc) => (
              <article key={sc.id} className="card">
                <div className="card-meta">
                  <span className="tag">{sc.difficulty}</span>
                  <span className="xp-tag">+{sc.xp} XP</span>
                </div>
                <h2>{sc.title}</h2>
                <p>
                  Patient fictif : <strong>{sc.patient.name}</strong> ({sc.patient.age}, {sc.patient.weight}) — {sc.patient.context}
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
          <Monitor vitals={simState.vitals} elapsedSec={elapsedSec} isRunning={isRunning} />

          {(() => {
            const node = simState.scenario.nodes[simState.currentNodeId];
            if (node.terminal) {
              return (
                <section className="debrief-card">
                  <h3>Débriefing final</h3>
                  <p className="summary">{node.summary}</p>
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
                <p className="prompt">{node.prompt}</p>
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
