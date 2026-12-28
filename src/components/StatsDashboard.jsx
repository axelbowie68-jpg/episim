import React from 'react';
export default function StatsDashboard({ scenariosCount, logsCount, quizScore }) {
  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Tableau de bord — EpiSim 1.9</h3>
      <div className="grid">
        <div className="kpi"><div className="val">{scenariosCount}</div><div className="lbl">Scénarios disponibles</div></div>
        <div className="kpi"><div className="val">{logsCount}</div><div className="lbl">Crises dans le carnet</div></div>
        <div className="kpi"><div className="val">{quizScore}</div><div className="lbl">Points mini-jeux & quiz</div></div>
        <div className="kpi"><div className="val">99</div><div className="lbl">Niveau maximal</div></div>
      </div>
    </div>
  );
}
