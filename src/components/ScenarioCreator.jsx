import React, { useState } from 'react';

export default function ScenarioCreator({ customScenarios, onCreate, onDelete }) {
  const [title, setTitle] = useState('');
  const [space, setSpace] = useState('family');
  const [severity, setSeverity] = useState('moderate');
  const [xp, setXp] = useState(120);
  const [prompt, setPrompt] = useState("En contexte {context}, {name} ({ageLabel}) présente une crise inattendue. Que fais-tu ?");
  const [goodChoice, setGoodChoice] = useState("Sécuriser l'environnement, chronométrer et surveiller");
  const [goodFeedback, setGoodFeedback] = useState("Bon réflexe : sécurité et chronométrage prioritaires.");
  const [badChoice, setBadChoice] = useState("Maintenir les membres de force");
  const [badFeedback, setBadFeedback] = useState("À éviter : risque de blessure sans stopper la crise.");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !prompt.trim()) return;

    const newScenario = {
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
          guideHint: "Suis le choix recommandé pour sécuriser et chronométrer l'épisode.",
          choices: [
            {
              label: goodChoice.trim() || 'Action adaptée',
              nextNodeId: 'end_ok',
              delta: { fc: -4, fr: 0, spo2: 1 },
              points: 50,
              quality: 'good',
              feedback: goodFeedback.trim() || 'Réponse adaptée.'
            },
            {
              label: badChoice.trim() || 'Action risquée',
              nextNodeId: 'end_warn',
              delta: { fc: 12, fr: -3, spo2: -4 },
              points: 0,
              quality: 'bad',
              feedback: badFeedback.trim() || 'À corriger.'
            }
          ]
        },
        end_ok: {
          terminal: true,
          summary: 'Scénario personnalisé réussi avec les bons réflexes.'
        },
        end_warn: {
          terminal: true,
          summary: 'Débriefing : revoir le plan d’action adapté à l’âge.'
        }
      }
    };

    onCreate(newScenario);
    setTitle('');
  };

  return (
    <section className="builder-card">
      <h2>Menu de création — Nouveau scénario</h2>
      <p className="muted">
        Utilise <code>{'{name}'}</code>, <code>{'{ageLabel}'}</code>, <code>{'{weightKg}'}</code> et <code>{'{context}'}</code> dans le texte.
      </p>

      <form onSubmit={handleSubmit} className="creator-form">
        <div className="form-grid">
          <label>
            Titre du scénario
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex. Crise fébrile à la maison"
              required
            />
          </label>
          <label>
            Espace
            <select value={space} onChange={(e) => setSpace(e.target.value)}>
              <option value="family">Familles</option>
              <option value="pro">Professionnels</option>
            </select>
          </label>
          <label>
            Gravité
            <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
              <option value="mild">Légère (ex. absence)</option>
              <option value="moderate">Modérée</option>
              <option value="severe">Sévère (urgence 15/112)</option>
            </select>
          </label>
          <label>
            Récompense XP
            <input type="number" min="50" max="500" step="10" value={xp} onChange={(e) => setXp(e.target.value)} />
          </label>
        </div>

        <label style={{ marginTop: 12 }}>
          Situation / Question
          <textarea rows="2" value={prompt} onChange={(e) => setPrompt(e.target.value)} required />
        </label>

        <div className="form-grid">
          <label>
            Choix adapté (bon réflexe)
            <input type="text" value={goodChoice} onChange={(e) => setGoodChoice(e.target.value)} />
          </label>
          <label>
            Retour pédagogique (si bon)
            <input type="text" value={goodFeedback} onChange={(e) => setGoodFeedback(e.target.value)} />
          </label>
          <label>
            Choix à éviter
            <input type="text" value={badChoice} onChange={(e) => setBadChoice(e.target.value)} />
          </label>
          <label>
            Retour pédagogique (si erreur)
            <input type="text" value={badFeedback} onChange={(e) => setBadFeedback(e.target.value)} />
          </label>
        </div>

        <button type="submit" className="primary-btn" style={{ marginTop: 14 }}>
          + Ajouter le scénario au catalogue
        </button>
      </form>

      {customScenarios.length > 0 && (
        <div className="custom-list">
          <h3>Tes scénarios créés ({customScenarios.length})</h3>
          <ul>
            {customScenarios.map((cs) => (
              <li key={cs.id}>
                <span>
                  <strong>{cs.title}</strong> · {cs.space === 'pro' ? 'Pro' : 'Famille'} · +{cs.xp} XP
                </span>
                <button type="button" className="ghost-btn" onClick={() => onDelete(cs.id)}>
                  Supprimer
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
