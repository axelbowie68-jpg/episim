import React, { useEffect, useState } from 'react';
import { defaultScenarios } from './data/scenarios.js';
import { createDefaultProfile } from './engine/childProfile.js';
import { buildActionPlan } from './engine/actionPlan.js';
import { simulateVitals } from './engine/v4Engine.js';
import Monitor from './components/Monitor.jsx';
import VitalsEvolutionChart from './components/VitalsEvolutionChart.jsx';
import StatsDashboard from './components/StatsDashboard.jsx';
import ChildBuilder from './components/ChildBuilder.jsx';
import ActionPlanCard from './components/ActionPlanCard.jsx';
import MedicalGuides from './components/MedicalGuides.jsx';
import FeedbackSection from './components/FeedbackSection.jsx';
import ScenarioCreator from './components/ScenarioCreator.jsx';
import SymptomCheck from './components/SymptomCheck.jsx';
import V10Quiz from './components/V10Quiz.jsx';
import CrisisLog from './components/CrisisLog.jsx';
import MiniGames from './components/MiniGames.jsx';

export default function App() {
  const [tab, setTab] = useState('sim');
  const [theme, setTheme] = useState(() => localStorage.getItem('episim_theme') || 'system');
  const [scenarios, setScenarios] = useState(defaultScenarios);
  const [selectedId, setSelectedId] = useState(defaultScenarios[0].id);
  const [level, setLevel] = useState(1);
  const [profile, setProfile] = useState(createDefaultProfile());
  const [quizScore, setQuizScore] = useState(0);
  const [logs, setLogs] = useState(() => {
    try { return JSON.parse(localStorage.getItem('episim_crisis_log') || '[]'); }
    catch { return []; }
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const effective = theme === 'system' ? (mq.matches ? 'dark' : 'light') : theme;
      document.documentElement.setAttribute('data-theme', effective);
    };
    apply();
    localStorage.setItem('episim_theme', theme);
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('episim_crisis_log', JSON.stringify(logs));
  }, [logs]);

  const scenario = scenarios.find((s) => s.id === selectedId) || scenarios[0];
  const vitals = simulateVitals(scenario, level);
  const plan = buildActionPlan(profile, scenario, level);

  return (
    <div>
      <header className="app-header">
        <div>
          <h1>EpiSim 1.9 — Édition Complète</h1>
          <p className="subtitle">Architecture React/Vite • 5 nouveaux scénarios (1–99) • Carnet de crise • Mini-jeux</p>
        </div>
        <select style={{ width: 'auto' }} value={theme} onChange={(e) => setTheme(e.target.value)} aria-label="Thème">
          <option value="system">Thème : Système</option>
          <option value="light">Thème : Clair</option>
          <option value="dark">Thème : Sombre</option>
        </select>
      </header>
      <nav className="nav-tabs">
        {[['sim', 'Simulation'], ['log', 'Carnet de crise'], ['games', 'Mini-jeux & Quiz'], ['guides', 'Guides & Profil'], ['create', 'Créer un scénario']].map(([id, label]) => (
          <button key={id} className={`tab-btn ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>{label}</button>
        ))}
      </nav>
      <main className="container">
        <StatsDashboard scenariosCount={scenarios.length} logsCount={logs.length} quizScore={quizScore} />
        {tab === 'sim' && (
          <div>
            <div className="card">
              <div className="grid">
                <div><label>Scénario</label><select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>{scenarios.map((s) => <option key={s.id} value={s.id}>{s.title} ({s.location})</option>)}</select></div>
                <div><label>Niveau de difficulté : <strong>{level} / 99</strong></label><input type="range" min="1" max="99" value={level} onChange={(e) => setLevel(Number(e.target.value))} /></div>
              </div>
              <p style={{ color: 'var(--muted)', marginBottom: 0 }}>{scenario.description}</p>
            </div>
            <Monitor vitals={vitals} level={level} />
            <div className="grid"><VitalsEvolutionChart vitals={vitals} /><ActionPlanCard plan={plan} /></div>
            <FeedbackSection scenario={scenario} level={level} />
            <SymptomCheck />
          </div>
        )}
        {tab === 'log' && <CrisisLog logs={logs} onAdd={(entry) => setLogs((prev) => [entry, ...prev])} onDelete={(id) => setLogs((prev) => prev.filter((e) => e.id !== id))} />}
        {tab === 'games' && <div><MiniGames onScore={(pts) => setQuizScore((s) => s + pts)} /><V10Quiz onScore={(pts) => setQuizScore((s) => s + pts)} /></div>}
        {tab === 'guides' && <div><ChildBuilder profile={profile} onChange={setProfile} /><MedicalGuides /></div>}
        {tab === 'create' && <ScenarioCreator onCreate={(sc) => { setScenarios((prev) => [sc, ...prev]); setSelectedId(sc.id); setTab('sim'); }} />}
      </main>
    </div>
  );
}
