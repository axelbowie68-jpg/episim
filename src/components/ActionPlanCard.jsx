import React from 'react';
export default function ActionPlanCard({ plan }) {
  if (!plan) return null;
  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Plan d’action personnalisé</h3>
      <p style={{ color: 'var(--muted)' }}>{plan.summary}</p>
      <ol>{plan.steps.map((step, i) => <li key={i} style={{ marginBottom: '0.35rem' }}>{step}</li>)}</ol>
    </div>
  );
}
