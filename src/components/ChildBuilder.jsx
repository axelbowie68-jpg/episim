import React from 'react';

import { ageGroupLabel, computeAgeFromBirthDate, estimateWeightKg, sexLabel } from '../engine/childProfile.js';

export default function ChildBuilder({
  child,
  savedChildren,
  activeChildId,
  onSelectChild,
  onChange,
  onSaveNew,
  onDeleteChild,
  introMode = false,
  onConfirmStart = null
}) {
  const ageInfo = child.ageInfo;

  const updateField = (patch) => {
    const next = { ...child, ...patch };
    if (patch.birthDate !== undefined) {
      const nextAge = computeAgeFromBirthDate(patch.birthDate);
      next.ageInfo = nextAge;
      if (nextAge) {
        next.weightKg = estimateWeightKg(nextAge);
      }
    }
    onChange(next);
  };

  return (
    <section className={`builder-card ${introMode ? 'intro-builder' : ''}`}>
      <div className="builder-header">
  <div>
    <h2>
      {introMode
        ? "Bienvenue sur Épi'Sim V8 — Crée ton enfant fictif pour commencer"
        : 'Menu de création — Profil enfant fictif'}
    </h2>
    <p className="muted">
      {introMode
        ? 'Choisis les paramètres de l’enfant fictif (âge, poids, contexte). Ils serviront à adapter les normes médicales, les plans RCP/PLS et les scénarios.'
        : 'Crée et sauvegarde plusieurs enfants fictifs (aucune donnée réelle identifiante).'}
    </p>
  </div>
  {ageInfo && (
    <span className="age-pill">
      {ageInfo.label} · {ageGroupLabel(ageInfo.ageGroup)}
    </span>
  )}
</div>
                   {introMode
              ? "Bienvenue sur Épi'Sim V8 – Crée ton enfant fictif pour commencer"}
          </h2>
  {introMode
    ? "Bienvenue sur Épi'Sim V8 – Crée ton enfant fictif pour commencer"
    : 'Menu de création – Profil enfant fictif'}
</h2>
          <p className="muted">
            {introMode
              ? 'Choisis les paramètres de l’enfant fictif (âge, poids, contexte). Ils serviront à adapter les normes médicales, les plans RCP/PLS et les scénarios.'
              : 'Crée et sauvegarde plusieurs enfants fictifs (aucune donnée réelle identifiante).'}
          </p>
        </div>
        {ageInfo && (
          <span className="age-pill">
            {ageInfo.label} · {ageGroupLabel(ageInfo.ageGroup)}
          </span>
        )}
      </div>

      {savedChildren.length > 0 && !introMode && (
        <div className="saved-profiles">
          {savedChildren.map((sc) => {
            const info = computeAgeFromBirthDate(sc.birthDate);
            return (
              <div
                key={sc.id}
                className={`profile-chip ${sc.id === activeChildId ? 'active' : ''}`}
                onClick={() => onSelectChild(sc.id)}
              >
                <span>
                  <strong>{sc.name || 'Enfant'}</strong> · {info ? info.label : '—'}
                </span>
                {savedChildren.length > 1 && (
                  <button
                    type="button"
                    className="chip-delete"
                    title="Supprimer ce profil"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteChild(sc.id);
                    }}
                  >
                    ×
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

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

      <div className="builder-actions">
        <p className="summary-line">
          Actif : <strong>{child.name || 'Enfant'}</strong> · {sexLabel(child.sex)} ·{' '}
          {ageInfo ? ageInfo.label : 'Date invalide'} · {child.weightKg} kg
        </p>
        {introMode && onConfirmStart ? (
          <button
            type="button"
            className="primary-btn intro-start-btn"
            onClick={onConfirmStart}
          >
            Commencer le simulateur →
          </button>
        ) : (
          <button type="button" className="secondary-btn" onClick={onSaveNew}>
            + Enregistrer comme nouvel enfant
          </button>
        )}
      </div>
    </section>
  );
}
