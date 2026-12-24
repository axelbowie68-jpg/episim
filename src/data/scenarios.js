export const SCENARIOS = [
  {
    id: 'tc-famille-custom',
    space: 'family',
    difficulty: 'Intermédiaire',
    xp: 150,
    title: 'Crise tonico-clonique (enfant personnalisé)',
    defaultContext: 'À la maison',
    startNodeId: 'secure',
    initialVitals: { fc: 118, fr: 24, spo2: 97, consciousness: 'Inconscient' },
    nodes: {
      secure: {
        prompt: "{name} ({ageLabel}) tombe au sol avec des secousses généralisées et ne répond pas. Quelle est ta première action ?",
        choices: [
          {
            label: "Écarter les objets dangereux, protéger la tête et lancer le chronomètre",
            nextNodeId: 'timer_check',
            delta: { fc: 4, fr: -2, spo2: -1 },
            points: 50,
            quality: 'good',
            feedback: "Excellent réflexe : sécuriser et chronométrer sont prioritaires."
          },
          {
            label: "Maintenir les membres de force pour arrêter les secousses",
            nextNodeId: 'restraint_warning',
            delta: { fc: 16, fr: -4, spo2: -4 },
            points: 0,
            quality: 'bad',
            feedback: "À éviter : risque de blessure sans arrêter la crise."
          },
          {
            label: "Mettre un objet dans la bouche pour éviter une morsure",
            nextNodeId: 'restraint_warning',
            delta: { fc: 18, fr: -6, spo2: -6 },
            points: 0,
            quality: 'bad',
            feedback: "À ne jamais faire : risque d'étouffement et de traumatisme dentaire."
          }
        ]
      },
      timer_check: {
        prompt: "Les secousses s'arrêtent après 2 minutes. {name} reste somnolent mais respire.",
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
            label: "Donner immédiatement à boire pour réveiller",
            nextNodeId: 'end_warn',
            delta: { fc: 8, fr: 4, spo2: -3 },
            consciousness: 'Somnolent (toux)',
            points: 10,
            quality: 'bad',
            feedback: "Risque de fausse route tant que la vigilance n'est pas complète."
          }
        ]
      },
      restraint_warning: {
        prompt: "La respiration devient bruyante et l'agitation persiste.",
        choices: [
          {
            label: "Relâcher, sécuriser l'espace et appeler le 15 / 112",
            nextNodeId: 'end_warn',
            delta: { fc: -6, fr: 2, spo2: 2 },
            consciousness: 'Somnolent',
            points: 30,
            quality: 'good',
            feedback: "Bon rattrapage : sécurisation et alerte rapide."
          }
        ]
      },
      end_ok: {
        terminal: true,
        summary: "Prise en charge cohérente adaptée au profil de l'enfant."
      },
      end_warn: {
        terminal: true,
        summary: "Débriefing : revoir les gestes à éviter et le plan d'action correspondant à l'âge."
      }
    }
  },
  {
    id: 'tc-pro-custom',
    space: 'pro',
    difficulty: 'Avancé',
    xp: 200,
    title: 'Crise prolongée / Évaluation clinique',
    defaultContext: 'Urgences pédiatriques',
    startNodeId: 'initial_eval',
    initialVitals: { fc: 125, fr: 26, spo2: 96, consciousness: 'Perte de contact' },
    nodes: {
      initial_eval: {
        prompt: "T0 : {name} ({ageLabel}, {weightKg} kg) convulse. Priorité immédiate ?",
        choices: [
          {
            label: "Sécurisation, chronométrage, monitorage FC/FR/SpO2 et évaluation ABC",
            nextNodeId: 't5_decision',
            delta: { fc: 5, fr: -2, spo2: -2 },
            points: 50,
            quality: 'good',
            feedback: "Conforme : évaluation structurée et surveillance continue."
          },
          {
            label: "Attendre sans monitorage",
            nextNodeId: 'desat_branch',
            delta: { fc: 15, fr: -6, spo2: -7 },
            points: 0,
            quality: 'bad',
            feedback: "Insuffisant : risque d'hypoxie non détectée."
          }
        ]
      },
      t5_decision: {
        prompt: "T+5 min : crise toujours active, SpO2 à 92 %.",
        choices: [
          {
            label: "Activer le protocole état de mal (senior, O2, traitement selon prescription)",
            nextNodeId: 'end_ok',
            delta: { fc: -10, fr: 2, spo2: 5 },
            consciousness: 'En résolution',
            points: 50,
            quality: 'good',
            feedback: "Anticipation adaptée au seuil des 5 minutes."
          },
          {
            label: "Observer 10 minutes supplémentaires sans escalade",
            nextNodeId: 'end_warn',
            delta: { fc: 12, fr: -3, spo2: -4 },
            points: 0,
            quality: 'bad',
            feedback: "Retard de prise en charge."
          }
        ]
      },
      desat_branch: {
        prompt: "SpO2 en baisse et cyanose.",
        choices: [
          {
            label: "Monitorage immédiat, O2 et appel équipe",
            nextNodeId: 'end_warn',
            delta: { fc: -8, fr: 3, spo2: 4 },
            points: 30,
            quality: 'good',
            feedback: "Rattrapage utile, monitorage à lancer dès T0."
          }
        ]
      },
      end_ok: {
        terminal: true,
        summary: "Séquence clinique cohérente (validation médicale requise en pratique)."
      },
      end_warn: {
        terminal: true,
        summary: "Débriefing : précocité du monitorage et seuil des 5 minutes."
      }
    }
  },
  {
    id: 'absence-famille-custom',
    space: 'family',
    difficulty: 'Débutant',
    xp: 100,
    title: 'Épisode d’absence (enfant personnalisé)',
    defaultContext: 'École / activité',
    startNodeId: 'observe',
    initialVitals: { fc: 96, fr: 20, spo2: 99, consciousness: 'Regard fixe (10 s)' },
    nodes: {
      observe: {
        prompt: "{name} ({ageLabel}) fixe le vide une dizaine de secondes puis reprend. Que faire ?",
        choices: [
          {
            label: "Observer calmement, noter la durée et prévenir parents / médecin",
            nextNodeId: 'end_ok',
            delta: { fc: 0, fr: 0, spo2: 0 },
            consciousness: 'Alerte',
            points: 50,
            quality: 'good',
            feedback: "Bon réflexe : documenter l'épisode sans brusquer."
          },
          {
            label: "Secouer vivement pour faire réagir",
            nextNodeId: 'end_warn',
            delta: { fc: 8, fr: 2, spo2: 0 },
            consciousness: 'Confus',
            points: 0,
            quality: 'bad',
            feedback: "Inutile et source de stress."
          }
        ]
      },
      end_ok: {
        terminal: true,
        summary: "Repérage adapté d'un épisode d'absence."
      },
      end_warn: {
        terminal: true,
        summary: "Débriefing : privilégier l'observation calme et chronométrée."
      }
    }
  }
];
