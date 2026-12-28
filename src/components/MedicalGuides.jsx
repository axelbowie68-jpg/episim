import React from 'react';
import { medicalGuides } from '../data/medicalGuides.js';
export default function MedicalGuides() {
  return (
    <div>
      {medicalGuides.map((g) => (
        <div key={g.id} className="card">
          <div className="entry-head">
            <h3 style={{ margin: 0 }}>{g.title}</h3>
            <span className={`badge ${g.level === 'Urgence' ? 'danger' : 'ok'}`}>{g.level}</span>
          </div>
          <ol style={{ marginBottom: 0 }}>{g.steps.map((s, idx) => <li key={idx} style={{ marginBottom: '0.35rem' }}>{s}</li>)}</ol>
        </div>
      ))}
    </div>
  );
}
