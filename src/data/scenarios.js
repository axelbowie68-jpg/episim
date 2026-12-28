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
  step2BadFeedback,
  step3Prompt,
  step3Good,
  step3GoodFeedback,
  step3Bad,
  step3BadFeedback,
  guideHint1,
  guideHint2,
  guideHint3,
  guideHint4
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
        guideHint: guideHint2 || "Vérifie la respiration, l'état de conscience et la présence éventuelle d'un traumatisme.",
        choices: [
          {
            label: step2Good || "Vérifier la respiration, la coloration et rechercher un éventuel traumatisme ou signe de gravité",
            nextNodeId: 'step3',
            delta: { fc: -4, fr: 0, spo2: 1 },
            points: 35,
            quality: 'good',
            feedback: step2GoodFeedback || "Exact : le bilan respiratoire et traumatique guide la suite de la prise en charge."
          },
          {
            label: step2Bad || "Partir du principe que tout va bien dès que les mouvements diminuent",
            nextNodeId: 'end_warn',
            delta: { fc: 6, fr: -1, spo2: -2 },
            points: 0,
            quality: 'bad',
            feedback: step2BadFeedback || "À éviter : la phase post-critique nécessite une surveillance active."
          }
        ]
      },
      step3: {
        prompt: step3Prompt || "Question contexte / PAI : si {name} ({ageLabel}) a un dossier ou un antécédent connu, que vérifies-tu en complément ?",
        guideHint: guideHint3 || "Vérifie le PAI / protocole prescrit, les éventuels facteurs déclenchants et le seuil d'alerte.",
        choices: [
          {
            label: step3Good || "Vérifier le PAI / protocole de secours, les facteurs déclenchants (fièvre, sommeil) et la durée totale",
            nextNodeId: 'step4',
            delta: { fc: -2, fr: 0, spo2: 0 },
            points: 30,
            quality: 'good',
            feedback: step3GoodFeedback || "Très bien : le protocole et les facteurs déclenchants orientent la décision."
          },
          {
            label: step3Bad || "Ignorer l'heure de début et le contexte de l'épisode",
            nextNodeId: 'end_warn',
            delta: { fc: 4, fr: -1, spo2: -1 },
            points: 0,
            quality: 'bad',
            feedback: step3BadFeedback || "La durée et le contexte sont indispensables pour l'évaluation médicale."
          }
        ]
      },
      step4: {
        prompt: "L'épisode diminue ou se termine pour {name} ({context}). Quelle transmission et suite donner ?",
        guideHint: guideHint4 || "Rassure l'enfant, consigne la durée exacte et transmets les informations utiles au médecin ou aux secours.",
        choices: [
          {
            label: "Surveiller la récupération, noter la durée/description et transmettre au médecin",
            nextNodeId: 'end_ok',
            delta: { fc: -6, fr: -1, spo2: 1 },
            consciousness: 'Récupération / alerte',
            points: 40,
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
        summary: `Scénario spécial « ${title} » maîtrisé : repérage clinique, sécurité, contexte et suivi adaptés.`
      },
      end_warn: {
        terminal: true,
        summary: `Débriefing « ${title} » : sécuriser l'enfant, chronométrer, vérifier le bilan/PAI et éviter toute contrainte physique.`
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
    step1Prompt: "Pendant un moment en contexte {context}, {name} ({ageLabel}) se fige brutalement : son tronc et ses membres se raidissent et l'équilibre est menacé.",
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
    xp: 150,
    vitals: { fc: 122, fr: 24, spo2: 96, consciousness: 'Secousses rythmiques' },
    step1Prompt: "Sous tes yeux ({context}), {name} ({ageLabel}) est pris de secousses rythmiques et régulières qui ne s'arrêtent pas à l'appel de son prénom.",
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
    xp: 130,
    vitals: { fc: 102, fr: 20, spo2: 99, consciousness: 'Préservée' },
    step1Prompt: "En contexte {context}, {name} ({ageLabel}) enchaîne de très brèves secousses des épaules et des bras, comme des sursauts en salves, tout en restant conscient.",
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
    xp: 150,
    vitals: { fc: 112, fr: 22, spo2: 97, consciousness: 'Perte brutale de tonus' },
    step1Prompt: "Lors d'une activité ({context}), {name} ({ageLabel}) présente une rupture brutale du tonus postural, s'affaisse vers l'avant et cesse brièvement de répondre à l'appel.",
    step1Good: "Protéger immédiatement la tête, vérifier l'absence de traumatisme et chronométrer",
    step1GoodFeedback: "Excellent réflexe : le risque principal d'une crise atonique est la chute traumatique.",
    step1Bad: "Le remettre immédiatement debout sans vérifier s'il s'est blessé",
    step1BadFeedback: "Risque de nouvelle chute ou d'aggravation d'une blessure crânienne.",
    step2Prompt: "L'affaissement vers l'avant expose particulièrement {name} à un risque précis. Que recherches-tu en priorité ?",
    step2Good: "Un choc facial ou crânien, une plaie et une respiration normale",
    step2GoodFeedback: "Très bien : les traumatismes de la face et du crâne sont à rechercher systématiquement après une chute atonique.",
    step2Bad: "Uniquement une éventuelle fatigue ou faim",
    step2BadFeedback: "Insuffisant : il faut écarter un traumatisme lié à la chute."
  }),
  buildSpecialScenario({
    id: 'spec-myoclonique-atone',
    title: 'Myoclonique-atone',
    description: 'Secousse suivie d’une perte du tonus',
    severity: 'moderate',
    xp: 160,
    vitals: { fc: 116, fr: 22, spo2: 97, consciousness: 'Secousse puis affaissement' },
    step1Prompt: "En contexte {context}, {name} ({ageLabel}) présente d'abord une secousse brève et soudaine, immédiatement suivie d'un relâchement complet du corps vers l'avant.",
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
    xp: 190,
    vitals: { fc: 132, fr: 26, spo2: 94, consciousness: 'Altérée' },
    step1Prompt: "Situé en contexte {context}, {name} ({ageLabel}) enchaîne successivement un raidissement, des secousses rythmiques puis de brèves myoclonies.",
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
    xp: 170,
    vitals: { fc: 124, fr: 28, spo2: 97, consciousness: 'Salves brèves' },
    step1Prompt: "En contexte {context}, {name} ({ageLabel}) présente plusieurs contractions brèves en flexion, regroupées en salves rapprochées.",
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
    xp: 120,
    vitals: { fc: 96, fr: 20, spo2: 99, consciousness: 'Rupture brève (début/fin nets)' },
    step1Prompt: "Au milieu d'une conversation ({context}), {name} ({ageLabel}) s'interrompt net, fixe le vide quelques secondes sans réagir puis reprend son geste exactement où il l'avait laissé.",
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
    xp: 150,
    vitals: { fc: 102, fr: 20, spo2: 98, consciousness: 'Altération progressive' },
    step1Prompt: "En contexte {context}, {name} ({ageLabel}) devient progressivement absent au regard avec un léger affaissement de la tête et du tonus.",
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
    xp: 150,
    vitals: { fc: 106, fr: 21, spo2: 98, consciousness: 'Absence + secousses rythmiques' },
    step1Prompt: "En contexte {context}, {name} ({ageLabel}) ne répond plus tout en présentant des secousses rythmiques des bras qui accompagnent son regard fixe.",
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
    xp: 130,
    vitals: { fc: 98, fr: 20, spo2: 99, consciousness: 'Battements rapides des paupières' },
    step1Prompt: "Alors qu'il est en contexte {context}, {name} ({ageLabel}) présente soudain des battements rapides des paupières avec une légère révulsion des yeux vers le haut.",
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
    xp: 160,
    vitals: { fc: 110, fr: 22, spo2: 97, consciousness: 'Manifestation non classée' },
    step1Prompt: "En contexte {context}, un témoin t'alerte : {name} ({ageLabel}) traverse un épisode inhabituel difficile à classer (début non vu ou signes mixtes).",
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
    xp: 110,
    title: '1. Épisode d’absence brève',
    startNodeId: 'observe',
    initialVitals: { fc: 96, fr: 20, spo2: 99, consciousness: 'Regard fixe (10 s)' },
    nodes: {
      observe: {
        prompt: "En contexte {context}, {name} ({ageLabel}) s’interrompt en pleine phrase, fixe le vide pendant 10 secondes puis reprend exactement son activité. Que fais-tu ?",
        guideHint: "L'épisode est bref : observe calmement, chronomètre et note pour le médecin.",
        choices: [
          {
            label: "Observer calmement, noter la durée et prévenir les parents / médecin",
            nextNodeId: 'follow_up',
            delta: { fc: 0, fr: 0, spo2: 0 },
            consciousness: 'Alerte',
            points: 40,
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
      follow_up: {
        prompt: "Quelles informations sont les plus utiles à transmettre au médecin après cet épisode ?",
        guideHint: "La durée, le contexte de survenue et le comportement avant/après sont essentiels.",
        choices: [
          {
            label: "La durée exacte, le contexte (fatigue, lumière, activité) et la reprise immédiate",
            nextNodeId: 'context_check',
            delta: { fc: 0, fr: 0, spo2: 0 },
            points: 35,
            quality: 'good',
            feedback: "Parfait : ces détails aident fortement le diagnostic médical."
          },
          {
            label: "Simplement dire qu'il était « un peu dans la lune » sans plus de précision",
            nextNodeId: 'end_warn',
            delta: { fc: 0, fr: 0, spo2: 0 },
            points: 10,
            quality: 'neutral',
            feedback: "Une description factuelle et chronométrée est beaucoup plus informative."
          }
        ]
      },
      context_check: {
        prompt: "Si ces absences se répètent à l'école ou en {context}, quelle mesure est pertinente ?",
        guideHint: "Propose un suivi pédiatrique / neuropédiatrique et un échange avec l'équipe éducative.",
        choices: [
          {
            label: "Programmer une consultation médicale et informer l'équipe encadrante pour surveiller la fréquence",
            nextNodeId: 'end_ok',
            delta: { fc: 0, fr: 0, spo2: 0 },
            points: 35,
            quality: 'good',
            feedback: "Excellent suivi : le partage d'observations améliore le repérage."
          },
          {
            label: "Attendre plusieurs mois sans rien signaler",
            nextNodeId: 'end_warn',
            delta: { fc: 0, fr: 0, spo2: 0 },
            points: 0,
            quality: 'bad',
            feedback: "Un suivi médical est conseillé dès que des absences se répètent."
          }
        ]
      },
      end_ok: {
        terminal: true,
        summary: "Niveau 1 maîtrisé : repérage calme d'une absence, suivi et transmission complète."
      },
      end_warn: {
        terminal: true,
        summary: "Débriefing : rester calme, observer, noter la durée et signaler au médecin."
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
    xp: 130,
    title: '1. Suspension brève de contact (Pro)',
    startNodeId: 'eval',
    initialVitals: { fc: 98, fr: 20, spo2: 99, consciousness: 'Pause comportementale' },
    nodes: {
      eval: {
        prompt: "En consultation / service ({context}), {name} ({ageLabel}, {weightKg} kg) marque un arrêt brusque de la parole de 12 s sans chute. Conduite adaptée ?",
        guideHint: "Chronomètre, teste doucement le contact verbal et trace l'épisode.",
        choices: [
          {
            label: "Chronométrer, tester la réactivité verbale douce et documenter l'épisode",
            nextNodeId: 'trace',
            delta: { fc: 0, fr: 0, spo2: 0 },
            consciousness: 'Alerte',
            points: 45,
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
      trace: {
        prompt: "L'épisode s'achève net. Quel élément dois-tu vérifier avant de conclure ?",
        guideHint: "Recherche d'autres épisodes similaires et d'éventuels facteurs déclenchants.",
        choices: [
          {
            label: "Fréquence des épisodes, facteurs déclenchants (sommeil, hyperpnée, lumière) et antécédents",
            nextNodeId: 'end_ok',
            delta: { fc: 0, fr: 0, spo2: 0 },
            points: 55,
            quality: 'good',
            feedback: "Excellent recueil clinique complet."
          }
        ]
      },
      end_ok: { terminal: true, summary: "Évaluation initiale et traçabilité adaptées." },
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
    xp: 160,
    title: '2. Crise focale avec confusion',
    startNodeId: 'step1',
    initialVitals: { fc: 108, fr: 22, spo2: 98, consciousness: 'Confus / automatismes' },
    nodes: {
      step1: {
        prompt: "En contexte {context}, {name} ({ageLabel}) se met soudain à mâchonner et tirer sur ses vêtements avec un regard perdu, sans répondre clairement. Que fais-tu ?",
        guideHint: "Écarte les obstacles et chronomètre sans bloquer l'enfant.",
        choices: [
          {
            label: "Écarter les obstacles, rester à côté et chronométrer sans le bloquer",
            nextNodeId: 'step2',
            delta: { fc: -4, fr: 0, spo2: 0 },
            points: 45,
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
        prompt: "Au bout de 3 minutes, {name} revient doucement à lui mais reste confus et très fatigué.",
        guideHint: "Rassure-le au calme, vérifie sa respiration et évite de lui donner à boire trop tôt.",
        choices: [
          {
            label: "Le rassurer au calme, surveiller la respiration et noter l'heure de fin",
            nextNodeId: 'step3',
            delta: { fc: -6, fr: -2, spo2: 1 },
            consciousness: 'Fatigué mais alerte',
            points: 45,
            quality: 'good',
            feedback: "Très bien : phase post-critique gérée avec calme."
          },
          {
            label: "Lui donner immédiatement un verre d'eau et le faire marcher",
            nextNodeId: 'end_warn',
            delta: { fc: 6, fr: 2, spo2: -2 },
            points: 0,
            quality: 'bad',
            feedback: "Risque de fausse route et de chute tant que la vigilance n'est pas revenue."
          }
        ]
      },
      step3: {
        prompt: "Une fois {name} pleinement réveillé, quelle vérification est importante pour la suite ?",
        guideHint: "Vérifie l'absence de blessure et la présence d'un PAI / protocole.",
        choices: [
          {
            label: "Vérifier l'absence de traumatisme, consulter le PAI si connu et informer les proches",
            nextNodeId: 'end_ok',
            delta: { fc: -2, fr: 0, spo2: 0 },
            points: 35,
            quality: 'good',
            feedback: "Parfait : suivi complet et sécurisé."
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
    xp: 210,
    title: '3. Crise tonico-clonique généralisée',
    startNodeId: 'secure',
    initialVitals: { fc: 122, fr: 24, spo2: 96, consciousness: 'Inconscient' },
    nodes: {
      secure: {
        prompt: "En contexte {context}, {name} ({ageLabel}) perd connaissance, chute au sol et présente des secousses généralisées des quatre membres. Que fais-tu en premier ?",
        guideHint: "Protège la tête, dégage l'espace et lance le chronomètre.",
        choices: [
          {
            label: "Écarter les objets, protéger la tête et lancer le chronomètre",
            nextNodeId: 'timer_check',
            delta: { fc: 2, fr: -2, spo2: -1 },
            points: 45,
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
        prompt: "Les secousses s'arrêtent après 2 minutes. {name} respire bruyamment mais reste inconscient/somnolent.",
        guideHint: "Mets l'enfant en PLS pour protéger ses voies aériennes.",
        choices: [
          {
            label: "Placer en position latérale de sécurité (PLS) et surveiller la respiration",
            nextNodeId: 'pai_check',
            delta: { fc: -12, fr: 0, spo2: 2 },
            consciousness: 'Somnolent (post-critique)',
            points: 45,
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
      pai_check: {
        prompt: "Pendant la surveillance en PLS, que contrôles-tu concernant le dossier de {name} ?",
        guideHint: "Vérifie le PAI / traitement de secours prescrit et prépare le bilan pour le 15 / 112 si besoin.",
        choices: [
          {
            label: "Vérifier le PAI / traitement de secours prescrit et noter l'heure de fin des secousses",
            nextNodeId: 'end_ok',
            delta: { fc: -4, fr: 0, spo2: 1 },
            points: 35,
            quality: 'good',
            feedback: "Très bien : contrôle du protocole et traçabilité complète."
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
    xp: 260,
    title: '4. Crise tonico-clonique sévère (> 5 min)',
    startNodeId: 't0',
    initialVitals: { fc: 138, fr: 28, spo2: 92, consciousness: 'Inconscient (crise active)' },
    nodes: {
      t0: {
        prompt: "URGENCE ({context}) : cela fait maintenant plus de 5 minutes que {name} ({ageLabel}, {weightKg} kg) convulse sans interruption et sa respiration devient difficile.",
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
    xp: 260,
    title: '4. État de mal épileptique (Pro)',
    startNodeId: 't0',
    initialVitals: { fc: 142, fr: 30, spo2: 91, consciousness: 'Perte de contact prolongée' },
    nodes: {
      t0: {
        prompt: "T+5 min ({context}) : {name} ({ageLabel}, {weightKg} kg) reste en crise tonico-clonique active avec SpO2 à 91 %.",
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
