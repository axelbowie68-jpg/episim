// Traduction de l'interface : texte français exact -> anglais
const EN = {
  'Avis': 'Feedback', 'Carnet de crise': 'Seizure log', 'Créer': 'Create', 'Enfants': 'Children', 'Espace Familles': 'Families', 'Espace Professionnels': 'Professionals',
  'Lancer': 'Start', 'Mini-jeux': 'Mini-games', 'Mode guidé': 'Guided mode', 'Modifier': 'Edit', 'Ne rien faire (laisser évoluer)': 'Do nothing (let it evolve)',
  'Normes, RCP & PLS': 'Norms, CPR & recovery position', 'Plan d’action': 'Action plan', 'Quiz & Pièges': 'Quiz & traps', 'Rejouer ce scénario': 'Replay this scenario',
  'Rejouer en mode guidé': 'Replay in guided mode', 'Scénario suivant →': 'Next scenario →', 'Spéciaux (12)': 'Special (12)', 'Statistiques': 'Statistics',
  'Traitements': 'Treatments', '← Retour au menu': '← Back to menu', 'Pause': 'Pause', 'Reprendre': 'Resume', 'Simulations': 'Simulations',
  'Prénom fictif': 'Fictional first name', 'Sexe': 'Sex', 'Garçon': 'Boy', 'Fille': 'Girl', 'Non précisé': 'Not specified', 'Date de naissance': 'Date of birth',
  'Poids (kg)': 'Weight (kg)', 'Contexte': 'Context', 'Syndrome': 'Syndrome', 'Aucun précisé': 'None specified', 'Autre syndrome': 'Other syndrome',
  'Épilepsie connue (protocole / PAI)': 'Known epilepsy (care plan)', 'Commencer le simulateur →': 'Start the simulator →', '+ Enregistrer comme nouvel enfant': '+ Save as new child',
  'Température': 'Temperature', 'Conscience': 'Consciousness', 'Respiration (FR)': 'Breathing rate', 'Recommandé': 'Recommended'
};
const originals = new WeakMap();

export function translateUI(lang) {
  const apply = (node) => {
    if (node.nodeType !== 3) return node.childNodes.forEach(apply);
    const key = node.nodeValue.trim();
    if (lang === 'en' && EN[key] && EN[key] !== key) {
      originals.set(node, { fr: node.nodeValue, en: node.nodeValue.replace(key, EN[key]) });
      node.nodeValue = originals.get(node).en;
    } else if (lang === 'fr' && originals.get(node)?.en === node.nodeValue) {
      node.nodeValue = originals.get(node).fr;
    }
  };
  apply(document.body);
  const observer = new MutationObserver(() => lang === 'en' && apply(document.body));
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  return () => observer.disconnect();
}
