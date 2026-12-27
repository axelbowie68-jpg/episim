import React from 'react';
import { PEDIATRIC_NORMS, buildPlsPlan, buildRcpPlan, getNormsForAgeGroup } from '../data/medicalGuides.js';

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
          <div className="vital-box vital-fc">
            <span className="label">FC normale</span>
            <span className="value" style={{ fontSize: '1.15rem' }}>{activeNorm.fc}</span>
          </div>
          <div className="vital-box vital-fr">
            <span className="label">FR normale</span>
            <span className="value" style={{ fontSize: '1.15rem' }}>{activeNorm.fr}</span>
          </div>
          <div className="vital-box vital-spo2">
            <span className="label">SpO₂ normale</span>
            <span className="value" style={{ fontSize: '1.15rem' }}>{activeNorm.spo2}</span>
          </div>
          <div className="vital-box vital-cons">
            <span className="label">Poids estimé / actif</span>
            <span className="value" style={{ fontSize: '1.15rem', color: '#e2e8f0' }}>{child.weightKg} kg</span>
          </div>
        </div>
        <p className="muted" style={{ marginBottom: 14 }}>{activeNorm.notes}</p>

        <div className="norms-table-wrap">
          <table className="norms-table">
            <thead>
              <tr>
                <th>Tranche d'âge</th>
                <th>FC (bpm)</th>
                <th>FR (/min)</th>
                <th>SpO₂</th>
              </tr>
            </thead>
            <tbody>
              {PEDIATRIC_NORMS.map((n) => (
                <tr key={n.ageGroup} className={n.ageGroup === ageGroup ? 'active-row' : ''}>
                  <td>{n.label}</td>
                  <td>{n.fc}</td>
                  <td>{n.fr}</td>
                  <td>{n.spo2}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="plan-card rcp-card">
        <div className="plan-header">
          <h3>{rcp.title}</h3>
          <span className="urgency-tag">{rcp.alert}</span>
        </div>
        <ol className="plan-steps">
          {rcp.steps.map((s, idx) => (
            <li key={idx}>{s}</li>
          ))}
        </ol>
        <p className="plan-footer">{rcp.disclaimer}</p>
      </section>

      <section className="plan-card pls-card">
        <div className="plan-header">
          <h3>{pls.title}</h3>
          <span className="tag special-tag">Après arrêt des secousses</span>
        </div>
        <p className="muted" style={{ marginTop: 8 }}>{pls.note}</p>
        <ol className="plan-steps">
          {pls.steps.map((s, idx) => (
            <li key={idx}>{s}</li>
          ))}
        </ol>
        <p className="plan-footer">{pls.disclaimer}</p>
      </section>
    </div>
  );
}
