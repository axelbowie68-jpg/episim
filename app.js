const SCENARIOS = [
  {
    id: 'cyanose-severe',
    title: 'Crise sévère avec cyanose',
    severity: 'Critique',
    summary: 'Coloration bleutée/violacée des lèvres et du visage, raideur prolongée, respiration irrégulière.',
    steps: [
      'Sécuriser l’environnement et chronométrer dès le début.',
      'Ne rien introduire dans la bouche ; desserrer col et vêtements.',
      'Appeler le 15 / 112 immédiatement (cyanose marquée ou crise > 5 min).',
      'Surveiller la respiration et placer en PLS dès la fin des mouvements si respiration présente.',
      'Préparer une prise en charge RCP si absence de respiration efficace.'
    ]
  }
];

function initTabs() {
  const buttons = document.querySelectorAll('.tab-btn');
  const panels = document.querySelectorAll('.panel');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      buttons.forEach((b) => b.classList.toggle('active', b === btn));
      panels.forEach((p) => p.classList.toggle('active', p.id === target));
    });
  });
}

function renderScenarios() {
  const container = document.getElementById('scenarios-list');
  if (!container) return;
  container.innerHTML = SCENARIOS.map((s) => `
    <article class="card">
      <h3>${s.title}</h3>
      <p><strong>Niveau :</strong> ${s.severity}</p>
      <p>${s.summary}</p>
      <ol>${s.steps.map((step) => `<li>${step}</li>`).join('')}</ol>
    </article>
  `).join('');
}

function initBetaForm() {
  const form = document.getElementById('beta-feedback-form');
  const status = document.getElementById('beta-status');
  if (!form || !status) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const stored = JSON.parse(localStorage.getItem('episim_beta_feedback') || '[]');
    stored.push({ ...data, date: new Date().toISOString() });
    localStorage.setItem('episim_beta_feedback', JSON.stringify(stored));
    status.textContent = 'Retour enregistré localement pour la 1.5 Blue Bêta.';
    form.reset();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  renderScenarios();
  initBetaForm();
});
