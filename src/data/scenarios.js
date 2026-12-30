import { scenarios113 } from './scenarios113.js';
import { scenarios112 } from './scenarios112.js';
export const LEVEL_THRESHOLDS = [
  { level: 1, minXp: 0, rank: 'Observateur débutant', label: 'Niveau 1 — Découverte (Absence)' },
  { level: 2, minXp: 150, rank: 'Apprenti vigilant', label: 'Niveau 2 — Vigilance (Crise focale / fébrile)' },
  { level: 3, minXp: 300, rank: 'Secouriste junior', label: 'Niveau 3 — Action (Tonico-clonique)' },
  { level: 4, minXp: 500, rank: 'Intervenant confirmé', label: 'Niveau 4 — Urgence (Tonico-clonique sévère)' },
  { level: 5, minXp: 750, rank: 'Protecteur averti', label: 'Niveau 5 — Milieu scolaire' },
  { level: 6, minXp: 1000, rank: 'Veilleur nocturne', label: 'Niveau 6 — Crise nocturne' },
  { level: 7, minXp: 1300, rank: 'Sauveteur aquatique', label: 'Niveau 7 — Milieu aquatique' },
  { level: 8, minXp: 1600, rank: 'Référent fébrile', label: 'Niveau 8 — Convulsion fébrile complexe' },
  { level: 9, minXp: 1950, rank: 'Régulateur terrain', label: 'Niveau 9 — Crises en salves' },
  { level: 10, minXp: 2300, rank: 'Expert traumatologie', label: 'Niveau 10 — Chute & traumatisme' },
  { level: 11, minXp: 2700, rank: 'Coordinateur mobilité', label: 'Niveau 11 — Transport public' },
  { level: 12, minXp: 3100, rank: 'Spécialiste réanimation', label: 'Niveau 12 — Détresse post-critique' },
  { level: 13, minXp: 3550, rank: 'Chef d’intervention', label: 'Niveau 13 — Crise en milieu public' },
  { level: 14, minXp: 4000, rank: 'Commandant Urgences', label: 'Niveau 14 — Double urgence critique' }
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

export const ADVANCED_SCENARIOS = [
  {
    id: 'adv-ecole-lvl5',
    category: 'standard',
    space: 'both',
    levelRequired: 5,
    minXp: 900,
    severity: 'moderate',
    difficulty: 'Niveau 5 · Avancé',
    xp: 280,
    title: '5. Crise en salle de classe (PAI)',
    startNodeId: 'step1',
    initialVitals: { fc: 118, fr: 24, spo2: 96, consciousness: 'Confus / automatismes' },
    nodes: {
      step1: {
        prompt: "En classe ({context}), {name} ({ageLabel}) présente une rupture de contact avec automatismes. Un élève veut filmer.",
        guideHint: "Sécurise la zone, protège la dignité de l'enfant et applique le PAI.",
        choices: [
          { label: "Éloigner les camarades, sécuriser l'espace, chronométrer et consulter le PAI", nextNodeId: 'end_ok', delta: { fc: -6, fr: -2, spo2: 1 }, points: 80, quality: 'good', feedback: "Parfait : sécurité, dignité et protocole respectés." },
          { label: "Laisser les élèves autour et ne pas chronométrer (piège)", nextNodeId: 'end_warn', delta: { fc: 10, fr: 2, spo2: -2 }, points: 0, quality: 'bad', feedback: "Piège : agitation et perte de repère temporel." }
        ]
      },
      end_ok: { terminal: true, summary: "Niveau 5 réussi : gestion scolaire maîtrisée." },
      end_warn: { terminal: true, summary: "Échec Niveau 5." }
    }
  },
  {
    id: 'adv-nuit-lvl6',
    category: 'standard',
    space: 'family',
    levelRequired: 6,
    minXp: 1250,
    severity: 'moderate',
    difficulty: 'Niveau 6 · Avancé',
    xp: 300,
    title: '6. Crise nocturne dans le lit',
    startNodeId: 'step1',
    initialVitals: { fc: 124, fr: 22, spo2: 95, consciousness: 'Secousses nocturnes' },
    nodes: {
      step1: {
        prompt: "En pleine nuit, {name} ({ageLabel}) convulse dans son lit près du mur.",
        guideHint: "Allume une lumière douce, protège la tête contre le mur/barreaux et chronomètre.",
        choices: [
          { label: "Protéger la tête avec un coussin plat, écarter les couvertures épaisses et chronométrer", nextNodeId: 'end_ok', delta: { fc: -8, fr: -1, spo2: 2 }, points: 80, quality: 'good', feedback: "Excellent réflexe nocturne." },
          { label: "Couvrir le visage pour calmer l'enfant (piège)", nextNodeId: 'end_warn', delta: { fc: 14, fr: -4, spo2: -6 }, points: 0, quality: 'bad', feedback: "Piège grave : risque d'étouffement." }
        ]
      },
      end_ok: { terminal: true, summary: "Niveau 6 réussi : sécurité nocturne assurée." },
      end_warn: { terminal: true, summary: "Échec Niveau 6." }
    }
  },
  {
    id: 'adv-piscine-lvl7',
    category: 'standard',
    space: 'both',
    levelRequired: 7,
    minXp: 1650,
    severity: 'severe',
    difficulty: 'Niveau 7 · Avancé',
    xp: 320,
    title: '7. Crise au bord d’un bassin / piscine',
    startNodeId: 'step1',
    initialVitals: { fc: 132, fr: 26, spo2: 93, consciousness: 'Inconscient dans l’eau' },
    nodes: {
      step1: {
        prompt: "URGENCE ({context}) : {name} ({ageLabel}) débute une crise dans l'eau peu profonde.",
        guideHint: "Maintiens immédiatement la tête hors de l'eau et fais alerter le 15 / 112.",
        choices: [
          { label: "Maintenir la tête hors de l'eau, sortir prudemment et appeler le 15 / 112", nextNodeId: 'end_ok', triggersEmergencyStop: true, points: 100, quality: 'good', feedback: "Réflexe vital face au risque de noyade." },
          { label: "Attendre la fin des secousses dans l'eau (piège)", nextNodeId: 'end_warn', delta: { fc: 20, fr: -8, spo2: -10 }, points: -30, quality: 'bad', feedback: "Piège critique : danger immédiat de noyade." }
        ]
      },
      end_ok: { terminal: true, summary: "Niveau 7 réussi : risque aquatique maîtrisé." },
      end_warn: { terminal: true, summary: "Échec Niveau 7." }
    }
  },
  {
    id: 'adv-febrile-lvl8',
    category: 'standard',
    space: 'family',
    levelRequired: 8,
    minXp: 2100,
    severity: 'moderate',
    difficulty: 'Niveau 8 · Avancé',
    xp: 340,
    title: '8. Convulsion fébrile complexe',
    startNodeId: 'step1',
    initialVitals: { fc: 142, fr: 30, spo2: 95, consciousness: 'Fièvre élevée + secousses' },
    nodes: {
      step1: {
        prompt: "Avec 39,8 °C, {name} ({ageLabel}) convulse depuis 4 minutes.",
        guideHint: "Découvre légèrement, chronomètre et prépare l'appel au 15 / 112.",
        choices: [
          { label: "Sécuriser, découvrir légèrement, noter la température/durée et alerter le 15", nextNodeId: 'end_ok', delta: { fc: -10, fr: -3, spo2: 2 }, points: 90, quality: 'good', feedback: "Prise en charge adaptée d'une crise fébrile." },
          { label: "Plonger immédiatement dans un bain glacé (piège)", nextNodeId: 'end_warn', delta: { fc: 16, fr: 4, spo2: -4 }, points: 0, quality: 'bad', feedback: "Piège : le bain glacé est dangereux pendant une crise." }
        ]
      },
      end_ok: { terminal: true, summary: "Niveau 8 réussi." },
      end_warn: { terminal: true, summary: "Échec Niveau 8." }
    }
  },
  {
    id: 'adv-salves-lvl9',
    category: 'standard',
    space: 'pro',
    levelRequired: 9,
    minXp: 2600,
    severity: 'severe',
    difficulty: 'Niveau 9 · Expert',
    xp: 360,
    title: '9. Crises en salves rapprochées',
    startNodeId: 'step1',
    initialVitals: { fc: 138, fr: 28, spo2: 92, consciousness: 'Récupération incomplète' },
    nodes: {
      step1: {
        prompt: "En 15 minutes, {name} ({ageLabel}, {weightKg} kg) fait 3 crises sans reprise complète de conscience entre elles.",
        guideHint: "Des crises répétées sans réveil complet imposent un appel immédiat au 15 / 112.",
        choices: [
          { label: "Alerter immédiatement le 15 / 112, surveiller SpO₂/FR et appliquer le protocole", nextNodeId: 'end_ok', triggersEmergencyStop: true, points: 100, quality: 'good', feedback: "Parfait : menace d'état de mal reconnue." },
          { label: "Attendre une 4e crise avant d'alerter (piège)", nextNodeId: 'end_warn', delta: { fc: 18, fr: -6, spo2: -7 }, points: -20, quality: 'bad', feedback: "Piège critique : retard d'alerte." }
        ]
      },
      end_ok: { terminal: true, summary: "Niveau 9 réussi." },
      end_warn: { terminal: true, summary: "Échec Niveau 9." }
    }
  },
  {
    id: 'adv-trauma-lvl10',
    category: 'standard',
    space: 'both',
    levelRequired: 10,
    minXp: 3150,
    severity: 'severe',
    difficulty: 'Niveau 10 · Expert',
    xp: 380,
    title: '10. Chute avec traumatisme crânien',
    startNodeId: 'step1',
    initialVitals: { fc: 130, fr: 24, spo2: 94, consciousness: 'Somnolent post-chute' },
    nodes: {
      step1: {
        prompt: "Après une crise atonique, {name} ({ageLabel}) s'est cogné la tête sur le sol dur.",
        guideHint: "Immobilise l'axe tête-cou-tronc si suspicion de trauma et appelle le 15 / 112.",
        choices: [
          { label: "Protéger l'axe tête-cou-tronc, surveiller la conscience et appeler le 15 / 112", nextNodeId: 'end_ok', delta: { fc: -8, fr: -1, spo2: 2 }, points: 100, quality: 'good', feedback: "Très bonne gestion traumatique." },
          { label: "Le relever brusquement pour le remettre assis (piège)", nextNodeId: 'end_warn', delta: { fc: 14, fr: 3, spo2: -3 }, points: 0, quality: 'bad', feedback: "Piège : risque d'aggravation d'une lésion." }
        ]
      },
      end_ok: { terminal: true, summary: "Niveau 10 réussi." },
      end_warn: { terminal: true, summary: "Échec Niveau 10." }
    }
  },
  {
    id: 'adv-transport-lvl11',
    category: 'standard',
    space: 'family',
    levelRequired: 11,
    minXp: 3750,
    severity: 'moderate',
    difficulty: 'Niveau 11 · Expert',
    xp: 400,
    title: '11. Crise dans un transport en commun',
    startNodeId: 'step1',
    initialVitals: { fc: 126, fr: 25, spo2: 96, consciousness: 'Confus / secousses' },
    nodes: {
      step1: {
        prompt: "Dans le bus/train, {name} ({ageLabel}) commence une crise tonico-clonique.",
        guideHint: "Sécurise au sol entre les sièges, préviens le conducteur/contrôleur et chronomètre.",
        choices: [
          { label: "Installer au sol en protégeant la tête, dégager l'allée, alerter le personnel et chronométrer", nextNodeId: 'end_ok', delta: { fc: -8, fr: -2, spo2: 1 }, points: 90, quality: 'good', feedback: "Coordination exemplaire en mobilité." },
          { label: "Tenter de descendre immédiatement en le portant pendant les secousses (piège)", nextNodeId: 'end_warn', delta: { fc: 12, fr: 2, spo2: -3 }, points: 0, quality: 'bad', feedback: "Piège : danger de chute grave." }
        ]
      },
      end_ok: { terminal: true, summary: "Niveau 11 réussi." },
      end_warn: { terminal: true, summary: "Échec Niveau 11." }
    }
  },
  {
    id: 'adv-detresse-lvl12',
    category: 'standard',
    space: 'pro',
    levelRequired: 12,
    minXp: 4400,
    severity: 'severe',
    difficulty: 'Niveau 12 · Maître',
    xp: 420,
    title: '12. Détresse respiratoire post-critique',
    startNodeId: 'step1',
    initialVitals: { fc: 146, fr: 10, spo2: 88, consciousness: 'Inconscient / gasp' },
    nodes: {
      step1: {
        prompt: "Après une longue crise, {name} ({ageLabel}) ne respire presque plus (FR 10, SpO₂ 88 %).",
        guideHint: "Libère les voies aériennes, alerte immédiatement le 15 / 112 et prépare la RCP si absence de respiration normale.",
        choices: [
          { label: "Libérer les voies aériennes, alerter le 15 / 112 et préparer la RCP", nextNodeId: 'end_ok', delta: { fc: -10, fr: 6, spo2: 6 }, points: 110, quality: 'good', feedback: "Réaction vitale maîtrisée." },
          { label: "Laisser en position assise sans surveillance (piège)", nextNodeId: 'end_warn', delta: { fc: 20, fr: -4, spo2: -8 }, points: -30, quality: 'bad', feedback: "Piège vital." }
        ]
      },
      end_ok: { terminal: true, summary: "Niveau 12 réussi." },
      end_warn: { terminal: true, summary: "Échec Niveau 12." }
    }
  },
  {
    id: 'adv-public-lvl13',
    category: 'standard',
    space: 'both',
    levelRequired: 13,
    minXp: 5100,
    severity: 'moderate',
    difficulty: 'Niveau 13 · Maître',
    xp: 450,
    title: '13. Crise en milieu public / foule',
    startNodeId: 'step1',
    initialVitals: { fc: 128, fr: 24, spo2: 96, consciousness: 'Inconscient / secousses' },
    nodes: {
      step1: {
        prompt: "Au centre commercial, une foule s'agglutine autour de {name} ({ageLabel}) qui convulse.",
        guideHint: "Désigne une personne pour appeler le 15 / 112 et une autre pour écarter la foule.",
        choices: [
          { label: "Protéger la tête, demander à un témoin précis d'appeler le 15 et écarter la foule", nextNodeId: 'end_ok', delta: { fc: -10, fr: -2, spo2: 2 }, points: 110, quality: 'good', feedback: "Excellente répartition des rôles." },
          { label: "Crier « quelqu'un appelle » sans désigner personne (piège)", nextNodeId: 'end_warn', delta: { fc: 10, fr: 2, spo2: -2 }, points: 0, quality: 'bad', feedback: "Piège : effet témoin, personne n'appelle." }
        ]
      },
      end_ok: { terminal: true, summary: "Niveau 13 réussi." },
      end_warn: { terminal: true, summary: "Échec Niveau 13." }
    }
  },
  {
    id: 'adv-double-lvl14',
    category: 'standard',
    space: 'pro',
    levelRequired: 14,
    minXp: 5900,
    severity: 'severe',
    difficulty: 'Niveau 14 · Légende',
    xp: 500,
    title: '14. Double urgence (état de mal + cyanose)',
    startNodeId: 'step1',
    initialVitals: { fc: 152, fr: 12, spo2: 86, consciousness: 'Inconscient / cyanose' },
    nodes: {
      step1: {
        prompt: "ULTIME ÉPREUVE : {name} ({ageLabel}, {weightKg} kg) est en état de mal avec cyanose marquée (SpO₂ 86 %).",
        guideHint: "Alerte SAMU immédiate, sécurisation ABC et protocole d'urgence complet.",
        choices: [
          { label: "Activer immédiatement SAMU / 15, sécuriser les voies aériennes et suivre le protocole complet", nextNodeId: 'end_ok', triggersEmergencyStop: true, points: 150, quality: 'good', feedback: "Maîtrise complète de l'urgence critique !" },
          { label: "Temporiser sans oxygène ni alerte (piège)", nextNodeId: 'end_warn', delta: { fc: 20, fr: -5, spo2: -8 }, points: -40, quality: 'bad', feedback: "Piège fatal." }
        ]
      },
      end_ok: { terminal: true, summary: "Niveau 14 réussi — Rang Commandant Urgences !" },
      end_warn: { terminal: true, summary: "Échec Niveau 14." }
    }
  }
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
  ...SPECIAL_SCENARIOS,
  ...ADVANCED_SCENARIOS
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
    multiSelect: true,
    options: [
      'Automatismes (mâchonnements, gestes sur les vêtements)',
      'Confusion / absence de réponse',
      'Perte de tonus totale et immédiate',
      'Battements rapides des paupières uniquement'
    ],
    correctIndices: [0, 1],
    explanation: "La crise focale avec confusion associe les automatismes et l'absence de réponse."
  },
  'tc-famille-lvl3': {
    multiSelect: true,
    options: [
      'Chute avec raidissement (phase tonique)',
      'Secousses rythmiques généralisées (phase clonique)',
      'Regard fixe silencieux de 10 secondes uniquement',
      'Battements rapides des paupières isolés'
    ],
    correctIndices: [0, 1],
    explanation: "La crise tonico-clonique enchaîne la phase tonique (raidissement) et la phase clonique (secousses)."
  },
  'adv-ecole-lvl5': {
    multiSelect: true,
    options: [
      'Rupture de contact',
      'Automatismes gestuels',
      'Chute brutale avec cyanose sévère'
    ],
    correctIndices: [0, 1],
    explanation: "Ce scénario associe rupture de contact et automatismes en salle de classe."
  },
  'adv-nuit-lvl6': {
    multiSelect: true,
    options: [
      'Secousses nocturnes dans le lit',
      'Risque de choc contre le mur ou les barreaux',
      'Regard fixe éveillé de 5 secondes'
    ],
    correctIndices: [0, 1],
    explanation: "La crise nocturne combine secousses et risque traumatique dans le lit."
  },
  'adv-piscine-lvl7': {
    multiSelect: true,
    options: [
      'Inconscience dans l’eau',
      'Baisse de SpO₂ / risque de noyade',
      'Simple pause de parole sans trouble de conscience'
    ],
    correctIndices: [0, 1],
    explanation: "En milieu aquatique, l'inconscience entraîne un risque immédiat de noyade."
  },
  'adv-febrile-lvl8': {
    multiSelect: true,
    options: [
      'Fièvre élevée (39,8 °C)',
      'Secousses convulsives prolongées',
      'Absence typique sans fièvre'
    ],
    correctIndices: [0, 1],
    explanation: "La convulsion fébrile complexe associe fièvre élevée et secousses prolongées."
  },
  'adv-salves-lvl9': {
    multiSelect: true,
    options: [
      'Crises répétées en 15 minutes',
      'Reprise incomplète de conscience entre les crises',
      'Simple battement des paupières'
    ],
    correctIndices: [0, 1],
    explanation: "Les crises en salves avec récupération incomplète font craindre un état de mal."
  },
  'adv-trauma-lvl10': {
    multiSelect: true,
    options: [
      'Chute atonique',
      'Traumatisme crânien / somnolence post-chute',
      'Absence isolée sans chute'
    ],
    correctIndices: [0, 1],
    explanation: "La chute brutale expose à un traumatisme crânien."
  },
  'adv-transport-lvl11': {
    multiSelect: true,
    options: [
      'Confusion et secousses en espace confiné',
      'Risque de chute dans l’allée',
      'Fièvre élevée isolée'
    ],
    correctIndices: [0, 1],
    explanation: "Dans un transport, les secousses et l'environnement confiné augmentent le risque de chute."
  },
  'adv-detresse-lvl12': {
    multiSelect: true,
    options: [
      'Respiration très lente / gasp (FR 10)',
      'Désaturation importante (SpO₂ 88 %)',
      'Reprise immédiate et normale de la parole'
    ],
    correctIndices: [0, 1],
    explanation: "La détresse respiratoire post-critique associe FR basse et SpO₂ basse."
  },
  'adv-public-lvl13': {
    multiSelect: true,
    options: [
      'Inconscience avec secousses',
      'Attroupement / risque d’effet témoin',
      'Absence brève passée inaperçue'
    ],
    correctIndices: [0, 1],
    explanation: "En lieu public, il faut gérer à la fois les convulsions et la foule."
  },
  'adv-double-lvl14': {
    multiSelect: true,
    options: [
      'État de mal convulsif actif',
      'Cyanose marquée (SpO₂ 86 %)',
      'Simple myoclonie des doigts'
    ],
    correctIndices: [0, 1],
    explanation: "La double urgence associe état de mal et cyanose sévère."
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

// Les 5 scénarios de la 1.9, jouables : ils reprennent un parcours existant avec leur propre situation
const NEW_19 = [
  ['ecole-cour', 'tc-famille-lvl3', 'Récréation sous haute tension', 'Dans la cour d’école, {name} ({ageLabel}) tombe et convulse au milieu des autres élèves. Que fais-tu ?'],
  ['transport-nocturne', 'tc-famille-lvl3', 'Alerte dans le bus de nuit', 'Dans un bus bruyant et étroit, {name} ({ageLabel}) se raidit puis convulse. Que fais-tu ?'],
  ['sommeil-fievre', 'tc-famille-lvl3', 'Réveil fébrile au petit matin', 'Au réveil, {name} ({ageLabel}), fiévreux, se met à convulser dans son lit. Que fais-tu ?'],
  ['sport-endurance', 'focale-lvl2', 'Malaise après l’entraînement', 'Au gymnase, {name} ({ageLabel}) a des gestes automatiques et reste confus. Que fais-tu ?'],
  ['protocole-omega-99', 'tc-famille-lvl3', 'Protocole Oméga : crise prolongée', 'En zone isolée, la crise de {name} ({ageLabel}) commence et risque de durer. Que fais-tu ?']
,
  // --- Nouveaux scénarios Épi'Sim ---
  {
    id: 'v110-cinema-obscurite',
    title: 'Crise dans une salle de cinéma',
    level: 15,
    difficulty: 'Intermédiaire',
    context: 'Salle obscure, bruit fort, accès étroit entre les rangées.',
    symptomCheck: {
      multiSelect: true,
      options: [
        'Raidissement brutal et chute',
        'Perte de contrôle de la vessie ou des intestins',
        'Regard fixe prolongé avec absence',
        'Respiration régulière et calme'
      ],
      correctIndices: [0, 1],
      explanation: 'Dans une crise tonico-clonique, un raidissement brutal et une perte de contrôle sphinctérienne peuvent survenir.'
    },
    startNode: 'start',
    nodes: {
      start: {
        prompt: 'La crise débute dans le noir entre deux rangées. Quelle est votre première action ?',
        choices: [
          { label: 'Allumer une lumière douce (téléphone) et chronométrer', next: 'end', xp: 20, recommended: true },
          { label: 'Sortir la personne de force pendant les convulsions', next: 'end', xp: 0, trap: true }
        ]
      },
      end: {
        prompt: 'Fin du scénario : protéger la tête, dégager les voisins et alerter si > 5 min.',
        choices: []
      }
    }
  },
  {
    id: 'v110-centre-commercial',
    title: 'Crise au centre commercial',
    level: 16,
    difficulty: 'Intermédiaire',
    context: 'Foule dense près des escalators.',
    symptomCheck: {
      multiSelect: true,
      options: [
        'Secousses rythmiques des membres',
        'Perte de contrôle de la vessie ou des intestins',
        'Confusion après la crise',
        'Éruption cutanée'
      ],
      correctIndices: [0, 1, 2],
      explanation: 'Les secousses rythmiques, la perte de contrôle de la vessie ou des intestins et la confusion post-critique sont des signes compatibles.'
    },
    startNode: 'start',
    nodes: {
      start: {
        prompt: 'Des passants s’attroupent autour de l’enfant. Que faites-vous ?',
        choices: [
          { label: 'Écarter la foule, protéger la tête et chronométrer', next: 'end', xp: 20, recommended: true },
          { label: 'Donner à boire immédiatement pour le calmer', next: 'end', xp: 0, trap: true }
        ]
      },
      end: {
        prompt: 'Fin du scénario : rester jusqu’au réveil complet et placer en PLS.',
        choices: []
      }
    }
  },

];
// Les scénarios 1.10 (objets) sont convertis au format du moteur
NEW_19.filter((s) => !Array.isArray(s)).forEach((sc) => {
  const nodes = {};
  Object.entries(sc.nodes).forEach(([key, node]) => {
    nodes[key] = node.choices?.length
      ? {
          prompt: node.prompt,
          choices: node.choices.map((c) => ({
            label: c.label,
            nextNodeId: c.next,
            points: c.xp,
            quality: c.trap ? 'bad' : 'good',
            feedback: c.trap ? 'Piège : ce geste peut mettre l’enfant en danger.' : 'Bon réflexe.'
          }))
        }
      : { terminal: true, summary: node.prompt };
  });
  SCENARIOS.push({
    ...sc,
    category: 'standard',
    space: 'family',
    levelRequired: 1,
    minXp: 0,
    severity: 'moderate',
    xp: 120,
    description: sc.context,
    startNodeId: sc.startNode,
    initialVitals: { fc: 118, fr: 24, spo2: 96, consciousness: 'Crise en cours' },
    nodes
  });
});

NEW_19.filter(Array.isArray).forEach(([id, baseId, title, prompt]) => {
  const base = SCENARIOS.find((s) => s.id === baseId);
  SCENARIOS.push({
    ...base, id, title, levelRequired: 1, minXp: 0, difficulty: 'Nouveau 1.9',
    nodes: { ...base.nodes, [base.startNodeId]: { ...base.nodes[base.startNodeId], prompt } }
  });
});

// 1.11 : convulsion fébrile simple
SCENARIOS.push({
  id: 'febrile-111', category: 'standard', space: 'family', severity: 'moderate', xp: 140,
  difficulty: 'Niveau 2', title: 'Convulsion fébrile (fièvre)', temperature: 39.4,
  startNodeId: 'crise',
  initialVitals: { fc: 140, fr: 30, spo2: 96, consciousness: 'Convulsions' },
  symptomCheck: { multiSelect: true, options: ['Fièvre élevée', 'Secousses des membres', 'Perte de contact', 'Démangeaisons isolées'], correctIndices: [0, 1, 2], explanation: 'Fièvre, secousses et perte de contact évoquent une convulsion fébrile.' },
  nodes: {
    crise: { prompt: '{name} ({ageLabel}), à 39,4 °C, se met à convulser. Que fais-tu ?', choices: [
      { label: 'Protéger, mettre sur le côté si possible et chronométrer', nextNodeId: 'apres', points: 40, quality: 'good', feedback: 'On sécurise et on note l’heure.' },
      { label: 'Plonger l’enfant dans un bain froid', nextNodeId: 'end_warn', points: 0, quality: 'bad', feedback: 'Dangereux : jamais de bain froid pendant une crise.' }
    ] },
    apres: { prompt: 'La crise s’arrête après 2 minutes. C’est la première. Que fais-tu ?', choices: [
      { label: 'Surveiller la respiration et appeler le 15 pour un avis immédiat', nextNodeId: 'end_ok', points: 40, quality: 'good', feedback: 'Une première crise fébrile doit être évaluée sans attendre.' },
      { label: 'Le couvrir chaudement et attendre le lendemain', nextNodeId: 'end_warn', points: 0, quality: 'bad', feedback: 'Il faut découvrir légèrement et demander un avis.' }
    ] },
    end_ok: { terminal: true, summary: 'Réussi : sécurité, chronomètre et avis médical.' },
    end_warn: { terminal: true, summary: 'À revoir : pas de bain froid, et un avis médical rapide.' }
  }
});

// 1.11 : niveau de déblocage de chaque nouveau scénario, XP déduite des paliers
const UNLOCK = { 'febrile-111': 2, 'ecole-cour': 3, 'transport-nocturne': 5, 'sommeil-fievre': 6, 'sport-endurance': 7, 'protocole-omega-99': 9, 'v110-cinema-obscurite': 10, 'v110-centre-commercial': 12 };
SCENARIOS.forEach((s) => {
  s.levelRequired = UNLOCK[s.id] || s.levelRequired || 1;
  s.minXp = LEVEL_THRESHOLDS[s.levelRequired - 1].minXp;
  if (UNLOCK[s.id]) s.difficulty = `Niveau ${s.levelRequired}`;
});

// 1.12 : les étapes du patch deviennent des questions jouables (textes { fr, en })
const PIEGES = [
  { fr: 'Maintenir fermement les membres', en: 'Hold the limbs firmly' },
  { fr: 'Attendre sans surveiller ni noter l’heure', en: 'Wait without monitoring or noting the time' },
  { fr: 'Donner à boire tout de suite', en: 'Give a drink right away' }
];
const NIVEAUX = [4, 8, 11, 3, 6, 13];
[...scenarios112, ...scenarios113].forEach((sc, n) => {
  const nodes = {
    end_ok: { terminal: true, summary: { fr: 'Scénario réussi.', en: 'Scenario completed.' } },
    end_warn: { terminal: true, summary: { fr: 'À revoir : sécurité, chronomètre et alerte.', en: 'Review: safety, timing and alert.' } }
  };
  sc.steps.forEach((step, i) => {
    const next = i === sc.steps.length - 1 ? 'end_ok' : `s${i + 1}`;
    nodes[`s${i}`] = {
      prompt: i === 0 ? { fr: `${sc.context.fr} Que fais-tu ?`, en: `${sc.context.en} What do you do?` } : { fr: 'Et ensuite ?', en: 'What next?' },
      choices: [
        { label: step, nextNodeId: next, points: 40, quality: 'good', feedback: { fr: 'Bon réflexe. Suivre le protocole prescrit et appeler le 15 / 112 dès 5 minutes.', en: 'Good. Follow the prescribed plan and call 15 / 112 at 5 minutes.' } },
        { label: PIEGES[i % 3], nextNodeId: next, points: -10, quality: 'bad', feedback: { fr: 'Piège : ce geste met en danger.', en: 'Trap: this is unsafe.' } }
      ]
    };
  });
  SCENARIOS.push({
    id: sc.id, title: sc.title, description: sc.context, requiresTreatment: true, defaultStartMinutes: sc.defaultStartMinutes,
    category: 'standard', space: 'family', severity: 'severe', xp: 160,
    levelRequired: NIVEAUX[n], minXp: LEVEL_THRESHOLDS[NIVEAUX[n] - 1].minXp, difficulty: `Niveau ${NIVEAUX[n]}`,
    startNodeId: 's0', initialVitals: { fc: 135, fr: 28, spo2: 93, consciousness: 'Altérée' }, nodes
  });
});

export function localize(value, lang) {
  if (Array.isArray(value)) return value.map((v) => localize(v, lang));
  if (!value || typeof value !== 'object') return value;
  if (typeof value.fr === 'string') return value[lang] ?? value.fr;
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, localize(v, lang)]));
}
