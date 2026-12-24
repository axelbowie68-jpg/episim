export function buildActionPlan(child, space = 'family') {
  const ageGroup = child?.ageInfo?.ageGroup || 'toddler';
  const weightText = child?.weightKg ? `${child.weightKg} kg` : 'poids non renseigné';
  const historyNote = child?.knownEpilepsy
    ? 'Épilepsie connue : vérifier la présence d’un protocole / traitement de secours prescrit.'
    : 'Pas d’épilepsie connue : traiter comme une première crise à faire évaluer.';

  const commonSteps = [
    'Chronométrer dès le début (heure + durée) et filmer/noter si possible sans gêner la sécurité.',
    'Dégager l’environnement, protéger la tête, desserrer ce qui serre le cou.',
    'Ne jamais bloquer les mouvements ni mettre d’objet ou de liquide dans la bouche.',
    'À l’arrêt des secousses, mettre en position latérale de sécurité (PLS) et surveiller la respiration.'
  ];

  const byGroup = {
    infant: {
      title: 'Plan d’action — Nourrisson (< 1 an)',
      urgencyNote: 'Appel des secours (15 / 112) systématique recommandé chez le nourrisson.',
      steps: [
        'Vérifier la température (rechercher une fièvre / convulsion fébrile).',
        'Maintenir les voies aériennes dégagées sans couvrir le visage ni secouer le bébé.',
        ...commonSteps,
        historyNote
      ],
      proFocus: `Profil ${weightText} : surveiller SpO2, fontanelle, signes infectieux et seuil de crise prolongée.`
    },
    toddler: {
      title: 'Plan d’action — Jeune enfant (1–5 ans)',
      urgencyNote: 'Appeler le 15 / 112 si première crise, durée > 5 min, détresse respiratoire ou traumatisme.',
      steps: [
        'Sécuriser au sol ou sur surface basse ; surveiller un éventuel pic fébrile.',
        ...commonSteps,
        historyNote
      ],
      proFocus: `Profil ${weightText} : ABC, monitorage continu, préparation de la séquence d’urgence selon protocole.`
    },
    school: {
      title: 'Plan d’action — Enfant (6–11 ans)',
      urgencyNote: 'Vérifier le PAI scolaire si connu ; appeler le 15 / 112 si crise > 5 min ou blessure.',
      steps: [
        'Éloigner bureaux/cartables, rassurer les camarades et protéger l’intimité de l’enfant.',
        ...commonSteps,
        historyNote
      ],
      proFocus: `Profil ${weightText} : vérifier l’observance, les facteurs déclenchants et la récupération post-critique.`
    },
    adolescent: {
      title: 'Plan d’action — Adolescent (12–17 ans)',
      urgencyNote: 'Appeler le 15 / 112 si crise > 5 min, crises répétées sans réveil ou chute traumatique.',
      steps: [
        'Préserver la dignité et la sécurité de l’adolescent, dégager l’espace.',
        ...commonSteps,
        historyNote
      ],
      proFocus: `Profil ${weightText} : rechercher toxiques/sommeil/observance, traumatisme d’épaule ou morsure latérale.`
    }
  };

  const base = byGroup[ageGroup] || byGroup.toddler;
  return {
    ...base,
    spaceNote: space === 'pro' ? base.proFocus : `Repère : ${weightText} (donnée fictive de simulation).`
  };
}
