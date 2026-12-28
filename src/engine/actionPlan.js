export function buildActionPlan(child, space = 'family') {
  const ageGroup = child?.ageInfo?.ageGroup || 'toddler';
  const weightText = child?.weightKg ? `${child.weightKg} kg` : 'poids non renseigné';
  const historyNote = child?.knownEpilepsy
    ? 'Épilepsie connue : vérifier la présence d’un protocole / traitement de secours prescrit.'
    : 'Pas d’épilepsie connue : traiter comme une première crise à faire évaluer.';

  const commonSteps = [
    'Chronométrer dès le début (alerte à 5 min, échec critique à 10 min si crise persistante).',
    'Dégager l’environnement, protéger la tête, desserrer ce qui serre le cou.',
    'Ne jamais bloquer les mouvements ni mettre d’objet ou de liquide dans la bouche.',
    'À l’arrêt des secousses, mettre en PLS et surveiller la respiration.'
  ];

  const byGroup = {
    infant: {
      title: 'Plan d’action — Nourrisson (< 1 an)',
      urgencyNote: 'Appel des secours (15 / 112) systématique ; alerte renforcée dès 5 min.',
      steps: ['Vérifier la température / fièvre.', ...commonSteps, historyNote],
      proFocus: `Profil ${weightText} : surveiller SpO2, fontanelle, seuil 5 min / 10 min.`
    },
    toddler: {
      title: 'Plan d’action — Jeune enfant (1–5 ans)',
      urgencyNote: 'Appeler le 15 / 112 si première crise, durée > 5 min ou traumatisme.',
      steps: ['Sécuriser sur surface basse ; surveiller un pic fébrile.', ...commonSteps, historyNote],
      proFocus: `Profil ${weightText} : ABC, monitorage continu, protocole d’urgence.`
    },
    school: {
      title: 'Plan d’action — Enfant (6–11 ans)',
      urgencyNote: 'Vérifier le PAI scolaire ; appeler le 15 / 112 dès 5 min.',
      steps: ['Éloigner bureaux/cartables, rassurer les camarades.', ...commonSteps, historyNote],
      proFocus: `Profil ${weightText} : observance, déclencheurs et récupération post-critique.`
    },
    adolescent: {
      title: 'Plan d’action — Adolescent (12–17 ans)',
      urgencyNote: 'Appeler le 15 / 112 dès 5 min, crises répétées ou chute.',
      steps: ['Préserver la dignité et la sécurité, dégager l’espace.', ...commonSteps, historyNote],
      proFocus: `Profil ${weightText} : toxiques/sommeil/observance, traumatisme d’épaule.`
    }
  };

  const base = byGroup[ageGroup] || byGroup.toddler;
  const syn = child?.syndrome === 'other' ? child.customSyndrome || 'Autre syndrome' : child?.syndrome;
  const synSteps = !syn ? [] : [
    `${syn} : suivre le protocole personnalisé du médecin (PAI).`,
    ...(syn === 'Syndrome de Dravet'
      ? ['Dravet : surveiller fièvre et chaleur ; certains antiépileptiques sont déconseillés, se référer au protocole.']
      : [])
  ];

  return {
    ...base,
    title: syn ? `${base.title} · ${syn}` : base.title,
    steps: [...base.steps, ...synSteps],
    levels: [
      'Niveaux 1–2 : repérer, noter l’heure et décrire.',
      'Niveaux 3–4 : protéger, chronométrer, position latérale, alerte à 5 min.',
      'Niveaux 5–8 : adapter au lieu (école, nuit, eau, fièvre).',
      'Niveaux 9–14 : salves, traumatisme, détresse respiratoire, coordination des secours.'
    ],
    spaceNote: space === 'pro' ? base.proFocus : `Repère : ${weightText} (donnée fictive de simulation).`
  };
}
