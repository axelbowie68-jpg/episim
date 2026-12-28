export const LEVEL_THRESHOLDS = [
  { level: 1, minXp: 0, label: 'Niveau 1 — Découverte (Absence)' },
  { level: 2, minXp: 150, label: 'Niveau 2 — Vigilance (Crise focale / fébrile)' },
  { level: 3, minXp: 350, label: 'Niveau 3 — Action (Tonico-clonique)' },
  { level: 4, minXp: 600, label: 'Niveau 4 — Urgence (Tonico-clonique sévère)' }
];

export function computeLevelInfo(xp) {
  let current = LEVEL_THRESHOLDS[0];
  for (const lvl of LEVEL_THRESHOLDS) {
    if (xp >= lvl.minXp) current = lvl;
  }
  const next = LEVEL_THRESHOLDS.find((l) => l.level === current.level + 1) || null;
  return { ...current, next };
}

function buildSpecialScenario({
  id,
  title,
  description,
  severity = 'moderate',
  xp = 140,
  vitals,
  step1Prompt,
  step1Good,
  step1GoodFeedback,
  step1Bad,
  step1BadFeedback,
  step2Prompt,
  step2Good,
  step2GoodFeedback,
  step2Bad,
  step2BadFeedback
}) {
  return {
    id,
    category: 'special',
    space: 'both',
    levelRequired: 1,
    minXp: 0,
    severity,
    difficulty: 'Spécial',
    xp,
    title,
    description,
    startNodeId: 'step1',
    initialVitals: vitals,
    nodes: {
      step1: {
        prompt: step1Prompt,
        guideHint: "Observe la sécurité, chronomètre dès le début et évite les pièges (contention, objet en bouche).",
        choices: [
          {
            label: step1Good,
            nextNodeId: 'step2',
            delta: { fc: -4, fr: 0, spo2: 1 },
            points: 35,
            quality: 'good',
            feedback: step1GoodFeedback
          },
          {
            label: step1Bad,
            nextNodeId: 'end_warn',
            delta: { fc: 12, fr: -2, spo2: -3 },
            points: 0,
            quality: 'bad',
            feedback: step1BadFeedback
          }
        ]
      },
      step2: {
        prompt: step2Prompt || "Pendant ou juste après l'épisode de {name}, quel élément de surveillance vérifies-tu en priorité ?",
        guideHint: "Vérifie la respiration, la coloration et la recherche d'un traumatisme.",
        choices: [
          {
            label: step2Good || "Vérifier la respiration, la coloration et rechercher un éventuel traumatisme",
            nextNodeId: 'step3',
            delta: { fc: -4, fr: 0, spo2: 1 },
            points: 35,
            quality: 'good',
            feedback: step2GoodFeedback || "Exact : le bilan respiratoire et traumatique guide la suite."
          },
          {
            label: step2Bad || "Supposer que tout est terminé dès que les mouvements diminuent (piège)",
            nextNodeId: 'end_warn',
            delta: { fc: 6, fr: -1, spo2: -2 },
            points: 0,
            quality: 'bad',
            feedback: step2BadFeedback || "Piège : la phase post-critique exige une surveillance continue."
          }
        ]
      },
      step3: {
        prompt: "Question contexte / PAI : si {name} ({ageLabel}) a un protocole connu, que vérifies-tu ?",
        guideHint: "Vérifie le PAI / traitement de secours prescrit, les déclencheurs et le seuil 5 min.",
        choices: [
          {
            label: "Vérifier le PAI / protocole prescrit, les déclencheurs et la durée totale",
            nextNodeId: 'step4',
            delta: { fc: -2, fr: 0, spo2: 0 },
            points: 30,
            quality: 'good',
            feedback: "Très bien : le PAI et la durée orientent l'alerte."
          },
          {
            label: "Improviser une dose trouvée en ligne (piège)",
            nextNodeId: 'end_warn',
            delta: { fc: 6, fr: -2, spo2: -3 },
            points: 0,
            quality: 'bad',
            feedback: "Piège majeur : jamais d'improvisation médicamenteuse."
          }
        ]
      },
      step4: {
        prompt: "L'épisode diminue ou se termine pour {name} ({context}). Quelle transmission donner ?",
        guideHint: "Consigne la durée exacte et transmets les informations utiles au médecin.",
        choices: [
          {
            label: "Surveiller la récupération, noter la durée/description et transmettre au médecin",
            nextNodeId: 'end_ok',
            delta: { fc: -6, fr: -1, spo2: 1 },
            consciousness: 'Récupération / alerte',
            points: 40,
            quality: 'good',
            feedback: "Bonne surveillance post-critique et traçabilité."
          },
          {
            label: "Appeler directement les secours (15 / 112)",
            nextNodeId: 'end_ok',
            triggersEmergencyStop: true,
            points: 40,
            quality: 'neutral',
            feedback: "Appel direct enregistré : simulation stoppée."
          }
        ]
      },
      end_ok: {
        terminal: true,
        summary: `Scénario spécial « ${title} » réussi : repérage, sécurité et suivi adaptés.`
      },
      end_warn: {
        terminal: true,
        summary: `Échec / débriefing « ${title} » : piège évitable (contention, oubli de surveillance ou protocole).`
      }
    }
  };
}

export const SPECIAL_SCENARIOS = [
  buildSpecialScenario({
    id: 'spec-tonique',
    title: 'Tonique',
    description: 'Raidissement soutenu, souvent axial, avec chute possible',
    severity: 'moderate',
    xp: 150,
    vitals: { fc: 120, fr: 22, spo2: 96, consciousness: 'Raidissement soutenu' },
    step1Prompt: "En contexte {context}, {name} ({ageLabel}) se fige brutalement : tronc et membres se raidissent.",
    step1Good: "Amortir la chute, protéger la tête, dégager les obstacles et chronométrer",
    step1GoodFeedback: "Exact : priorité à la prévention du traumatisme.",
    step1Bad: "Plier les membres de force pour casser le raidissement (piège)",
    step1BadFeedback: "Piège : risque de blessure musculaire ou articulaire."
  }),
  buildSpecialScenario({
    id: 'spec-clonique',
    title: 'Clonique',
    description: 'Secousses rythmiques répétées',
    severity: 'moderate',
    xp: 150,
    vitals: { fc: 122, fr: 24, spo2: 96, consciousness: 'Secousses rythmiques' },
    step1Prompt: "Sous tes yeux ({context}), {name} ({ageLabel}) présente des secousses rythmiques.",
    step1Good: "Sécuriser l'espace, ne pas bloquer les secousses et chronométrer",
    step1GoodFeedback: "Parfait : accompagnement sans contention.",
    step1Bad: "Immobiliser fermement les membres (piège)",
    step1BadFeedback: "Piège : la contention n'arrête pas la crise et blesse."
  }),
  buildSpecialScenario({
    id: 'spec-myoclonique',
    title: 'Myoclonique',
    description: 'Secousses très brèves, isolées ou en salves',
    severity: 'mild',
    xp: 130,
    vitals: { fc: 102, fr: 20, spo2: 99, consciousness: 'Préservée' },
    step1Prompt: "En contexte {context}, {name} ({ageLabel}) a de brèves secousses en salves.",
    step1Good: "Écarter les objets fragiles/chauds, rassurer et noter la fréquence",
    step1GoodFeedback: "Très bien : prévention des accidents domestiques.",
    step1Bad: "Le forcer à tenir un verre rempli (piège)",
    step1BadFeedback: "Piège : risque de chute d'objet ou brûlure."
  }),
  buildSpecialScenario({
    id: 'spec-atonique',
    title: 'Atonique',
    description: 'Perte brutale du tonus, avec chute possible',
    severity: 'moderate',
    xp: 150,
    vitals: { fc: 112, fr: 22, spo2: 97, consciousness: 'Perte brutale de tonus' },
    step1Prompt: "Lors d'une activité ({context}), {name} ({ageLabel}) s'affaisse soudainement.",
    step1Good: "Protéger immédiatement la tête, vérifier l'absence de traumatisme et chronométrer",
    step1GoodFeedback: "Excellent réflexe face au risque de chute.",
    step1Bad: "Le remettre debout immédiatement sans bilan (piège)",
    step1BadFeedback: "Piège : risque de nouvelle chute ou traumatisme crânien."
  }),
  buildSpecialScenario({
    id: 'spec-myoclonique-atone',
    title: 'Myoclonique-atone',
    description: 'Secousse suivie d’une perte du tonus',
    severity: 'moderate',
    xp: 160,
    vitals: { fc: 116, fr: 22, spo2: 97, consciousness: 'Secousse puis affaissement' },
    step1Prompt: "En contexte {context}, {name} ({ageLabel}) a une secousse puis un relâchement complet.",
    step1Good: "Sécuriser la chute, protéger la tête et noter l'enchaînement des signes",
    step1GoodFeedback: "Parfait : description séquentielle utile au médecin.",
    step1Bad: "Laisser l'enfant en hauteur (piège)",
    step1BadFeedback: "Piège : danger élevé de chute."
  }),
  buildSpecialScenario({
    id: 'spec-tcm',
    title: 'Tonico-clonique-myoclonique',
    description: 'Association successive de ces manifestations',
    severity: 'severe',
    xp: 190,
    vitals: { fc: 132, fr: 26, spo2: 94, consciousness: 'Altérée' },
    step1Prompt: "En contexte {context}, {name} ({ageLabel}) enchaîne raidissement, secousses et myoclonies.",
    step1Good: "Dégager l'espace, protéger la tête, chronométrer et préparer l'alerte si > 5 min",
    step1GoodFeedback: "Bonne gestion de la séquence.",
    step1Bad: "Mettre un objet dans la bouche (piège)",
    step1BadFeedback: "Piège interdit : étouffement et trauma dentaire."
  }),
  buildSpecialScenario({
    id: 'spec-spasmes',
    title: 'Spasmes épileptiques',
    description: 'Contractions brèves en salves',
    severity: 'moderate',
    xp: 170,
    vitals: { fc: 124, fr: 28, spo2: 97, consciousness: 'Salves brèves' },
    step1Prompt: "En contexte {context}, {name} ({ageLabel}) présente des spasmes en salves.",
    step1Good: "Sécuriser sur surface basse, noter l'heure/nombre et filmer si possible",
    step1GoodFeedback: "Très bon réflexe d'observation.",
    step1Bad: "Secouer l'enfant pour stopper la salve (piège)",
    step1BadFeedback: "Piège à proscrire."
  }),
  buildSpecialScenario({
    id: 'spec-absence-typique',
    title: 'Absence typique',
    description: 'Rupture brutale et brève de la conscience',
    severity: 'mild',
    xp: 120,
    vitals: { fc: 96, fr: 20, spo2: 99, consciousness: 'Rupture brève' },
    step1Prompt: "En contexte {context}, {name} ({ageLabel}) fixe le vide quelques secondes puis reprend.",
    step1Good: "Rester calme, tester doucement l'appel et noter la durée",
    step1GoodFeedback: "Parfait.",
    step1Bad: "Crier ou secouer l'enfant (piège)",
    step1BadFeedback: "Piège inutile et anxiogène."
  }),
  buildSpecialScenario({
    id: 'spec-absence-atypique',
    title: 'Absence atypique',
    description: 'Altération plus progressive et prolongée',
    severity: 'moderate',
    xp: 150,
    vitals: { fc: 102, fr: 20, spo2: 98, consciousness: 'Altération progressive' },
    step1Prompt: "En contexte {context}, {name} ({ageLabel}) devient progressivement absent avec baisse de tonus.",
    step1Good: "Assurer l'assise/sécurité, chronométrer et noter le tonus",
    step1GoodFeedback: "Très bien.",
    step1Bad: "Laisser l'enfant près d'un escalier ou de l'eau (piège)",
    step1BadFeedback: "Piège : risque vital."
  }),
  buildSpecialScenario({
    id: 'spec-absence-myoclonique',
    title: 'Absence myoclonique',
    description: 'Absence associée à des secousses rythmiques',
    severity: 'moderate',
    xp: 150,
    vitals: { fc: 106, fr: 21, spo2: 98, consciousness: 'Absence + secousses' },
    step1Prompt: "En contexte {context}, {name} ({ageLabel}) a une absence avec secousses des bras.",
    step1Good: "Accompagner en position sûre, dégager autour des bras et chronométrer",
    step1GoodFeedback: "Adapté.",
    step1Bad: "Retenir les bras de force (piège)",
    step1BadFeedback: "Piège : aucune contention."
  }),
  buildSpecialScenario({
    id: 'spec-myoclonie-palpebrale',
    title: 'Myoclonie palpébrale',
    description: 'Battements rapides des paupières',
    severity: 'mild',
    xp: 130,
    vitals: { fc: 98, fr: 20, spo2: 99, consciousness: 'Battements paupières' },
    step1Prompt: "En contexte {context}, {name} ({ageLabel}) a des battements rapides des paupières.",
    step1Good: "Observer sans brusquer, noter les déclencheurs (lumière, fatigue) et la durée",
    step1GoodFeedback: "Parfait.",
    step1Bad: "Braquer une lampe forte pour tester les yeux (piège)",
    step1BadFeedback: "Piège : peut déclencher/aggraver l'épisode."
  }),
  buildSpecialScenario({
    id: 'spec-non-classee',
    title: 'Crise motrice ou non motrice non classée',
    description: 'Manifestation atypique ou incomplètement observée',
    severity: 'moderate',
    xp: 160,
    vitals: { fc: 110, fr: 22, spo2: 97, consciousness: 'Non classée' },
    step1Prompt: "En contexte {context}, {name} ({ageLabel}) présente un épisode inhabituel difficile à classer.",
    step1Good: "Sécuriser, chronométrer et décrire factuellement chaque signe observé",
    step1GoodFeedback: "Excellent réflexe.",
    step1Bad: "Ignorer l'épisode car atypique (piège)",
    step1BadFeedback: "Piège : toute crise suspecte se sécurise et se trace."
  })
];

export const SCENARIOS = [
  {
    id: 'absence-lvl1',
    category: 'standard',
    space: 'family',
    levelRequired: 1,
    minXp: 0,
    severity: 'mild',
    difficulty: 'Niveau 1 · Débutant',
    xp: 110,
    title: '1. Épisode d’absence brève',
    startNodeId: 'observe',
    initialVitals: { fc: 96, fr: 20, spo2: 99, consciousness: 'Regard fixe (10 s)' },
    nodes: {
      observe: {
        prompt: "En contexte {context}, {name} ({ageLabel}) fixe le vide 10 s puis reprend. Que fais-tu ?",
        guideHint: "Observe calmement, chronomètre et note pour le médecin.",
        choices: [
          {
            label: "Observer calmement, noter la durée et prévenir les parents / médecin",
            nextNodeId: 'follow_up',
            delta: { fc: 0, fr: 0, spo2: 0 },
            consciousness: 'Alerte',
            points: 40,
            quality: 'good',
            feedback: "Bon réflexe."
          },
          {
            label: "Faire boire immédiatement pour « le réveiller » (piège)",
            nextNodeId: 'end_warn',
            delta: { fc: 4, fr: 1, spo2: -2 },
            points: 0,
            quality: 'bad',
            feedback: "Piège : jamais de liquide pendant/juste après une rupture de conscience."
          },
          {
            label: "Appeler directement les secours (15 / 112)",
            nextNodeId: 'end_warn',
            triggersEmergencyStop: true,
            points: 20,
            quality: 'neutral',
            feedback: "Appel direct enregistré : simulation stoppée."
          }
        ]
      },
      follow_up: {
        prompt: "Quelles informations transmettre au médecin ?",
        guideHint: "Durée exacte, contexte et reprise.",
        choices: [
          {
            label: "Durée exacte, contexte (fatigue, lumière, activité) et reprise immédiate",
            nextNodeId: 'end_ok',
            delta: { fc: 0, fr: 0, spo2: 0 },
            points: 40,
            quality: 'good',
            feedback: "Parfait."
          },
          {
            label: "« Il était dans la lune » sans durée (piège)",
            nextNodeId: 'end_warn',
            delta: { fc: 0, fr: 0, spo2: 0 },
            points: 0,
            quality: 'bad',
            feedback: "Piège : la durée et le contexte sont indispensables."
          }
        ]
      },
      end_ok: { terminal: true, summary: "Niveau 1 maîtrisé." },
      end_warn: { terminal: true, summary: "Échec / débriefing : piège sur la prise en charge ou la traçabilité." }
    }
  },
  {
    id: 'absence-pro-lvl1',
    category: 'standard',
    space: 'pro',
    levelRequired: 1,
    minXp: 0,
    severity: 'mild',
    difficulty: 'Niveau 1 · Débutant',
    xp: 130,
    title: '1. Suspension brève de contact (Pro)',
    startNodeId: 'eval',
    initialVitals: { fc: 98, fr: 20, spo2: 99, consciousness: 'Pause comportementale' },
    nodes: {
      eval: {
        prompt: "En service ({context}), {name} ({ageLabel}, {weightKg} kg) marque un arrêt de parole de 12 s.",
        guideHint: "Chronomètre, teste le contact et trace.",
        choices: [
          {
            label: "Chronométrer, tester la réactivité verbale douce et documenter",
            nextNodeId: 'end_ok',
            delta: { fc: 0, fr: 0, spo2: 0 },
            points: 60,
            quality: 'good',
            feedback: "Bonne caractérisation clinique."
          },
          {
            label: "Ne rien tracer au dossier (piège)",
            nextNodeId: 'end_warn',
            delta: { fc: 0, fr: 0, spo2: 0 },
            points: 0,
            quality: 'bad',
            feedback: "Piège : le défaut de traçabilité nuit au suivi."
          }
        ]
      },
      end_ok: { terminal: true, summary: "Évaluation Pro réussie." },
      end_warn: { terminal: true, summary: "Échec Pro : traçabilité manquante." }
    }
  },
  {
    id: 'focale-lvl2',
    category: 'standard',
    space: 'family',
    levelRequired: 2,
    minXp: 150,
    severity: 'moderate',
    difficulty: 'Niveau 2 · Intermédiaire',
    xp: 160,
    title: '2. Crise focale avec confusion',
    startNodeId: 'step1',
    initialVitals: { fc: 108, fr: 22, spo2: 98, consciousness: 'Confus / automatismes' },
    nodes: {
      step1: {
        prompt: "En contexte {context}, {name} ({ageLabel}) mâchonne et tire sur ses vêtements sans répondre.",
        guideHint: "Écarte les obstacles et chronomètre.",
        choices: [
          {
            label: "Écarter les obstacles, rester à côté et chronométrer sans bloquer",
            nextNodeId: 'step2',
            delta: { fc: -4, fr: 0, spo2: 0 },
            points: 50,
            quality: 'good',
            feedback: "Parfait."
          },
          {
            label: "Le secouer ou le retenir pour le faire revenir (piège)",
            nextNodeId: 'end_warn',
            delta: { fc: 14, fr: 2, spo2: -2 },
            points: 0,
            quality: 'bad',
            feedback: "Piège : risque d'agitation ou de blessure."
          }
        ]
      },
      step2: {
        prompt: "Après 3 min, {name} est somnolent et confus.",
        guideHint: "Rassure et surveille la respiration.",
        choices: [
          {
            label: "Rassurer au calme, surveiller la respiration et vérifier le PAI",
            nextNodeId: 'end_ok',
            delta: { fc: -6, fr: -2, spo2: 1 },
            points: 50,
            quality: 'good',
            feedback: "Phase post-critique bien gérée."
          },
          {
            label: "Donner un verre d'eau immédiatement (piège)",
            nextNodeId: 'end_warn',
            delta: { fc: 6, fr: 2, spo2: -2 },
            points: 0,
            quality: 'bad',
            feedback: "Piège : risque de fausse route."
          }
        ]
      },
      end_ok: { terminal: true, summary: "Niveau 2 réussi." },
      end_warn: { terminal: true, summary: "Échec Niveau 2 : piège sur la prise en charge." }
    }
  },
  {
    id: 'tc-famille-lvl3',
    category: 'standard',
    space: 'family',
    levelRequired: 3,
    minXp: 350,
    severity: 'moderate',
    difficulty: 'Niveau 3 · Confirmé',
    xp: 210,
    title: '3. Crise tonico-clonique généralisée',
    startNodeId: 'secure',
    initialVitals: { fc: 122, fr: 24, spo2: 96, consciousness: 'Inconscient' },
    nodes: {
      secure: {
        prompt: "En contexte {context}, {name} ({ageLabel}) chute et convulse.",
        guideHint: "Protège la tête, dégage l'espace et chronomètre.",
        choices: [
          {
            label: "Écarter les objets, protéger la tête et lancer le chronomètre",
            nextNodeId: 'timer_check',
            delta: { fc: 2, fr: -2, spo2: -1 },
            points: 50,
            quality: 'good',
            feedback: "Bon réflexe."
          },
          {
            label: "Mettre un objet dans la bouche (piège)",
            nextNodeId: 'end_warn',
            delta: { fc: 18, fr: -6, spo2: -6 },
            points: 0,
            quality: 'bad',
            feedback: "Piège interdit : étouffement."
          },
          {
            label: "Appeler directement les secours (15 / 112)",
            nextNodeId: 'end_ok',
            triggersEmergencyStop: true,
            points: 60,
            quality: 'good',
            feedback: "Appel direct enregistré."
          }
        ]
      },
      timer_check: {
        prompt: "Les secousses s'arrêtent à 2 min. {name} est somnolent.",
        guideHint: "PLS et surveillance respiratoire.",
        choices: [
          {
            label: "Placer en PLS, surveiller la respiration et vérifier le PAI",
            nextNodeId: 'end_ok',
            delta: { fc: -12, fr: 0, spo2: 2 },
            points: 50,
            quality: 'good',
            feedback: "Parfait."
          },
          {
            label: "Le relever et le faire boire (piège)",
            nextNodeId: 'end_warn',
            delta: { fc: 8, fr: 4, spo2: -3 },
            points: 0,
            quality: 'bad',
            feedback: "Piège : fausse route."
          }
        ]
      },
      end_ok: { terminal: true, summary: "Niveau 3 maîtrisé." },
      end_warn: { terminal: true, summary: "Échec Niveau 3." }
    }
  },
  {
    id: 'tc-severe-lvl4',
    category: 'standard',
    space: 'family',
    levelRequired: 4,
    minXp: 600,
    severity: 'severe',
    difficulty: 'Niveau 4 · Sévère',
    xp: 260,
    title: '4. Crise tonico-clonique sévère (> 5 min)',
    startNodeId: 't0',
    initialVitals: { fc: 138, fr: 28, spo2: 92, consciousness: 'Inconscient (crise active)' },
    nodes: {
      t0: {
        prompt: "URGENCE ({context}) : {name} ({ageLabel}, {weightKg} kg) convulse depuis > 5 min.",
        guideHint: "Appelle immédiatement le 15 / 112.",
        choices: [
          {
            label: "Appeler immédiatement le 15 / 112 (stoppe la simulation)",
            nextNodeId: 'end_ok',
            triggersEmergencyStop: true,
            points: 80,
            quality: 'good',
            feedback: "Alerte immédiate déclenchée."
          },
          {
            label: "Attendre 10 minutes de plus sans appeler (piège)",
            nextNodeId: 'end_warn',
            delta: { fc: 18, fr: -5, spo2: -7 },
            points: -20,
            quality: 'bad',
            feedback: "Piège critique : retard de prise en charge."
          }
        ]
      },
      end_ok: { terminal: true, summary: "Niveau 4 réussi." },
      end_warn: { terminal: true, summary: "Échec Niveau 4." }
    }
  },
  {
    id: 'tc-severe-pro-lvl4',
    category: 'standard',
    space: 'pro',
    levelRequired: 4,
    minXp: 600,
    severity: 'severe',
    difficulty: 'Niveau 4 · Sévère (Pro)',
    xp: 260,
    title: '4. État de mal épileptique (Pro)',
    startNodeId: 't0',
    initialVitals: { fc: 142, fr: 30, spo2: 91, consciousness: 'Perte de contact prolongée' },
    nodes: {
      t0: {
        prompt: "T+5 min ({context}) : {name} ({ageLabel}, {weightKg} kg) reste en crise active (SpO2 91 %).",
        guideHint: "Active l'alerte senior / SAMU et le protocole.",
        choices: [
          {
            label: "Activer l'alerte senior / SAMU et le protocole d'état de mal",
            nextNodeId: 'end_ok',
            delta: { fc: -12, fr: 2, spo2: 5 },
            points: 80,
            quality: 'good',
            feedback: "Séquence adaptée."
          },
          {
            label: "Réévaluer dans 10 minutes sans alerte (piège)",
            nextNodeId: 'end_warn',
            delta: { fc: 16, fr: -5, spo2: -6 },
            points: -20,
            quality: 'bad',
            feedback: "Piège : retard majeur."
          }
        ]
      },
      end_ok: { terminal: true, summary: "Urgence Pro gérée." },
      end_warn: { terminal: true, summary: "Échec Urgence Pro." }
    }
  },
  ...SPECIAL_SCENARIOS
];


const SYMPTOM_CHECKS = {
  'absence-lvl1': {
    options: [
      'Regard fixe, rupture brève de contact sans secousse',
      'Raidissement généralisé avec cyanose',
      'Secousses rythmiques violentes des quatre membres'
    ],
    correctIndex: 0,
    explanation: "L'absence brève se caractérise par un regard fixe et une pause de contact."
  },
  'absence-pro-lvl1': {
    options: [
      'Arrêt de parole bref et suspension de contact',
      'Perte de tonus avec chute brutale',
      'Spasmes en salves du nourrisson'
    ],
    correctIndex: 0,
    explanation: "La suspension brève de contact (absence) se manifeste par un arrêt momentané."
  },
  'focale-lvl2': {
    options: [
      'Automatismes (mâchonnements, gestes sur les vêtements) et confusion',
      'Battements rapides des paupières uniquement',
      'Perte de tonus totale et immédiate'
    ],
    correctIndex: 0,
    explanation: "La crise focale avec confusion associe souvent des automatismes et une absence de réponse."
  },
  'tc-famille-lvl3': {
    options: [
      'Chute, raidissement puis secousses rythmiques généralisées',
      'Regard fixe silencieux de 10 secondes',
      'Battements rapides des paupières isolés'
    ],
    correctIndex: 0,
    explanation: "La crise tonico-clonique généralisée enchaîne phase tonique (raidissement) et clonique (secousses)."
  },
  'tc-severe-lvl4': {
    options: [
      'Convulsions actives prolongées (> 5 min), inconscience et baisse de SpO₂',
      'Simple pause de parole sans trouble de conscience',
      'Petites secousses isolées des doigts'
    ],
    correctIndex: 0,
    explanation: "Une crise tonico-clonique sévère dépassant 5 minutes est une urgence vitale."
  },
  'tc-severe-pro-lvl4': {
    options: [
      'Crise active prolongée (> 5 min), perte de contact et désaturation (SpO₂ basse)',
      'Absence typique brève avec reprise immédiate',
      'Myoclonie palpébrale isolée'
    ],
    correctIndex: 0,
    explanation: "L'état de mal épileptique associe crise persistante > 5 min et risque respiratoire."
  },
  'spec-tonique': {
    options: [
      'Raidissement soutenu du tronc et des membres avec chute possible',
      'Secousses très brèves en salves sans raidissement',
      'Regard fixe bref sans perte de tonus'
    ],
    correctIndex: 0,
    explanation: "La crise tonique se reconnaît à son raidissement musculaire soutenu."
  },
  'spec-clonique': {
    options: [
      'Secousses rythmiques répétées',
      'Perte brutale de tonus (affaissement mou)',
      'Arrêt de parole de quelques secondes'
    ],
    correctIndex: 0,
    explanation: "La crise clonique est marquée par des secousses rythmiques."
  },
  'spec-myoclonique': {
    options: [
      'Secousses très brèves, isolées ou en salves',
      'Raidissement prolongé de tout le corps',
      'Inconscience prolongée > 5 minutes'
    ],
    correctIndex: 0,
    explanation: "Les myoclonies sont des secousses musculaires très brèves."
  },
  'spec-atonique': {
    options: [
      'Perte brutale du tonus avec affaissement ou chute',
      'Raidissement intense des membres',
      'Mâchonnements répétés'
    ],
    correctIndex: 0,
    explanation: "La crise atonique provoque une perte soudaine du tonus musculaire."
  },
  'spec-myoclonique-atone': {
    options: [
      'Brève secousse suivie d’une perte complète du tonus',
      'Regard fixe silencieux de 10 secondes',
      'Battements rapides des paupières'
    ],
    correctIndex: 0,
    explanation: "Elle associe successivement une secousse myoclonique puis un relâchement atone."
  },
  'spec-tcm': {
    options: [
      'Enchaînement de raidissement, secousses et myoclonies',
      'Absence typique isolée',
      'Affaissement mou sans aucune secousse'
    ],
    correctIndex: 0,
    explanation: "La crise tonico-clonique-myoclonique combine ces trois phases."
  },
  'spec-spasmes': {
    options: [
      'Contractions brèves survenant en salves',
      'Arrêt brutal de la parole sans mouvement',
      'Confusion prolongée avec automatismes'
    ],
    correctIndex: 0,
    explanation: "Les spasmes épileptiques se présentent en salves de contractions brèves."
  },
  'spec-absence-typique': {
    options: [
      'Rupture brutale et brève de la conscience (regard fixe)',
      'Secousses violentes généralisées',
      'Perte de tonus avec chute'
    ],
    correctIndex: 0,
    explanation: "L'absence typique débute et se termine brusquement."
  },
  'spec-absence-atypique': {
    options: [
      'Altération plus progressive et prolongée de la conscience avec baisse de tonus',
      'Secousse unique d’une fraction de seconde',
      'Spasmes uniquement au réveil'
    ],
    correctIndex: 0,
    explanation: "L'absence atypique est plus progressive et souvent associée à une baisse de tonus."
  },
  'spec-absence-myoclonique': {
    options: [
      'Absence associée à des secousses rythmiques des bras',
      'Regard fixe sans aucun mouvement',
      'Perte totale de tonus sans secousse'
    ],
    correctIndex: 0,
    explanation: "Elle associe une absence à des secousses myocloniques rythmiques."
  },
  'spec-myoclonie-palpebrale': {
    options: [
      'Battements rapides des paupières',
      'Chute brutale avec raidissement du tronc',
      'Convulsions généralisées > 5 minutes'
    ],
    correctIndex: 0,
    explanation: "La myoclonie palpébrale se caractérise par des battements rapides des paupières."
  },
  'spec-non-classee': {
    options: [
      'Manifestation atypique ou incomplètement observée',
      'Uniquement des battements des paupières',
      'Uniquement une absence typique de 5 secondes'
    ],
    correctIndex: 0,
    explanation: "Une crise non classée présente des signes atypiques ou incomplets à décrire factuellement."
  }
};

export function getSymptomCheckForScenario(scenario) {
  if (!scenario) return null;
  if (scenario.symptomCheck) return scenario.symptomCheck;
  if (SYMPTOM_CHECKS[scenario.id]) return SYMPTOM_CHECKS[scenario.id];
  return {
    options: [
      'Manifestations évoquant une crise (à sécuriser et chronométrer)',
      'Aucun signe particulier, tout est normal',
      'Fièvre isolée sans aucun trouble neurologique'
    ],
    correctIndex: 0,
    explanation: "En simulation personnalisée, la présence de manifestations suspectes impose sécurité et chronométrage."
  };
}
