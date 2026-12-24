import React from 'react';
import { ageGroupLabel, sexLabel } from '../engine/childProfile.js';

export default function ChildBuilder({ child, onChange }) {
  const updateField = (patch) => onChange({ ...child, ...patch });
  const ageInfo = child.ageInfo;

  return (
    <section className="builder-card">
      <div className="builder-header">
        <div>
          <h2>Profil de l’enfant fictif</h2>
          <p className="muted">Aucune donnée réelle identifiante — l’âge est calculé par date de naissance.</p>
        </div>
        {ageInfo && (
          <span className="age-pill">
            {ageInfo.label} · {ageGroupLabel(ageInfo.ageGroup)}
          </span>
        )}
      </div>

      <div className="form-grid">
        <label>
          Prénom fictif
          <input
            type="text"
            value={child.name}
            onChange={(e) => updateField({ name: e.target.value })}
            placeholder="Ex. Lucas"
          />
        </label>

        <label>
          Sexe
          <select value={child.sex} onChange={(e) => updateField({ sex: e.target.value })}>
            <option value="M">Garçon</option>
            <option value="F">Fille</option>
            <option value="U">Non précisé</option>
          </select>
        </label>

        <label>
          Date de naissance
          <input
            type="date"
            value={child.birthDate}
            onChange={(e) => updateField({ birthDate: e.target.value })}
          />
        </label>

        <label>
          Poids (kg)
          <input
            type="number"
            step="0.5"
            min="2"
            max="120"
            value={child.weightKg}
            onChange={(e) => updateField({ weightKg: Number(e.target.value) || 0 })}
          />
        </label>

        <label>
          Contexte
          <input
            type="text"
            value={child.context}
            onChange={(e) => updateField({ context: e.target.value })}
            placeholder="Maison, école, urgences..."
          />
        </label>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={child.knownEpilepsy}
            onChange={(e) => updateField({ knownEpilepsy: e.target.checked })}
          />
          Épilepsie connue (protocole / PAI)
        </label>
      </div>

      <p className="summary-line">
        Fiche active : <strong>{child.name || 'Enfant'}</strong> · {sexLabel(child.sex)} ·{' '}
        {ageInfo ? ageInfo.label : 'Date invalide'} · {child.weightKg} kg
      </p>
    </section>
  );
}
