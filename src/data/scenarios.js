export const SCENARIOS = [
  {
    id: 'tc-famille-4y',
    space: 'family',
    difficulty: 'Intermédiaire',
    xp: 150,
    title: 'Première crise tonico-clonique (4 ans)',
    patient: { name: 'Lucas', age: '4 ans', weight: '16 kg', context: 'À la maison' },
    startNodeId: 'secure',
    initialVitals: { fc: 118, fr: 24, spo2: 97, consciousness: 'Inconscient' },
    nodes: {
      secure: {
        prompt: "Lucas tombe au sol avec des secousses généralisées et ne répond pas. Que fais-tu en premier ?",
        choices: [
          {
            label: "Écarter les objets dangereux, protéger sa tête et lancer le chronomètre",
            nextNodeId: 'timer_check',
            delta: { fc: 4, fr: -2, spo2: -1 },
            points: 50,
            quality: 'good',
            feedback: "Excellent réflexe : sécuriser l'enfant et noter l'heure de début sont prioritaires."
          },
          {
            label: "Maintenir ses bras et ses jambes pour arrêter les secousses",
            nextNodeId: 'restraint_warning',
            delta: { fc: 16, fr: -4, spo2: -4 },
            points: 0,
            quality: 'bad',
            feedback: "À éviter : maintenir un enfant qui convulse peut le blesser sans arrêter la crise."
          },
          {
            label: "Mettre un objet dans sa bouche pour éviter qu'il ne se morde la langue",
            nextNodeId: 'restraint_warning',
            delta: { fc: 18, fr: -6, spo2: -6 },
            points: 0,
            quality: 'bad',
            feedback: "À ne jamais faire : risque d'étouffement et de blessures dentaires."
          }
        ]
      },
      timer_check: {
        prompt: "Les secousses s'arrêtent au bout de 2 minutes. Lucas reste très somnolent mais respire.",
        choices: [
          {
            label: "Le placer doucement en position latérale de sécurité (PLS) et surveiller",
            nextNodeId: 'end_ok',
            delta: { fc: -12, fr: 0, spo2: 2 },
            consciousness: 'Somnolent (post-critique)',
            points: 50,
            quality: 'good',
            feedback: "Parfait : la PLS protège les voies aériennes pendant la phase de récupération."
          },
          {
            label: "Lui donner immédiatement un verre d'eau pour le réveiller",
            nextNodeId: 'end_warn',
            delta: { fc: 8, fr: 4, spo2: -3 },
            consciousness: 'Somnolent (toux)',
            points: 10,
            quality: 'bad',
            feedback: "Risque de fausse route tant que l'enfant n'est pas totalement réveillé."
          }
        ]
      },
      restraint_warning: {
        prompt: "La respiration devient plus bruyante et l'agitation persiste.",
        choices: [
          {
            label: "Relâcher immédiatement, dégager l'espace, le protéger et appeler le 15 / 112",
            nextNodeId: 'end_warn',
            delta: { fc: -6, fr: 2, spo2: 2 },
            consciousness: 'Somnolent',
            points: 30,
            quality: 'good',
            feedback: "Bon rattrapage : sécuriser et alerter les secours permet d'éviter des complications."
          }
        ]
      },
      end_ok: {
        terminal: true,
        summary: "Prise en charge familiale exemplaire : sécurité, chronométrage et PLS respectés."
      },
      end_warn: {
        terminal: true,
        summary: "Débriefing : revoir les gestes à éviter (pas de contention, rien dans la bouche, pas d'eau avant réveil complet)."
      }
    }
  },
  {
    id: 'tc-pro-4y',
    space: 'pro',
    difficulty: 'Avancé',
    xp: 200,
    title: 'Crise tonico-clonique prolongée (4 ans)',
    patient: { name: 'Lucas', age: '4 ans', weight: '16 kg', context: 'Urgences pédiatriques' },
    startNodeId: 'initial_eval',
    initialVitals: { fc: 125, fr: 26, spo2: 96, consciousness: 'Perte de contact' },
    nodes: {
      initial_eval: {
        prompt: "T0 : Crise convulsive généralisée active. Quelle est la priorité immédiate ?",
        choices: [
          {
            label: "Sécurisation, chronométrage, monitorage FC/FR/SpO2 et évaluation ABC",
            nextNodeId: 't5_decision',
            delta: { fc: 5, fr: -2, spo2: -2 },
            points: 50,
            quality: 'good',
            feedback: "Conforme : évaluation initiale structurée et surveillance continue."
          },
          {
            label: "Attendre sans monitorage que la crise cède spontanément",
            nextNodeId: 'desat_branch',
            delta: { fc: 15, fr: -6, spo2: -7 },
            points: 0,
            quality: 'bad',
            feedback: "Insuffisant : une hypoxie ou une prolongation peut passer inaperçue."
          }
        ]
      },
      t5_decision: {
        prompt: "T+5 min : La crise persiste malgré la sécurisation. La SpO2 descend à 92 %.",
        choices: [
          {
            label: "Déclencher le protocole d'état de mal (appel senior, O2 adapté, benzodiazépine selon prescription)",
            nextNodeId: 'end_ok',
            delta: { fc: -10, fr: 2, spo2: 5 },
            consciousness: 'En cours de résolution',
            points: 50,
            quality: 'good',
            feedback: "Bonne anticipation : au-delà de 5 min, il faut agir selon le protocole validé."
          },
          {
            label: "Poursuivre l'observation seule 10 minutes de plus",
            nextNodeId: 'end_warn',
            delta: { fc: 12, fr: -3, spo2: -4 },
            points: 0,
            quality: 'bad',
            feedback: "Retard de prise en charge sur une crise prolongée."
          }
        ]
      },
      desat_branch: {
        prompt: "SpO2 en baisse rapide et cyanose péribuccale.",
        choices: [
          {
            label: "Installer immédiatement le monitorage, oxygéner et alerter l'équipe",
            nextNodeId: 'end_warn',
            delta: { fc: -8, fr: 3, spo2: 4 },
            points: 30,
            quality: 'good',
            feedback: "Rattrapage adapté, mais le monitorage aurait dû être immédiat."
          }
        ]
      },
      end_ok: {
        terminal: true,
        summary: "Séquence clinique cohérente et anticipation adaptée (rappel : valider tout protocole avec un médecin référent)."
      },
      end_warn: {
        terminal: true,
        summary: "Débriefing : renforcer la précocité du monitorage et le seuil des 5 minutes."
      }
    }
  },
  {
    id: 'absence-famille-7y',
    space: 'family',
    difficulty: 'Débutant',
    xp: 100,
    title: 'Épisode d’absence à l’école (7 ans)',
    patient: { name: 'Inès', age: '7 ans', weight: '23 kg', context: 'Salle de classe' },
    startNodeId: 'observe',
    initialVitals: { fc: 96, fr: 20, spo2: 99, consciousness: 'Regard fixe (10 s)' },
    nodes: {
      observe: {
        prompt: "Inès s'arrête de parler, fixe le vide pendant une dizaine de secondes puis reprend son activité. Que faire ?",
        choices: [
          {
            label: "Observer calmement, noter la durée et prévenir les parents / médecin",
            nextNodeId: 'end_ok',
            delta: { fc: 0, fr: 0, spo2: 0 },
            consciousness: 'Alerte',
            points: 50,
            quality: 'good',
            feedback: "Très bien : une absence est brève et l'enfant récupère vite ; il faut documenter l'épisode."
          },
          {
            label: "La secouer vivement pour la faire réagir",
            nextNodeId: 'end_warn',
            delta: { fc: 8, fr: 2, spo2: 0 },
            consciousness: 'Alerte mais confuse',
            points: 0,
            quality: 'bad',
            feedback: "Inutile de secouer l'enfant : cela n'interrompt pas l'absence et peut la stresser."
          }
        ]
      },
      end_ok: {
        terminal: true,
        summary: "Bon repérage d'une absence épileptique et bonne attitude bienveillante."
      },
      end_warn: {
        terminal: true,
        summary: "Débriefing : rester calme et simplement observer et chronométrer."
      }
    }
  }
];
