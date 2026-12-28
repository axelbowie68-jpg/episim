import React from 'react';
export default function ChildBuilder({ profile, onChange }) {
  const update = (field, val) => onChange({ ...profile, [field]: val });
  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Profil de l’enfant suivi</h3>
      <div className="grid">
        <div><label>Prénom</label><input value={profile.name} onChange={(e) => update('name', e.target.value)} /></div>
        <div><label>Âge (ans)</label><input type="number" min="1" max="18" value={profile.age} onChange={(e) => update('age', Number(e.target.value))} /></div>
        <div><label>Poids (kg)</label><input type="number" min="5" max="120" value={profile.weightKg} onChange={(e) => update('weightKg', Number(e.target.value))} /></div>
        <div><label>Contact d’urgence</label><input value={profile.emergencyContact} onChange={(e) => update('emergencyContact', e.target.value)} /></div>
      </div>
    </div>
  );
}
