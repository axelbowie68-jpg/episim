export const PEDIATRIC_NORMS = [
  {
    ageGroup: 'infant',
    label: 'Nourrisson (< 1 an)',
    fc: '110 – 160 bpm',
    fr: '30 – 50 /min',
    spo2: '95 – 100 %',
    notes: 'Respiration abdominale rapide ; surveiller la coloration, le tonus et la température.'
  },
  {
    ageGroup: 'toddler',
    label: 'Jeune enfant (1–5 ans)',
    fc: '95 – 140 bpm',
    fr: '20 – 30 /min',
    spo2: '95 – 100 %',
    notes: 'Fréquence cardiaque plus élevée au repos que chez l’adulte ; peut augmenter avec la fièvre ou les pleurs.'
  },
  {
    ageGroup: 'school',
    label: 'Enfant (6–11 ans)',
    fc: '80 – 120 bpm',
    fr: '16 – 22 /min',
    spo2: '95 – 100 %',
    notes: 'Surveiller le retour à une conscience normale après une crise et l’absence de gêne respiratoire.'
  },
  {
    ageGroup: 'adolescent',
    label: 'Adolescent (12–17 ans)',
    fc: '60 – 100 bpm',
    fr: '12 – 20 /min',
    spo2: '95 – 100 %',
    notes: 'Normes proches de l’adulte au repos ; rester vigilant aux traumatismes et à la phase post-critique.'
  }
];

export function getNormsForAgeGroup(ageGroup) {
  return PEDIATRIC_NORMS.find((n) => n.ageGroup === ageGroup) || PEDIATRIC_NORMS[1];
}

export function buildRcpPlan(ageGroup) {
  if (ageGroup === 'infant') {
    return {
      title: 'Plan RCP — Nourrisson (< 1 an)',
      alert: 'Appeler immédiatement le 15 / 112 (ou faire appeler) dès l’absence de réaction et de respiration normale.',
      steps: [
        'Vérifier la sécurité de la zone et stimuler doucement le nourrisson (taper la plante des pieds / appeler).',
        'Libérer les voies aériennes : tête en position neutre (sans hyperextension), observer la poitrine pendant 10 s max.',
        'S’il ne respire pas normalement : effectuer 5 insufflations initiales douces (bouche-à-bouche-et-nez).',
        'Débuter les compressions thoraciques : 2 doigts au centre du thorax (ou 2 pouces encerclants si 2 secouristes), rythme 100–120/min.',
        'Alterner 15 compressions / 2 insufflations (ou 30/2 si secouriste seul sans formation pédiatrique spécifique) jusqu’à l’arrivée des secours.'
      ],
      disclaimer: 'Repère pédagogique illustratif — ne remplace pas une formation certifiée aux gestes de premiers secours (PSC / AFGSU).'
    };
  }

  if (ageGroup === 'adolescent') {
    return {
      title: 'Plan RCP — Adolescent (12–17 ans)',
      alert: 'Appeler immédiatement le 15 / 112 et demander un défibrillateur (DAE).',
      steps: [
        'Sécuriser la zone, vérifier la réactivité (secouer doucement les épaules, poser une question simple).',
        'Libérer les voies aériennes (bascule prudente de la tête en arrière, menton soulevé) et vérifier la respiration sur 10 s max.',
        'Absence de respiration normale : alerter le 15 / 112 (haut-parleur) et poser un DAE dès qu’il est disponible.',
        'Réaliser les compressions thoraciques au centre du thorax, bras tendus, rythme 100–120/min (profondeur 5–6 cm).',
        'Alterner 30 compressions / 2 insufflations si formé et protégé ; sinon compressions continues sans interruption jusqu’aux secours.'
      ],
      disclaimer: 'Repère pédagogique illustratif — ne remplace pas une formation certifiée aux gestes de premiers secours (PSC / AFGSU).'
    };
  }

  return {
    title: 'Plan RCP — Enfant (1–11 ans)',
    alert: 'Appeler immédiatement le 15 / 112 et demander un défibrillateur (DAE) si disponible.',
    steps: [
      'Sécuriser la zone et vérifier la réactivité de l’enfant.',
      'Libérer les voies aériennes (bascule douce de la tête en arrière, menton soulevé) et vérifier la respiration pendant 10 s max.',
      'S’il ne respire pas normalement : effectuer 5 insufflations initiales adaptées.',
      'Réaliser les compressions thoraciques au centre du sternum (1 main ou 2 selon la taille de l’enfant), rythme 100–120/min.',
      'Alterner 15 compressions / 2 insufflations (ou 30/2 si secouriste seul) et suivre les instructions du DAE dès son arrivée.'
    ],
    disclaimer: 'Repère pédagogique illustratif — ne remplace pas une formation certifiée aux gestes de premiers secours (PSC / AFGSU).'
  };
}

export function buildPlsPlan(ageGroup) {
  const isInfant = ageGroup === 'infant';
  return {
    title: isInfant ? 'Plan PLS — Nourrisson (< 1 an)' : 'Plan PLS — Enfant / Adolescent',
    note: 'À utiliser uniquement si l’enfant est inconscient MAIS respire normalement (par exemple après l’arrêt des secousses d’une crise).',
    steps: isInfant
      ? [
          'Vérifier que la respiration est régulière et présente.',
          'Installer le nourrisson sur le côté (en position stable, dos soutenu par une couverture roulée si besoin).',
          'Garder la tête légèrement inclinée vers le bas en position neutre pour permettre l’écoulement des sécrétions.',
          'Ne pas couvrir le visage, couvrir le corps pour éviter le refroidissement.',
          'Surveiller la respiration en continu et appeler le 15 / 112.'
        ]
      : [
          'Retirer lunettes ou objets gênants, desserrer le col et la ceinture.',
          'Placer le bras le plus proche de vous à angle droit, paume vers le haut.',
          'Amener l’autre main contre l’oreille de l’enfant située de votre côté et plier la jambe opposée.',
          'Faire pivoter doucement l’enfant sur le côté en maintenant sa tête et sa nuque alignées.',
          'Stabiliser la jambe supérieure fléchie, ouvrir délicatement la bouche vers le sol et surveiller la respiration jusqu’au réveil complet ou l’arrivée des secours.'
        ],
    disclaimer: 'En cas de doute sur la respiration ou si elle s’arrête : basculer sur le dos et suivre le plan RCP.'
  };
}
