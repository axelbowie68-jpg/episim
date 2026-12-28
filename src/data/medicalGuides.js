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
        'Vérifier la sécurité de la zone et stimuler doucement le nourrisson.',
        'Libérer les voies aériennes : tête en position neutre, observer la poitrine pendant 10 s max.',
        'Absence de respiration normale : 5 insufflations initiales douces.',
        'Compressions thoraciques : 2 doigts au centre du thorax, rythme 100–120/min.',
        'Alterner 15/2 (ou 30/2) jusqu’à l’arrivée des secours.'
      ],
      disclaimer: 'Repère pédagogique illustratif — ne remplace pas une formation PSC / AFGSU.'
    };
  }
  if (ageGroup === 'adolescent') {
    return {
      title: 'Plan RCP — Adolescent (12–17 ans)',
      alert: 'Appeler immédiatement le 15 / 112 et demander un défibrillateur (DAE).',
      steps: [
        'Sécuriser la zone, vérifier la réactivité.',
        'Libérer les voies aériennes et vérifier la respiration sur 10 s max.',
        'Alerter le 15 / 112 et poser un DAE dès que disponible.',
        'Compressions thoraciques au centre du thorax, rythme 100–120/min (5–6 cm).',
        'Alterner 30 compressions / 2 insufflations si formé ; sinon compressions continues.'
      ],
      disclaimer: 'Repère pédagogique illustratif — ne remplace pas une formation PSC / AFGSU.'
    };
  }
  return {
    title: 'Plan RCP — Enfant (1–11 ans)',
    alert: 'Appeler immédiatement le 15 / 112 et demander un défibrillateur (DAE).',
    steps: [
      'Sécuriser la zone et vérifier la réactivité de l’enfant.',
      'Libérer les voies aériennes et vérifier la respiration pendant 10 s max.',
      '5 insufflations initiales si respiration absente/anormale.',
      'Compressions thoraciques au centre du sternum, rythme 100–120/min.',
      'Alterner 15/2 (ou 30/2) et suivre le DAE.'
    ],
    disclaimer: 'Repère pédagogique illustratif — ne remplace pas une formation PSC / AFGSU.'
  };
}

export function buildPlsPlan(ageGroup) {
  const isInfant = ageGroup === 'infant';
  return {
    title: isInfant ? 'Plan PLS — Nourrisson (< 1 an)' : 'Plan PLS — Enfant / Adolescent',
    note: 'Uniquement si l’enfant est inconscient MAIS respire normalement.',
    steps: isInfant
      ? [
          'Vérifier la respiration régulière.',
          'Installer sur le côté en position stable.',
          'Maintenir la tête en position neutre vers le bas.',
          'Surveiller en continu et appeler le 15 / 112.'
        ]
      : [
          'Retirer lunettes/objets gênants, desserrer le col.',
          'Bras proche à angle droit, main opposée contre l’oreille, jambe opposée pliée.',
          'Pivoter doucement sur le côté en maintenant tête et nuque alignées.',
          'Surveiller la respiration jusqu’au réveil complet ou l’arrivée des secours.'
        ],
    disclaimer: 'Si la respiration s’arrête : basculer sur le dos et suivre le plan RCP.'
  };
}
