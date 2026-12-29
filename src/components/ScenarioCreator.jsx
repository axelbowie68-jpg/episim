import React, { useState } from 'react';

export default function ScenarioCreator({ customScenarios, onCreate, onDelete }) {
  const [title, setTitle] = useState('');
  const space = 'family';
  const severity = 'moderate';
  const xp = 120;
  const [prompt, setPrompt] = useState("En contexte {context}, {name} ({ageLabel}) présente une crise inattendue.");
  const [goodChoice, setGoodChoice] = useState("Sécuriser, chronométrer et surveiller");
  const goodFeedback = "Bon réflexe.";
  const [badChoice, setBadChoice] = useState("Maintenir de force (piège)");
  const badFeedback = "Piège : risque de blessure.";

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !prompt.trim()) return;
    onCreate({
      id: `custom-${Date.now()}`,
      isCustom: true,
      category: 'standard',
      space,
      severity,
      levelRequired: 1,
      minXp: 0,
      difficulty: 'Personnalisé',
      xp: Number(xp) || 100,
      title: title.trim(),
      startNodeId: 'step1',
      initialVitals: { fc: 115, fr: 24, spo2: 97, consciousness: 'À évaluer' },
      nodes: {
        step1: {
          prompt: prompt.trim(),
          guideHint: "Suis le choix recommandé.",
          choices: [
            { label: goodChoice.trim(), nextNodeId: 'end_ok', delta: { fc: -4, fr: 0, spo2: 1 }, points: 50, quality: 'good', feedback: goodFeedback.trim() },
            { label: badChoice.trim(), nextNodeId: 'end_warn', delta: { fc: 12, fr: -3, spo2: -4 }, points: 0, quality: 'bad', feedback: badFeedback.trim() }
          ]
        },
        end_ok: { terminal: true, summary: 'Scénario personnalisé réussi.' },
        end_warn: { terminal: true, summary: 'Échec scénario personnalisé.' }
      }
    });
    setTitle('');
  };

  return (
    <section className="builder-card">
      <h2>Menu de création — Nouveau scénario</h2>
      <form onSubmit={handleSubmit} className="creator-form">
        <p className="muted">3 champs à remplir, le reste est automatique.</p>
        <label>Titre<input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required /></label>
        <label>Situation<textarea rows="2" value={prompt} onChange={(e) => setPrompt(e.target.value)} required /></label>
        <label>Bon geste<input type="text" value={goodChoice} onChange={(e) => setGoodChoice(e.target.value)} required /></label>
        <details style={{ marginTop: 10 }}>
          <summary>Modifier le piège (facultatif)</summary>
          <label>Piège<input type="text" value={badChoice} onChange={(e) => setBadChoice(e.target.value)} /></label>
        </details>
        <button type="submit" className="primary-btn" style={{ marginTop: 14 }}>+ Ajouter au catalogue</button>
      </form>
      {customScenarios.length > 0 && (
        <div className="custom-list">
          <h3>Scénarios créés ({customScenarios.length})</h3>
          <ul>
            {customScenarios.map((cs) => (
              <li key={cs.id}>
                <span><strong>{cs.title}</strong> · +{cs.xp} XP</span>
                <button type="button" className="ghost-btn" onClick={() => onDelete(cs.id)}>Supprimer</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
