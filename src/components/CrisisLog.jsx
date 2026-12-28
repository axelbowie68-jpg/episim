import React, { useState } from 'react';
export default function CrisisLog({ logs, onAdd, onDelete }) {
  const [title, setTitle] = useState('');
  const [severity, setSeverity] = useState('Modérée');
  const [duration, setDuration] = useState('2 min');
  const [notes, setNotes] = useState('');
  const handleAdd = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      id: Date.now(),
      date: new Date().toLocaleString('fr-FR'),
      title: title.trim(),
      severity,
      duration: duration.trim() || 'Non précisée',
      notes: notes.trim() || 'Aucune observation complémentaire.'
    });
    setTitle(''); setNotes('');
  };
  return (
    <div>
      <form className="card" onSubmit={handleAdd}>
        <h3 style={{ marginTop: 0 }}>Carnet de crise virtuel</h3>
        <div className="grid">
          <div><label>Titre / contexte</label><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex : Crise en fin de journée" /></div>
          <div><label>Gravité</label><select value={severity} onChange={(e) => setSeverity(e.target.value)}><option value="Faible">Faible</option><option value="Modérée">Modérée</option><option value="Critique">Critique</option></select></div>
          <div><label>Durée approximative</label><input value={duration} onChange={(e) => setDuration(e.target.value)} /></div>
        </div>
        <div style={{ marginTop: '0.75rem' }}><label>Observations, déclencheurs et gestes effectués</label><textarea rows="3" value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
        <button className="btn btn-primary" type="submit" style={{ marginTop: '0.75rem' }}>Enregistrer la crise</button>
      </form>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Historique enregistré ({logs.length})</h3>
        {logs.length === 0 ? <p style={{ color: 'var(--muted)' }}>Aucune crise notée pour le moment.</p> : logs.map((entry) => (
          <div key={entry.id} className="entry-item">
            <div className="entry-head">
              <div><strong>{entry.title}</strong> <span className={`badge ${entry.severity === 'Critique' ? 'danger' : entry.severity === 'Modérée' ? 'warn' : 'ok'}`}>{entry.severity}</span> <span style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>{entry.duration} • {entry.date}</span></div>
              <button className="btn btn-danger" onClick={() => onDelete(entry.id)}>Supprimer</button>
            </div>
            <p style={{ margin: '0.45rem 0 0' }}>{entry.notes}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
