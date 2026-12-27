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

export const SCENARIOS = [
  {
    id: 'absence-lvl1',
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
  }
];
