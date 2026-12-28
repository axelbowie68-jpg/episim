import React from 'react';
import {
  PEDIATRIC_NORMS,
  buildPlsPlan,
  buildRcpPlan,
  getNormsForAgeGroup,
  BACKGROUND_TREATMENTS,
  EMERGENCY_TREATMENTS
} from '../data/medicalGuides.js';

export default function MedicalGuides({ child }) {
  const ageGroup = child?.ageInfo?.ageGroup || 'toddler';
  const activeNorm = getNormsForAgeGroup(ageGroup);
  const rcp = buildRcpPlan(ageGroup);
  const pls = buildPlsPlan(ageGroup);

  return (
    <div className="guides-stack">
      <section className="plan-card">
        <div className="plan-header">
          <h3>Normes médicales pédiatriques — {child.name} ({child.ageInfo?.label || '—'})</h3>
          <span className="age-pill">Tranche active : {activeNorm.label}</span>
        </div>
        <div className="vitals-grid" style={{ marginTop: 14 }}>
          <div className="vital-box vital-fc"><span className="label">FC normale</span><span className="value" style={{ fontSize: '1.15rem' }}>{activeNorm.fc}</span></div>
          <div className="vital-box vital-fr"><span className="label">FR normale</span><span className="value" style={{ fontSize: '1.15rem' }}>{activeNorm.fr}</span></div>
          <div className="vital-box vital-spo2"><span className="label">SpO₂ normale</span><span className="value" style={{ fontSize: '1.15rem' }}>{activeNorm.spo2}</span></div>
          <div className="vital-box vital-cons"><span className="label">Poids actif</span><span className="value" style={{ fontSize: '1.15rem', color: '#e2e8f0' }}>{child.weightKg} kg</span></div>
        </div>
        <p className="muted" style={{ marginBottom: 14 }}>{activeNorm.notes}</p>
        <div className="norms-table-wrap">
          <table className="norms-table">
            <thead>
              <tr><th>Tranche d'âge</th><th>FC (bpm)</th><th>FR (/min)</th><th>SpO₂</th></tr>
            </thead>
            <tbody>
              {PEDIATRIC_NORMS.map((n) => (
                <tr key={n.ageGroup} className={n.ageGroup === ageGroup ? 'active-row' : ''}>
                  <td>{n.label}</td><td>{n.fc}</td><td>{n.fr}</td><td>{n.spo2}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="plan-card treatments-card">
        <div className="plan-header">
          <h3>Traitements de fond (repères pédagogiques)</h3>
          <span className="tag">Simulation — non prescriptif</span>
        </div>
        <p className="muted" style={{ marginTop: 8, marginBottom: 12 }}>
          Liste illustrative des antiépileptiques de fond fréquemment rencontrés. Les doses, indications et associations
          relèvent exclusivement d’un médecin spécialiste. En simulation, ces noms servent uniquement à contextualiser un PAI / protocole.
        </p>
        <ul className="treatment-list">
          {BACKGROUND_TREATMENTS.map((t) => (
            <li key={t.name}>
              <strong>{t.name}</strong>
              <span className="t-use">{t.use}</span>
              <span className="t-notes">{t.notes}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="plan-card treatments-card emergency-treatments">
        <div className="plan-header">
          <h3>Traitements d’urgence / de secours</h3>
          <span className="urgency-tag">Crise prolongée · État de mal</span>
        </div>
        <p className="muted" style={{ marginTop: 8, marginBottom: 12 }}>
          Traitements de secours (domicile, école) et options hospitalières. Toujours suivre le PAI de l’enfant et les consignes
          du 15 / 112. Ne jamais administrer un médicament hors protocole écrit.
        </p>
        <ul className="treatment-list">
          {EMERGENCY_TREATMENTS.map((t) => (
            <li key={t.name}>
              <strong>{t.name}</strong>
              <span className="t-use">{t.use}</span>
              <span className="t-notes">{t.notes}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="plan-card rcp-card">
        <div className="plan-header"><h3>{rcp.title}</h3><span className="urgency-tag">{rcp.alert}</span></div>
        <ol className="plan-steps">{rcp.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
        <p className="plan-footer">{rcp.disclaimer}</p>
      </section>

      <section className="plan-card pls-card">
        <div className="plan-header"><h3>{pls.title}</h3><span className="tag special-tag">Après arrêt des secousses</span></div>
        <p className="muted" style={{ marginTop: 8 }}>{pls.note}</p>
        <ol className="plan-steps">{pls.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
        <p className="plan-footer">{pls.disclaimer}</p>
      </section>
    </div>
  );
}
