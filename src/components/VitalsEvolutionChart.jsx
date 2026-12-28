import React from 'react';
export default function VitalsEvolutionChart({ vitals }) {
  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Évolution des constantes</h3>
      {vitals.map((pt, i) => (
        <div key={i} style={{ marginBottom: '0.55rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem' }}>
            <span><strong>{pt.label}</strong></span>
            <span>{pt.hr} bpm • SpO₂ {pt.spo2}%</span>
          </div>
          <div className="progress-bar"><div className="progress-fill" style={{ width: `${Math.min(100, pt.hr / 1.8)}%` }} /></div>
        </div>
      ))}
    </div>
  );
}
