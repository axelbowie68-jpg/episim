import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SCENARIOS, computeLevelInfo, getSymptomCheckForScenario } from './data/scenarios.js';
import {
  ALERT_5MIN_SEC,
  applyElapsedTick,
  createInitialState,
  getRecommendedChoiceIndex,
  stepSimulation,
  triggerDoNothing,
  triggerEmergencyCall
} from './engine/v4Engine.js';
import { computeAgeFromBirthDate, estimateWeightKg, sexLabel } from './engine/childProfile.js';
import { buildActionPlan } from './engine/actionPlan.js';
import ChildBuilder from './components/ChildBuilder.jsx';
import ActionPlanCard from './components/ActionPlanCard.jsx';
import MedicalGuides from './components/MedicalGuides.jsx';
import FeedbackSection from './components/FeedbackSection.jsx';
import ScenarioCreator from './components/ScenarioCreator.jsx';
import Monitor from './components/Monitor.jsx';
import V10Quiz from './components/V10Quiz.jsx';
import StatsDashboard from './components/StatsDashboard.jsx';
import VitalsEvolutionChart from './components/VitalsEvolutionChart.jsx';
import Logo from './components/Logo.jsx';
import { buildVariant, getLock, registerAttempt, formatTime, unlockViaReflex } from './engine/v12Engine.js';
import SymptomCheck from './components/SymptomCheck.jsx';
import EmergencyCallGame from './components/EmergencyCallGame.jsx';
import { derivePatientState } from './engine/patientState.js';
import { buildSpaceDebriefTips, emergencyDoseHint } from './engine/spaceFeedback.js';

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
    .replaceAll('{weightKg}', String(child?.weightKg || '—'))
    .replaceAll('{context}', child?.context || 'du quotidien');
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

const EMPTY_STATS = {
  successes: 0,
  failures: 0,
  emergencies: 0,
  totalTimeSec: 0,
  byChild: {},
  runs: []
};

export default function App() {
  const [hasCreatedChild, setHasCreatedChild] = useState(
    () => localStorage.getItem('episim_onboarded_v11') === 'true' || localStorage.getItem('episim_onboarded_v9') === 'true'
  );
  const [activeTab, setActiveTab] = useState('simulations');
  const [space, setSpace] = useState('family');
  const [unlockAll, setUnlockAll] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('episim_theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('episim_theme', theme);
  }, [theme]);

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

  const [feedbacks, setFeedbacks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('episim_feedbacks') || '[]');
    } catch {
      return [];
    }
  });

  const [stats, setStats] = useState(() => {
    try {
      return { ...EMPTY_STATS, ...JSON.parse(localStorage.getItem('episim_stats_v11') || '{}') };
    } catch {
      return EMPTY_STATS;
    }
  });

  useEffect(() => {
    localStorage.setItem('episim_children', JSON.stringify(savedChildren));
  }, [savedChildren]);

  useEffect(() => {
    localStorage.setItem('episim_custom_scenarios', JSON.stringify(customScenarios));
  }, [customScenarios]);

  useEffect(() => {
    localStorage.setItem('episim_feedbacks', JSON.stringify(feedbacks));
  }, [feedbacks]);

  useEffect(() => {
    localStorage.setItem('episim_stats_v11', JSON.stringify(stats));
  }, [stats]);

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

  const confirmOnboardingChild = () => {
    localStorage.setItem('episim_onboarded_v11', 'true');
    setHasCreatedChild(true);
    setActiveTab('simulations');
  };

  const actionPlan = useMemo(() => buildActionPlan(child, space), [child, space]);
  const allScenarios = useMemo(() => [...SCENARIOS, ...customScenarios], [customScenarios]);

  const [simState, setSimState] = useState(null);
  const [pendingSymptom, setPendingSymptom] = useState(null);
  const [lastSymptomBonus, setLastSymptomBonus] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [timeScale, setTimeScale] = useState(1);
  const [rescueGiven, setRescueGiven] = useState(false);
  const [showCallGame, setShowCallGame] = useState(false);
  const [callGameDone, setCallGameDone] = useState(false);
  const [callGameResult, setCallGameResult] = useState(null);
  const [xp, setXp] = useState(() => Number(localStorage.getItem('episim_xp') || 0));
  const recordedRunRef = useRef(false);
  const [, setClock] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setClock((c) => c + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const levelInfo = useMemo(() => computeLevelInfo(xp), [xp]);

  const recordCompletion = (nextState, durationSec) => {
    if (recordedRunRef.current) return;
    const isEnded =
      nextState.stoppedByEmergency ||
      nextState.failedByTimeout ||
      nextState.scenario.nodes[nextState.currentNodeId]?.terminal;
    if (!isEnded) return;

    recordedRunRef.current = true;
    setIsRunning(false);

    const status = nextState.outcomeStatus || (nextState.stoppedByEmergency ? 'emergency' : 'success');
    const gainedXp = status === 'failure' ? Math.round(nextState.scenario.xp * 0.25) : nextState.scenario.xp;
    const newXp = xp + gainedXp;
    setXp(newXp);
    localStorage.setItem('episim_xp', String(newXp));

    const cid = nextState.childProfile?.id || activeChildId;
    setStats((prev) => {
      const prevChild = prev.byChild?.[cid] || { successes: 0, failures: 0, emergencies: 0, totalTimeSec: 0 };
      const nextChild = {
        successes: prevChild.successes + (status === 'success' ? 1 : 0),
        failures: prevChild.failures + (status === 'failure' ? 1 : 0),
        emergencies: prevChild.emergencies + (status === 'emergency' ? 1 : 0),
        totalTimeSec: prevChild.totalTimeSec + durationSec
      };
      return {
        successes: prev.successes + (status === 'success' ? 1 : 0),
        failures: prev.failures + (status === 'failure' ? 1 : 0),
        emergencies: prev.emergencies + (status === 'emergency' ? 1 : 0),
        totalTimeSec: prev.totalTimeSec + durationSec,
        byChild: { ...(prev.byChild || {}), [cid]: nextChild },
        runs: [
          {
            id: `run-${Date.now()}`,
            date: new Date().toLocaleDateString('fr-FR'),
            title: nextState.scenario.title,
            status,
            durationSec,
            score: nextState.score
          },
          ...(prev.runs || [])
        ].slice(0, 100)
      };
    });
  };

  useEffect(() => {
    if (!isRunning || !simState) return;
    if (simState.stoppedByEmergency || simState.failedByTimeout) {
      setIsRunning(false);
      return;
    }
    const node = simState.scenario.nodes[simState.currentNodeId];
    if (node?.terminal) {
      setIsRunning(false);
      return;
    }

    const tickMs = Math.max(50, Math.round(1000 / timeScale));
    const id = setInterval(() => {
      setElapsedSec((prevSec) => {
        const nextSec = prevSec + 1;
        setSimState((curr) => {
          if (!curr) return curr;
          const ticked = applyElapsedTick(curr, nextSec);
          if (ticked.failedByTimeout) {
            recordCompletion(ticked, nextSec);
          }
          return ticked;
        });
        return nextSec;
      });
    }, tickMs);

    return () => clearInterval(id);
  }, [isRunning, simState, timeScale]);

  const startScenario = (scenario, guidedMode = false) => {
    scenario = allScenarios.find((s) => s.id === scenario.id) || scenario;
    if (getLock(scenario.id).remainingMs > 0) {
      setSimState(null);
      setIsRunning(false);
      setActiveTab(scenario.category === 'special' ? 'special' : 'simulations');
      return;
    }
    recordedRunRef.current = false;
    const scWithSymptoms = { ...scenario, symptomCheck: getSymptomCheckForScenario(scenario) };
    setSimState(null);
    setIsRunning(false);
    setElapsedSec(0);
    setTimeScale(1);
    setRescueGiven(false);
    setShowCallGame(false);
    setCallGameDone(false);
    setCallGameResult(null);
    setLastSymptomBonus(0);
    setPendingSymptom({ scenario: scWithSymptoms, guidedMode });
  };

  const handleSymptomComplete = (bonusXp) => {
    if (!pendingSymptom) return;
    if (bonusXp > 0) {
      const updatedXp = xp + bonusXp;
      setXp(updatedXp);
      localStorage.setItem('episim_xp', String(updatedXp));
    }
    setLastSymptomBonus(bonusXp);
    const variant = buildVariant(pendingSymptom.scenario);
    setSimState(createInitialState(variant, child, { guidedMode: pendingSymptom.guidedMode }));
    registerAttempt(pendingSymptom.scenario.id, variant.used);
    setPendingSymptom(null);
    setElapsedSec(0);
    setIsRunning(true);
  };

  const getNextScenario = (currentScenario) => {
    if (!currentScenario) return null;
    if (currentScenario.category === 'special') {
      const specials = allScenarios.filter((s) => s.category === 'special');
      const idx = specials.findIndex((s) => s.id === currentScenario.id);
      return idx >= 0 && idx + 1 < specials.length ? specials[idx + 1] : specials[0] || null;
    }
    const pool = allScenarios
      .filter((s) => s.category !== 'special' && (s.space === space || s.space === 'both'))
      .sort((a, b) => (a.levelRequired || 1) - (b.levelRequired || 1));
    const idx = pool.findIndex((s) => s.id === currentScenario.id);
    return idx >= 0 && idx + 1 < pool.length ? pool[idx + 1] : pool[0] || null;
  };

  const handleNextScenario = () => {
    const nextScenario = getNextScenario(simState?.scenario);
    if (!nextScenario) {
      setSimState(null);
      setIsRunning(false);
      return;
    }
    const isLocked = !unlockAll && xp < (nextScenario.minXp || 0);
    if (isLocked) {
      setSimState(null);
      setIsRunning(false);
      setActiveTab(nextScenario.category === 'special' ? 'special' : 'simulations');
      return;
    }
    startScenario(nextScenario, simState.guidedMode);
  };

  const handleChoice = (idx) => {
    const next = stepSimulation(simState, idx, elapsedSec);
    setSimState(next);
    recordCompletion(next, elapsedSec);
  };

  const handleEmergencyStop = () => {
    const next = triggerEmergencyCall(simState, elapsedSec);
    setSimState(next);
    recordCompletion(next, elapsedSec);
  };

  const handleDoNothing = () => {
    const next = triggerDoNothing(simState, elapsedSec);
    setSimState(next);
    recordCompletion(next, elapsedSec);
  };

  const toggleGuidedMode = () => {
    setSimState((prev) => (prev ? { ...prev, guidedMode: !prev.guidedMode } : prev));
  };

  const standardFiltered = allScenarios
    .filter((s) => s.category !== 'special' && (s.space === space || s.space === 'both'))
    .sort((a, b) => (a.levelRequired || 1) - (b.levelRequired || 1));

  const specialFiltered = allScenarios.filter((s) => s.category === 'special');

  if (!hasCreatedChild) {
    return (
      <div className="app">
      <div className="legal-banner" role="note">
        Outil de simulation / formation — En cas de crise réelle, appelez le <strong>15 / 112</strong>
      </div>
        <header className="header">
          <div>
            <h1><Logo />Épi'Sim <span className="badge">1.7</span></h1>
            <p className="subtitle">Étape 1 : création de l’enfant fictif avant de démarrer</p>
          </div>
          <div className="header-right">
            <div className="theme-switch" role="group" aria-label="Thème d’affichage">
              <button type="button" className={theme === 'light' ? 'active' : ''} onClick={() => setTheme('light')}>Clair</button>
              <button type="button" className={theme === 'dark' ? 'active' : ''} onClick={() => setTheme('dark')}>Sombre</button>
              <button type="button" className={theme === 'colorblind' ? 'active' : ''} onClick={() => setTheme('colorblind')}>Daltonien</button>
            </div>
          </div>
        </header>
        <main>
          <ChildBuilder
            child={child}
            savedChildren={savedChildren}
            activeChildId={activeChildId}
            onSelectChild={setActiveChildId}
            onChange={updateActiveChild}
            onSaveNew={saveNewChild}
            onDeleteChild={deleteChild}
            introMode={true}
            onConfirmStart={confirmOnboardingChild}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="legal-banner" role="note">
        Outil de simulation / formation — En cas de crise réelle, appelez le <strong>15 / 112</strong>
      </div>
      <header className="header">
        <div>
          <h1><Logo />Épi'Sim <span className="badge">1.7</span></h1>
          <p className="subtitle">1.7 · Thèmes clair / sombre / daltonien · Normes âge en gras</p>
        </div>
        <div className="header-right">
          <div className="theme-switch" role="group" aria-label="Thème d’affichage">
            <button type="button" className={theme === 'light' ? 'active' : ''} onClick={() => setTheme('light')}>Clair</button>
            <button type="button" className={theme === 'dark' ? 'active' : ''} onClick={() => setTheme('dark')}>Sombre</button>
            <button type="button" className={theme === 'colorblind' ? 'active' : ''} onClick={() => setTheme('colorblind')}>Daltonien</button>
          </div>
          <div className="xp-pill">{levelInfo.rank} · Niv. {levelInfo.level} · {xp} XP</div>
        </div>
      </header>

      {pendingSymptom ? (
        <main className="sim-layout">
          <div className="sim-top">
            <button className="ghost-btn" onClick={() => setPendingSymptom(null)}>← Retour au menu</button>
          </div>
          <h2>{pendingSymptom.scenario.title}</h2>
          <p className="muted">{child.name} · {child.ageInfo?.label} · {child.weightKg} kg</p>
          <SymptomCheck scenario={pendingSymptom.scenario} childProfile={child} onComplete={handleSymptomComplete} />
        </main>
      ) : !simState ? (
        <main>
          <div className="xp-progress-card">
            <div className="xp-progress-top">
              <span><strong>Rang : {levelInfo.rank}</strong> · {levelInfo.label}</span>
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
            <button className={activeTab === 'simulations' ? 'active' : ''} onClick={() => setActiveTab('simulations')}>Simulations</button>
            <button className={activeTab === 'special' ? 'active' : ''} onClick={() => setActiveTab('special')}>Spéciaux (12)</button>
            <button className={activeTab === 'quiz' ? 'active' : ''} onClick={() => setActiveTab('quiz')}>Quiz</button>
            <button className={activeTab === 'stats' ? 'active' : ''} onClick={() => setActiveTab('stats')}>Statistiques</button>
            <button className={activeTab === 'guides' ? 'active' : ''} onClick={() => setActiveTab('guides')}>Normes, RCP & PLS</button>
            <button className={activeTab === 'plan' ? 'active' : ''} onClick={() => setActiveTab('plan')}>Plan d’action</button>
            <button className={activeTab === 'child' ? 'active' : ''} onClick={() => setActiveTab('child')}>Enfants</button>
            <button className={activeTab === 'creator' ? 'active' : ''} onClick={() => setActiveTab('creator')}>Créer</button>
            <button className={activeTab === 'feedback' ? 'active' : ''} onClick={() => setActiveTab('feedback')}>Avis</button>
          </nav>

          {(activeTab === 'simulations' || activeTab === 'plan') && (
            <div className="space-switch">
              <button className={space === 'family' ? 'active' : ''} onClick={() => setSpace('family')}>Espace Familles</button>
              <button className={space === 'pro' ? 'active' : ''} onClick={() => setSpace('pro')}>Espace Professionnels</button>
            </div>
          )}

          <div className="active-child-banner">
            <span>Enfant actif : <strong>{child.name}</strong> ({sexLabel(child.sex)}, {child.ageInfo?.label || '—'}, {child.weightKg} kg)</span>
            <div className="banner-actions">
              <label className="unlock-toggle">
                <input type="checkbox" checked={unlockAll} onChange={(e) => setUnlockAll(e.target.checked)} />
                Mode test (tout débloquer)
              </label>
              {activeTab !== 'child' && (
                <button className="link-btn" onClick={() => setActiveTab('child')}>Modifier</button>
              )}
            </div>
          </div>

          {activeTab === 'child' && (
            <ChildBuilder child={child} savedChildren={savedChildren} activeChildId={activeChildId} onSelectChild={setActiveChildId} onChange={updateActiveChild} onSaveNew={saveNewChild} onDeleteChild={deleteChild} />
          )}
          {activeTab === 'quiz' && <V10Quiz />}
          {activeTab === 'stats' && (
            <StatsDashboard stats={stats} activeChildId={activeChildId} childrenList={savedChildren} onResetStats={() => setStats(EMPTY_STATS)} />
          )}
          {activeTab === 'guides' && <MedicalGuides child={child} />}
          {activeTab === 'plan' && <ActionPlanCard plan={actionPlan} />}
          {activeTab === 'feedback' && (
            <FeedbackSection feedbacks={feedbacks} onAddFeedback={(fb) => setFeedbacks((l) => [fb, ...l])} onDeleteFeedback={(id) => setFeedbacks((l) => l.filter((f) => f.id !== id))} />
          )}
          {activeTab === 'creator' && (
            <ScenarioCreator customScenarios={customScenarios} onCreate={(sc) => setCustomScenarios((l) => [sc, ...l])} onDelete={(id) => setCustomScenarios((l) => l.filter((s) => s.id !== id))} />
          )}

          {activeTab === 'simulations' && (
            <section className="catalog">
              {standardFiltered.map((sc) => {
                const locked = !unlockAll && xp < (sc.minXp || 0);
                return (
                  <article key={sc.id} className={`card ${locked ? 'locked-card' : ''}`}>
                    <div className="card-meta"><span className="tag">{sc.difficulty}</span><span className="xp-tag">+{sc.xp} XP</span></div>
                    <h2>{sc.title}</h2>
                    <p>{locked ? `Débloqué à ${sc.minXp} XP.` : `Enfant : ${child.name} (${child.weightKg} kg)`}</p>
                    {getLock(sc.id).remainingMs > 0 && (
                      <div className="lock-box">
                        <p><strong>Bloqué après 3 essais : {formatTime(getLock(sc.id).remainingMs)}</strong></p>
                        <button
                          type="button"
                          className="secondary-btn"
                          onClick={() => {
                            unlockViaReflex(sc.id);
                            setClock((c) => c + 1);
                          }}
                        >
                          Lire la fiche réflexe → déblocage accéléré (2 min)
                        </button>
                      </div>
                    )}
                    <div className="card-btn-group">
                      <button className="primary-btn" disabled={locked} onClick={() => startScenario(sc, false)}>
                        {locked ? `Verrouillé (${sc.minXp} XP)` : 'Lancer'}
                      </button>
                      {!locked && (
                        <button className="guide-launch-btn" onClick={() => startScenario(sc, true)}>Mode guidé</button>
                      )}
                    </div>
                  </article>
                );
              })}
            </section>
          )}

          {activeTab === 'special' && (
            <section className="catalog">
              {specialFiltered.map((sc) => (
                <article key={sc.id} className="card special-card">
                  <div className="card-meta"><span className="tag special-tag">Spécial</span><span className="xp-tag">+{sc.xp} XP</span></div>
                  <h2>{sc.title}</h2>
                  <p className="special-desc">{sc.description}</p>
                  {getLock(sc.id).remainingMs > 0 && (
                      <div className="lock-box">
                        <p><strong>Bloqué après 3 essais : {formatTime(getLock(sc.id).remainingMs)}</strong></p>
                        <button
                          type="button"
                          className="secondary-btn"
                          onClick={() => {
                            unlockViaReflex(sc.id);
                            setClock((c) => c + 1);
                          }}
                        >
                          Lire la fiche réflexe → déblocage accéléré (2 min)
                        </button>
                      </div>
                    )}
                  <div className="card-btn-group">
                    <button className="primary-btn" onClick={() => startScenario(sc, false)}>Lancer</button>
                    <button className="guide-launch-btn" onClick={() => startScenario(sc, true)}>Mode guidé</button>
                  </div>
                </article>
              ))}
            </section>
          )}
        </main>
      ) : (
        <main className="sim-layout">
          <div className="sim-top">
            <button className="ghost-btn" onClick={() => { setSimState(null); setIsRunning(false); }}>← Retour au menu</button>
            <div className="sim-top-right">
              {!simState.stoppedByEmergency && !simState.failedByTimeout && (
                <button className={`ghost-btn ${simState.guidedMode ? 'guide-active-btn' : ''}`} onClick={toggleGuidedMode}>
                  {simState.guidedMode ? 'Guidage app : ON' : 'Guidage app : OFF'}
                </button>
              )}
              {!simState.stoppedByEmergency && !simState.failedByTimeout && (
                <button className="ghost-btn" onClick={() => setIsRunning((r) => !r)}>
                  {isRunning ? 'Pause' : 'Reprendre'}
                </button>
              )}
            </div>
          </div>

          {elapsedSec >= ALERT_5MIN_SEC && !simState.failedByTimeout && !simState.stoppedByEmergency && (
            <div className="alert-5min-banner">
              <strong>ALERTE 5 MINUTES :</strong> Crise convulsive persistante — appelez immédiatement le 15 / 112 (échec automatique à 10 min).
            </div>
          )}

          <h2>{simState.scenario.title}</h2>
          <p className="muted">{simState.childProfile.name} · {simState.childProfile.ageInfo?.label} · {simState.childProfile.weightKg} kg</p>

          <Monitor
            vitals={simState.vitals}
            elapsedSec={elapsedSec}
            isRunning={isRunning}
            timeScale={timeScale}
            onTimeScaleChange={setTimeScale}
            patientState={derivePatientState(simState.vitals, {
              stoppedByEmergency: simState.stoppedByEmergency,
              failedByTimeout: simState.failedByTimeout,
              alert5MinTriggered: simState.alert5MinTriggered,
              inPls: rescueGiven && simState.vitals?.consciousness?.toLowerCase?.().includes('pls')
            })}
            onGiveRescue={() => {
              if (rescueGiven) return;
              setRescueGiven(true);
              const dose = emergencyDoseHint(simState.childProfile?.weightKg);
              setSimState((curr) => {
                if (!curr) return curr;
                return {
                  ...curr,
                  history: [
                    ...curr.history,
                    {
                      nodeId: curr.currentNodeId,
                      prompt: 'Traitement de secours',
                      choiceLabel: `${dose.drug} ${dose.dose}`,
                      feedback: `Traitement de secours simulé (${dose.note})`,
                      quality: 'good',
                      timeSec: elapsedSec,
                      spentSec: 0
                    }
                  ],
                  score: curr.score + 15,
                  vitalsTimeline: [
                    ...curr.vitalsTimeline,
                    {
                      t: elapsedSec,
                      ...curr.vitals,
                      decision: `Secours : ${dose.drug} ${dose.dose}`,
                      quality: 'good'
                    }
                  ]
                };
              });
            }}
          />

          {(() => {
            const isEmergencyStop = simState.stoppedByEmergency;
            const isTimeoutFail = simState.failedByTimeout;
            const node = isEmergencyStop || isTimeoutFail ? null : simState.scenario.nodes[simState.currentNodeId];

            if (isEmergencyStop || isTimeoutFail || node?.terminal) {
              const title = isTimeoutFail
                ? 'Échec — Crise convulsive persistante à 10 minutes'
                : isEmergencyStop
                ? 'Simulation stoppée — Secours appelés (15 / 112)'
                : 'Débriefing final';
              const summary = isTimeoutFail
                ? 'La crise a duré 10 minutes sans résolution : échec critique enregistré dans les statistiques.'
                : isEmergencyStop
                ? simState.emergencyOutcome.summary
                : node.summary;

              const needsCallGame =
                (isEmergencyStop || isTimeoutFail || elapsedSec >= ALERT_5MIN_SEC || simState.scenario?.severity === 'severe') &&
                !callGameDone;
              const spaceTips = buildSpaceDebriefTips(space, {
                elapsedSec,
                alert5Min: simState.alert5MinTriggered || elapsedSec >= ALERT_5MIN_SEC,
                firstSeizure: !simState.childProfile?.knownEpilepsy,
                emergency: isEmergencyStop
              });

              if (needsCallGame && !showCallGame) {
                return (
                  <section className="debrief-card">
                    <h3>{title}</h3>
                    <p className="summary">{summary}</p>
                    <p className="score">
                      Score : {simState.score} pts · Bonus symptômes : <strong>+{lastSymptomBonus} XP</strong> · Temps : <strong>{elapsedSec}s</strong>
                      {rescueGiven ? ' · Traitement de secours donné' : ''}
                    </p>
                    <p className="muted">Avant le débriefing complet, structure ton appel au régulateur.</p>
                    <button type="button" className="primary-btn" onClick={() => setShowCallGame(true)}>
                      Commencer l’appel 15 / 112 →
                    </button>
                  </section>
                );
              }

              if (showCallGame && !callGameDone) {
                return (
                  <EmergencyCallGame
                    child={simState.childProfile}
                    elapsedSec={elapsedSec}
                    context={{
                      space,
                      rescueGiven,
                      inPls: Boolean(simState.vitals?.consciousness?.toLowerCase?.().includes('pls')),
                      spo2Low: (simState.vitals?.spo2 || 100) < 92
                    }}
                    onComplete={(result) => {
                      setCallGameResult(result);
                      setCallGameDone(true);
                      setShowCallGame(false);
                      if (result.score >= 4) {
                        setSimState((curr) => (curr ? { ...curr, score: curr.score + 25 } : curr));
                      }
                    }}
                  />
                );
              }

              return (
                <section className="debrief-card">
                  <h3>{title}</h3>
                  <p className="summary">{summary}</p>
                  <p className="score">
                    Score : {simState.score} pts · Bonus symptômes : <strong>+{lastSymptomBonus} XP</strong> · Temps consommé : <strong>{elapsedSec}s</strong>
                    {rescueGiven ? ' · Secours médicamenteux simulé' : ''}
                    {callGameResult ? ` · Appel 15/112 : ${callGameResult.score}/${callGameResult.max}` : ''}
                  </p>

                  <div className="space-tips-card">
                    <h4>{spaceTips.title}</h4>
                    <ul>
                      {spaceTips.tips.map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ul>
                  </div>

                  {callGameResult && (
                    <p className="muted">Mini-jeu appel 15/112 terminé : {callGameResult.score}/{callGameResult.max} infos correctes.</p>
                  )}

                  <VitalsEvolutionChart timeline={simState.vitalsTimeline} history={simState.history} />
                  <ActionPlanCard plan={buildActionPlan(simState.childProfile, space)} />

                  <ul className="history-list">
                    {simState.history.map((h, i) => (
                      <li key={i} className={h.quality}>
                        <strong>T+{h.timeSec}s (durée étape : {h.spentSec ?? 0}s) :</strong> {h.choiceLabel}
                        <div className="feedback">{h.feedback}</div>
                      </li>
                    ))}
                  </ul>

                  <div className="card-btn-group">
                    <button className="primary-btn" onClick={handleNextScenario}>Scénario suivant →</button>
                    <button className="secondary-btn" onClick={() => startScenario(simState.scenario, simState.guidedMode)}>Rejouer ce scénario</button>
                    <button className="guide-launch-btn" onClick={() => startScenario(simState.scenario, true)}>Rejouer en mode guidé</button>
                  </div>
                </section>
              );
            }

            const recommendedIdx = getRecommendedChoiceIndex(node);
            return (
              <>
                {simState.guidedMode && (
                  <div className="guide-banner">
                    <div><strong>Guide de l'app :</strong> {node.guideHint}</div>
                    {recommendedIdx >= 0 && (
                      <button type="button" className="guide-apply-btn" onClick={() => handleChoice(recommendedIdx)}>
                        Appliquer le conseil →
                      </button>
                    )}
                  </div>
                )}

                <section className="node-card">
                  <p className="prompt">{interpolatePrompt(node.prompt, simState.childProfile)}</p>
                  <div className="choices">
                    {node.choices.map((c, idx) => {
                      const isRec = simState.guidedMode && idx === recommendedIdx;
                      return (
                        <button key={idx} className={`choice-btn ${isRec ? 'recommended-choice' : ''}`} onClick={() => handleChoice(idx)}>
                          {isRec && <span className="rec-badge">Recommandé</span>}
                          {c.label}
                        </button>
                      );
                    })}
                  </div>
                </section>

                <div className="quick-actions-bar">
                  <button type="button" className="nothing-btn" onClick={handleDoNothing}>Ne rien faire (laisser évoluer)</button>
                  <button type="button" className="emergency-btn" onClick={handleEmergencyStop}>Appeler les secours (15 / 112) — Stopper</button>
                </div>
              </>
            );
          })()}
        </main>
      )}
    </div>
  );
}
