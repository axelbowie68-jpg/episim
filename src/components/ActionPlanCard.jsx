import React from 'react';

export default function ActionPlanCard({ plan }) {
  if (!plan) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <section className="plan-card" id="plan-action-print-zone">
      <div className="plan-header">
        <div>
          <h3>{plan.title}</h3>
          <span className="urgency-tag">{plan.urgencyNote}</span>
        </div>
        <button
          type="button"
          className="primary-btn btn-blue-beta no-print"
          onClick={handlePrint}
        >
          Imprimer / Enregistrer en PDF
        </button>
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
