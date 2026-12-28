import React from 'react';

export default function ActionPlanCard({ plan }) {
  if (!plan) return null;
  return (
    <section className="plan-card">
      <div className="plan-header">
        <h3>{plan.title}</h3>
        <span className="urgency-tag">{plan.urgencyNote}</span>
      </div>
      <ol className="plan-steps">
        {plan.steps.map((step, i) => (
          <li key={i}>{step}</li>
        ))}
      </ol>
      <h4>Progression par niveau</h4>
      <ul>{(plan.levels || []).map((l) => <li key={l}>{l}</li>)}</ul>
      <p className="plan-footer">{plan.spaceNote}</p>
    </section>
  );
}
