import React, { useState } from 'react';
export default function ScenarioCreator({ onCreate }) {
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('Domicile');
  const [level, setLevel] = useState(10);
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreate({
      id: 'custom-' + Date.now(),
      title: title.trim(),
      location: location.trim() || 'Autre',
      description: 'Scénario personnalisé créé depuis EpiSim 1.9.',
      recommendedLevel: Math.max(1, Math.min(99, Number(level) || 1)),
      durationSec: 180 + Number(level),
      baseHr: 120 + Math.round(Number(level) * 0.25),
      baseSpo2: 94,
      isNew: true
    });
    setTitle('');
  };
  return (
    <form className="card" onSubmit={handleSubmit}>
      <h3 style={{ marginTop: 0 }}>Créer un scénario personnalisé</h3>
      <div className="grid">
        <div><label>Titre du scénario</label><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex : Sortie au parc" /></div>
        <div><label>Lieu</label><input value={location} onChange={(e) => setLocation(e.target.value)} /></div>
        <div><label>Niveau recommandé (1–99)</label><input type="number" min="1" max="99" value={level} onChange={(e) => setLevel(e.target.value)} /></div>
      </div>
      <button className="btn btn-primary" type="submit" style={{ marginTop: '0.8rem' }}>Ajouter le scénario</button>
    </form>
  );
}
