import React from 'react';
export default function Monitor({ vitals, level }) {
  const latest = vitals[vitals.length - 1] || { hr: 0, spo2: 0 };
  const alertLevel = level >= 75 ? 'danger' : level >= 35 ? 'warn' : 'ok';
  return (
    <div className="card">
      <div className="entry-head">
        <h3 style={{ margin: 0 }}>Moniteur de constantes</h3>
        <span className={`badge ${alertLevel}`}>Niveau {level} / 99</span>
      </div>
      <div className="grid" style={{ marginTop: '0.9rem' }}>
        <div className="kpi"><div className="val">{latest.hr} bpm</div><div className="lbl">Fréquence cardiaque</div></div>
        <div className="kpi"><div className="val">{latest.spo2}%</div><div className="lbl">Saturation SpO₂</div></div>
      </div>
    </div>
  );
}
