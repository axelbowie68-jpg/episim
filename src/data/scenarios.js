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
  xp = 130,
  vitals,
  step1Prompt,
  step1Good,
  step1GoodFeedback,
  step1Bad,
  step1BadFeedback,
  guideHint1,
  guideHint2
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
        guideHint: guideHint1 || "Observe la sécurité de l'enfant, chronomètre dès le début et note précisément les manifestations.",
        choices: [
          {
            label: step1Good,
            nextNodeId: 'step2',
            delta: { fc: -4, fr: 0, spo2: 1 },
            points: 50,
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
        prompt: "L'épisode diminue ou se termine pour {name}. Quelle suite donner ?",
        guideHint: guideHint2 || "Vérifie la respiration, rassure l'enfant et consigne la durée et le type de manifestation pour le médecin.",
        choices: [
          {
            label: "Surveiller la récupération, noter la durée/description et transmettre au médecin",
            nextNodeId: 'end_ok',
            delta: { fc: -6, fr: -1, spo2: 1 },
            consciousness: 'Récupération / alerte',
            points: 50,
            quality: 'good',
            feedback: "Bonne surveillance post-critique et traçabilité utile pour le suivi."
          },
          {
            label: "Appeler directement les secours (15 / 112)",
            nextNodeId: 'end_ok',
            triggersEmergencyStop: true,
            points: 40,
            quality: 'neutral',
            feedback: "Appel direct enregistré : la simulation est stoppée pour laisser les secours évaluer la situation."
          }
        ]
      },
      end_ok: {
        terminal: true,
        summary: `Scénario spécial « ${title} » maîtrisé : repérage clinique, sécurité et suivi adaptés.`
      },
      end_warn: {
        terminal: true,
        summary: `Débriefing « ${title} » : sécuriser l'enfant, chronométrer et éviter toute contrainte physique.`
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
    xp: 140,
    vitals: { fc: 120, fr: 22, spo2: 96, consciousness: 'Raidissement soutenu' },
    step1Prompt: "{name} ({ageLabel}) présente un raidissement soutenu du tronc et des membres avec risque de chute.",
    step1Good: "Amortir la chute, protéger la tête, dégager les obstacles et chronométrer",
    step1GoodFeedback: "Exact : la priorité est d'éviter le traumatisme lié au raidissement/chute.",
    step1Bad: "Tenter de plier les membres de force pour casser le raidissement",
    step1BadFeedback: "À ne pas faire : risque de blessure musculaire ou articulaire."
  }),
  buildSpecialScenario({
    id: 'spec-clonique',
    title: 'Clonique',
    description: 'Secousses rythmiques répétées',
    severity: 'moderate',
    xp: 140,
    vitals: { fc: 122, fr: 24, spo2: 96, consciousness: 'Secousses rythmiques' },
    step1Prompt: "{name} ({ageLabel}) présente des secousses rythmiques répétées et régulières.",
    step1Good: "Sécuriser l'espace, ne pas bloquer les secousses et chronométrer",
    step1GoodFeedback: "Parfait : on accompagne en sécurité en notant la durée exacte.",
    step1Bad: "Immobiliser fermement les bras et les jambes",
    step1BadFeedback: "À éviter : la contention n'arrête pas les secousses et expose à des blessures."
  }),
  buildSpecialScenario({
    id: 'spec-myoclonique',
    title: 'Myoclonique',
    description: 'Secousses très brèves, isolées ou en salves, conscience généralement préservée',
    severity: 'mild',
    xp: 120,
    vitals: { fc: 102, fr: 20, spo2: 99, consciousness: 'Préservée' },
    step1Prompt: "{name} ({ageLabel}) a des secousses très brèves des épaules/bras en salves, tout en restant conscient.",
    step1Good: "Écarter les objets fragiles/chauds à proximité, rassurer et noter la fréquence",
    step1GoodFeedback: "Très bien : prévenir les petits accidents (chute d'objet) et documenter les salves.",
    step1Bad: "Le gronder ou le forcer à tenir un verre rempli",
    step1BadFeedback: "À éviter : risque de renversement ou de blessure involontaire."
  }),
  buildSpecialScenario({
    id: 'spec-atonique',
    title: 'Atonique',
    description: 'Perte brutale du tonus, avec chute possible',
    severity: 'moderate',
    xp: 140,
    vitals: { fc: 112, fr: 22, spo2: 97, consciousness: 'Perte brutale de tonus' },
    step1Prompt: "{name} ({ageLabel}) perd brutalement son tonus et s'affaisse vers l'avant.",
    step1Good: "Protéger immédiatement la tête, vérifier l'absence de traumatisme et chronométrer",
    step1GoodFeedback: "Excellent réflexe : le risque principal d'une crise atonique est la chute traumatique.",
    step1Bad: "Le remettre immédiatement debout sans vérifier s'il s'est blessé",
    step1BadFeedback: "Risque de nouvelle chute ou d'aggravation d'une blessure crânienne."
  }),
  buildSpecialScenario({
    id: 'spec-myoclonique-atone',
    title: 'Myoclonique-atone',
    description: 'Secousse suivie d’une perte du tonus',
    severity: 'moderate',
    xp: 150,
    vitals: { fc: 116, fr: 22, spo2: 97, consciousness: 'Secousse puis affaissement' },
    step1Prompt: "{name} ({ageLabel}) présente une secousse brève suivie aussitôt d'une perte du tonus.",
    step1Good: "Sécuriser la chute, protéger la tête et noter l'enchaînement des signes",
    step1GoodFeedback: "Parfait : décrire la séquence secousse → perte de tonus aide beaucoup le médecin.",
    step1Bad: "Laisser l'enfant debout sur un support en hauteur",
    step1BadFeedback: "Danger important de chute traumatique."
  }),
  buildSpecialScenario({
    id: 'spec-tcm',
    title: 'Tonico-clonique-myoclonique',
    description: 'Association successive de ces manifestations',
    severity: 'severe',
    xp: 180,
    vitals: { fc: 132, fr: 26, spo2: 94, consciousness: 'Altérée' },
    step1Prompt: "{name} ({ageLabel}) enchaîne raidissement, secousses rythmiques et brèves myoclonies.",
    step1Good: "Dégager l'espace, protéger la tête, lancer le chronomètre et préparer l'alerte si > 5 min",
    step1GoodFeedback: "Bonne gestion : sécurité, chronométrage et vigilance respiratoire.",
    step1Bad: "Mettre un objet dans la bouche",
    step1BadFeedback: "Interdit : risque d'étouffement et de traumatisme dentaire."
  }),
  buildSpecialScenario({
    id: 'spec-spasmes',
    title: 'Spasmes épileptiques',
    description: 'Contractions brèves en flexion, extension ou mixte, souvent en salves',
    severity: 'moderate',
    xp: 160,
    vitals: { fc: 124, fr: 28, spo2: 97, consciousness: 'Salves brèves' },
    step1Prompt: "{name} ({ageLabel}) présente plusieurs contractions brèves en flexion, regroupées en salves.",
    step1Good: "Sécuriser sur une surface basse, noter l'heure/nombre de spasmes et filmer si possible pour le médecin",
    step1GoodFeedback: "Très bon réflexe : la description précise et/ou vidéo est précieuse pour le diagnostic.",
    step1Bad: "Secouer l'enfant pour interrompre la salve",
    step1BadFeedback: "À proscrire absolument."
  }),
  buildSpecialScenario({
    id: 'spec-absence-typique',
    title: 'Absence typique',
    description: 'Rupture brutale et brève de la conscience, regard fixe, début et fin nets',
    severity: 'mild',
    xp: 110,
    vitals: { fc: 96, fr: 20, spo2: 99, consciousness: 'Rupture brève (début/fin nets)' },
    step1Prompt: "{name} ({ageLabel}) s'interrompt brutalement, fixe le vide quelques secondes puis reprend exactement son geste.",
    step1Good: "Rester calme, tester doucement l'appel de son prénom et noter la durée",
    step1GoodFeedback: "Parfait : début et fin nets caractéristiques d'une absence typique.",
    step1Bad: "Crier ou secouer l'enfant pour qu'il réponde",
    step1BadFeedback: "Inutile et source de stress."
  }),
  buildSpecialScenario({
    id: 'spec-absence-atypique',
    title: 'Absence atypique',
    description: 'Altération de la conscience plus progressive et plus prolongée, souvent avec modifications du tonus',
    severity: 'moderate',
    xp: 140,
    vitals: { fc: 102, fr: 20, spo2: 98, consciousness: 'Altération progressive' },
    step1Prompt: "{name} ({ageLabel}) présente un début progressif d'altération de conscience avec affaissement léger du tonus.",
    step1Good: "Assurer l'assise/sécurité, chronométrer et noter la modification du tonus",
    step1GoodFeedback: "Très bien : la sécurité posturale et la durée sont clés.",
    step1Bad: "Laisser l'enfant seul dans un escalier ou près de l'eau",
    step1BadFeedback: "Risque élevé de chute ou de noyade."
  }),
  buildSpecialScenario({
    id: 'spec-absence-myoclonique',
    title: 'Absence myoclonique',
    description: 'Absence associée à des secousses rythmiques',
    severity: 'moderate',
    xp: 140,
    vitals: { fc: 106, fr: 21, spo2: 98, consciousness: 'Absence + secousses rythmiques' },
    step1Prompt: "{name} ({ageLabel}) fixe le vide sans répondre tout en présentant des secousses rythmiques des bras.",
    step1Good: "Accompagner en position sûre, dégager autour des bras et chronométrer",
    step1GoodFeedback: "Adapté : l'association rupture de contact + secousses est bien prise en charge.",
    step1Bad: "Retenir les bras de force pendant l'épisode",
    step1BadFeedback: "À éviter : aucune contention."
  }),
  buildSpecialScenario({
    id: 'spec-myoclonie-palpebrale',
    title: 'Myoclonie palpébrale',
    description: 'Battements rapides des paupières, parfois avec révulsion oculaire',
    severity: 'mild',
    xp: 120,
    vitals: { fc: 98, fr: 20, spo2: 99, consciousness: 'Battements rapides des paupières' },
    step1Prompt: "{name} ({ageLabel}) présente des battements rapides des paupières avec légère révulsion des yeux.",
    step1Good: "Observer sans brusquer, noter les facteurs déclenchants (lumière, fatigue) et la durée",
    step1GoodFeedback: "Parfait : noter le contexte lumineux ou de fatigue est très informatif.",
    step1Bad: "Exposer l'enfant à une lumière forte pour « tester ses yeux »",
    step1BadFeedback: "À éviter : la stimulation lumineuse peut aggraver l'épisode."
  }),
  buildSpecialScenario({
    id: 'spec-non-classee',
    title: 'Crise motrice ou non motrice non classée',
    description: 'Manifestation atypique ou incomplètement observée ne rentrant pas dans une catégorie précise',
    severity: 'moderate',
    xp: 150,
    vitals: { fc: 110, fr: 22, spo2: 97, consciousness: 'Manifestation non classée' },
    step1Prompt: "{name} ({ageLabel}) présente un épisode inhabituel difficile à classer (début non vu ou signes mixtes).",
    step1Good: "Sécuriser, chronométrer et décrire factuellement chaque signe observé sans interpréter",
    step1GoodFeedback: "Excellent réflexe : une description objective vaut mieux qu'une étiquette incertaine.",
    step1Bad: "Ignorer l'épisode parce qu'il ne ressemble pas à une crise classique",
    step1BadFeedback: "À éviter : toute manifestation suspecte doit être sécurisée et tracée."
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
    xp: 100,
    title: '1. Épisode d’absence brève',
    startNodeId: 'observe',
    initialVitals: { fc: 96, fr: 20, spo2: 99, consciousness: 'Regard fixe (10 s)' },
    nodes: {
      observe: {
        prompt: "{name} ({ageLabel}) s’arrête de parler, fixe le vide pendant 10 secondes puis reprend son activité. Que fais-tu ?",
        guideHint: "L'épisode est bref : observe calmement, chronomètre et note pour le médecin.",
        choices: [
          {
            label: "Observer calmement, noter la durée et prévenir les parents / médecin",
            nextNodeId: 'end_ok',
            delta: { fc: 0, fr: 0, spo2: 0 },
            consciousness: 'Alerte',
            points: 50,
            quality: 'good',
            feedback: "Bon réflexe : l'absence est brève, il faut documenter l'épisode."
          },
          {
            label: "Ne rien faire (laisser passer sans noter)",
            nextNodeId: 'end_warn',
            delta: { fc: 0, fr: 0, spo2: 0 },
            consciousness: 'Alerte',
            points: 10,
            quality: 'neutral',
            feedback: "Ne pas brusquer l'enfant est bien, mais pense à chronométrer et signaler l'épisode."
          },
          {
            label: "Appeler directement les secours (15 / 112)",
            nextNodeId: 'end_warn',
            triggersEmergencyStop: true,
            points: 20,
            quality: 'neutral',
            feedback: "Appel direct enregistré : la simulation est stoppée. Pour une absence isolée et brève, un avis médical suffit en général."
          }
        ]
      },
      end_ok: {
        terminal: true,
        summary: "Niveau 1 maîtrisé : repérage calme d'une absence et transmission des informations utiles."
      },
      end_warn: {
        terminal: true,
        summary: "Débriefing : rester calme, observer et noter la durée pour en parler au médecin."
      }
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
    xp: 120,
    title: '1. Suspension brève de contact (Pro)',
    startNodeId: 'eval',
    initialVitals: { fc: 98, fr: 20, spo2: 99, consciousness: 'Pause comportementale' },
    nodes: {
      eval: {
        prompt: "{name} ({ageLabel}, {weightKg} kg) présente un arrêt brusque de la parole de 12 s sans chute. Conduite adaptée ?",
        guideHint: "Chronomètre, teste doucement le contact verbal et trace l'épisode.",
        choices: [
          {
            label: "Chronométrer, tester la réactivité verbale douce et documenter l'épisode",
            nextNodeId: 'end_ok',
            delta: { fc: 0, fr: 0, spo2: 0 },
            consciousness: 'Alerte',
            points: 50,
            quality: 'good',
            feedback: "Bonne caractérisation clinique d'une absence."
          },
          {
            label: "Ne rien faire et ne rien tracer au dossier",
            nextNodeId: 'end_warn',
            delta: { fc: 0, fr: 0, spo2: 0 },
            points: 0,
            quality: 'bad',
            feedback: "Le défaut de traçabilité retarde l'orientation diagnostique."
          }
        ]
      },
      end_ok: { terminal: true, summary: "Évaluation initiale adaptée." },
      end_warn: { terminal: true, summary: "Débriefing : toujours documenter la durée et le contexte." }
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
    xp: 150,
    title: '2. Crise focale avec confusion',
    startNodeId: 'step1',
    initialVitals: { fc: 108, fr: 22, spo2: 98, consciousness: 'Confus / automatismes' },
    nodes: {
      step1: {
        prompt: "{name} ({ageLabel}) mâchonne et tire sur ses vêtements sans répondre clairement. Que fais-tu ?",
        guideHint: "Écarte les obstacles et chronomètre sans bloquer l'enfant.",
        choices: [
          {
            label: "Écarter les obstacles, rester à côté et chronométrer sans le bloquer",
            nextNodeId: 'step2',
            delta: { fc: -4, fr: 0, spo2: 0 },
            points: 50,
            quality: 'good',
            feedback: "Parfait : on accompagne en sécurité sans contraindre."
          },
          {
            label: "Le secouer ou le retenir pour qu'il revienne à lui",
            nextNodeId: 'end_warn',
            delta: { fc: 14, fr: 2, spo2: -2 },
            points: 0,
            quality: 'bad',
            feedback: "À éviter : peut provoquer de l'agitation ou une blessure."
          }
        ]
      },
      step2: {
        prompt: "Au bout de 3 minutes, {name} revient doucement à lui mais reste fatigué.",
        guideHint: "Rassure-le au calme et vérifie sa respiration.",
        choices: [
          {
            label: "Le rassurer au calme, surveiller la respiration et noter l'heure de fin",
            nextNodeId: 'end_ok',
            delta: { fc: -6, fr: -2, spo2: 1 },
            consciousness: 'Fatigué mais alerte',
            points: 50,
            quality: 'good',
            feedback: "Très bien : phase post-critique gérée avec calme."
          }
        ]
      },
      end_ok: { terminal: true, summary: "Niveau 2 réussi : crise focale accompagnée en sécurité." },
      end_warn: { terminal: true, summary: "Débriefing : éviter toute contention pendant une confusion critique." }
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
    xp: 200,
    title: '3. Crise tonico-clonique généralisée',
    startNodeId: 'secure',
    initialVitals: { fc: 122, fr: 24, spo2: 96, consciousness: 'Inconscient' },
    nodes: {
      secure: {
        prompt: "{name} ({ageLabel}) tombe au sol avec des secousses généralisées et ne répond pas. Que fais-tu en premier ?",
        guideHint: "Protège la tête, dégage l'espace et lance le chronomètre.",
        choices: [
          {
            label: "Écarter les objets, protéger la tête et lancer le chronomètre",
            nextNodeId: 'timer_check',
            delta: { fc: 2, fr: -2, spo2: -1 },
            points: 50,
            quality: 'good',
            feedback: "Excellent réflexe : sécurité et chronométrage prioritaires."
          },
          {
            label: "Mettre un objet dans la bouche",
            nextNodeId: 'end_warn',
            delta: { fc: 18, fr: -6, spo2: -6 },
            points: 0,
            quality: 'bad',
            feedback: "À ne jamais faire : risque d'étouffement."
          },
          {
            label: "Appeler directement les secours (15 / 112)",
            nextNodeId: 'end_ok',
            triggersEmergencyStop: true,
            points: 60,
            quality: 'good',
            feedback: "Appel direct enregistré : la simulation est stoppée. Les secours prennent le relais."
          }
        ]
      },
      timer_check: {
        prompt: "Les secousses s'arrêtent après 2 minutes. {name} respire et reste somnolent.",
        guideHint: "Mets l'enfant en PLS pour protéger ses voies aériennes.",
        choices: [
          {
            label: "Placer en position latérale de sécurité (PLS) et surveiller",
            nextNodeId: 'end_ok',
            delta: { fc: -12, fr: 0, spo2: 2 },
            consciousness: 'Somnolent (post-critique)',
            points: 50,
            quality: 'good',
            feedback: "Parfait : la PLS protège les voies aériennes."
          },
          {
            label: "Donner à boire immédiatement",
            nextNodeId: 'end_warn',
            delta: { fc: 8, fr: 4, spo2: -3 },
            points: 0,
            quality: 'bad',
            feedback: "Risque de fausse route avant réveil complet."
          }
        ]
      },
      end_ok: { terminal: true, summary: "Niveau 3 maîtrisé : prise en charge adaptée d'une crise tonico-clonique." },
      end_warn: { terminal: true, summary: "Débriefing : revoir la sécurisation et la PLS." }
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
    xp: 250,
    title: '4. Crise tonico-clonique sévère (> 5 min)',
    startNodeId: 't0',
    initialVitals: { fc: 138, fr: 28, spo2: 92, consciousness: 'Inconscient (crise active)' },
    nodes: {
      t0: {
        prompt: "URGENCE : {name} ({ageLabel}, {weightKg} kg) convulse depuis plus de 5 minutes et sa respiration devient difficile.",
        guideHint: "Au-delà de 5 minutes, appelle immédiatement le 15 / 112.",
        choices: [
          {
            label: "Appeler immédiatement le 15 / 112 (stoppe la simulation)",
            nextNodeId: 'end_ok',
            triggersEmergencyStop: true,
            points: 80,
            quality: 'good',
            feedback: "Excellent réflexe : au-delà de 5 minutes ou si détresse respiratoire, l'appel immédiat au 15 / 112 est vital. La simulation est stoppée."
          },
          {
            label: "Ne rien faire et attendre que la crise s'arrête seule",
            nextNodeId: 'aggravation',
            delta: { fc: 18, fr: -5, spo2: -7 },
            consciousness: 'Cyanose / hypoxie',
            points: -20,
            quality: 'bad',
            feedback: "Situation critique : sans alerte, le risque d'état de mal épileptique grave augmente."
          }
        ]
      },
      aggravation: {
        prompt: "SpO2 en chute libre et secousses ininterrompues. Que fais-tu maintenant ?",
        guideHint: "Il faut alerter le 15 / 112 immédiatement.",
        choices: [
          {
            label: "Appeler immédiatement les secours (15 / 112)",
            nextNodeId: 'end_warn',
            triggersEmergencyStop: true,
            points: 40,
            quality: 'good',
            feedback: "Alerte déclenchée tardivement : les secours prennent le relais et la simulation s'arrête."
          }
        ]
      },
      end_ok: { terminal: true, summary: "Niveau 4 réussi : alerte rapide face à une crise tonico-clonique sévère." },
      end_warn: { terminal: true, summary: "Débriefing : ne jamais attendre au-delà de 5 minutes sur une crise convulsive." }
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
    xp: 250,
    title: '4. État de mal épileptique (Pro)',
    startNodeId: 't0',
    initialVitals: { fc: 142, fr: 30, spo2: 91, consciousness: 'Perte de contact prolongée' },
    nodes: {
      t0: {
        prompt: "T+5 min : {name} ({ageLabel}, {weightKg} kg) reste en crise tonico-clonique active avec SpO2 à 91 %.",
        guideHint: "Active l'alerte senior / SAMU et le protocole d'état de mal dès 5 minutes.",
        choices: [
          {
            label: "Activer l'alerte senior / SAMU et le protocole d'état de mal (O2, benzodiazépine selon prescription)",
            nextNodeId: 'end_ok',
            delta: { fc: -12, fr: 2, spo2: 5 },
            consciousness: 'Prise en charge en cours',
            points: 80,
            quality: 'good',
            feedback: "Séquence adaptée au seuil des 5 minutes."
          },
          {
            label: "Appeler directement les secours / équipe de réanimation (stoppe la simulation)",
            nextNodeId: 'end_ok',
            triggersEmergencyStop: true,
            points: 70,
            quality: 'good',
            feedback: "Alerte directe déclenchée : la simulation est stoppée pour passer en relève d'urgence."
          },
          {
            label: "Ne rien faire et réévaluer dans 10 minutes",
            nextNodeId: 'end_warn',
            delta: { fc: 16, fr: -5, spo2: -6 },
            points: -20,
            quality: 'bad',
            feedback: "Retard majeur sur une urgence vitale."
          }
        ]
      },
      end_ok: { terminal: true, summary: "Urgence sévère gérée selon le seuil des 5 minutes (à valider avec un médecin référent)." },
      end_warn: { terminal: true, summary: "Débriefing : déclencher l'escalade sans délai dès 5 minutes de crise." }
    }
  },
  ...SPECIAL_SCENARIOS
];
