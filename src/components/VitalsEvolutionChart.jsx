import React from 'react';

function buildPolyline(points, key, minVal, maxVal, width, height, padX, padY) {
  if (!points || points.length === 0) return '';
  if (points.length === 1) {
    const y = padY + (height - 2 * padY) / 2;
    return `${padX},${y}`;
  }
  const maxT = Math.max(1, points[points.length - 1].t);
  return points
    .map((pt) => {
      const x = padX + (pt.t / maxT) * (width - 2 * padX);
      const ratio = Math.max(0, Math.min(1, (pt[key] - minVal) / Math.max(1, maxVal - minVal)));
      const y = height - padY - ratio * (height - 2 * padY);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

function SingleCurve({ title, unit, data, keyName, minVal, maxVal, stroke }) {
  const width = 340;
  const height = 110;
  const padX = 16;
  const padY = 14;
  const poly = buildPolyline(data, keyName, minVal, maxVal, width, height, padX, padY);
  const lastVal = data.length > 0 ? data[data.length - 1][keyName] : '—';

  return (
    <div className="chart-box">
      <div className="chart-head">
        <span>{title}</span>
        <strong>{lastVal} {unit}</strong>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="chart-svg">
        <line x1={padX} y1={height - padY} x2={width - padX} y2={height - padY} stroke="#334155" strokeWidth="1" />
        <polyline fill="none" stroke={stroke} strokeWidth="2.5" points={poly} />
      </svg>
    </div>
  );
}

export default function VitalsEvolutionChart({ timeline = [], history = [] }) {
  const formatTime = (s) => {
    const mins = String(Math.floor(s / 60)).padStart(2, '0');
    const secs = String(s % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  };

  return (
    <section className="plan-card">
      <div className="plan-header">
        <h3>Évolution des constantes & décisions (Temps × Choix)</h3>
        <span className="tag">{timeline.length} relevés</span>
      </div>

      <div className="charts-grid">
        <SingleCurve title="Évolution BPM (FC)" unit="bpm" data={timeline} keyName="fc" minVal={40} maxVal={210} stroke="#34d399" />
        <SingleCurve title="Évolution SpO₂" unit="%" data={timeline} keyName="spo2" minVal={70} maxVal={100} stroke="#38bdf8" />
        <SingleCurve title="Évolution Respiration (FR)" unit="/min" data={timeline} keyName="fr" minVal={8} maxVal={65} stroke="#fbbf24" />
      </div>

      <div className="combined-timeline">
        <h4>Chronologie combinée (Temps + Décisions du joueur)</h4>
        <ul className="timeline-list">
          {timeline.map((pt, idx) => (
            <li key={idx} className={`timeline-row ${pt.quality || 'neutral'}`}>
              <span className="t-badge">T+{pt.t}s ({formatTime(pt.t)})</span>
              <span className="t-decision">{pt.decision || 'Relevé'}</span>
              <span className="t-vitals">FC {pt.fc} · FR {pt.fr} · SpO₂ {pt.spo2}%</span>
            </li>
          ))}
        </ul>
      </div>

      {history.length > 0 && (
        <div className="spent-summary">
          <strong>Temps consommé par étape :</strong>{' '}
          {history.map((h, i) => `Étape ${i + 1}: ${h.spentSec ?? 0}s`).join(' · ')}
        </div>
      )}
    </section>
  );
}
