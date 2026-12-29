// src/data/scenarios112.js - 3 nouveaux scénarios bilingues (FR / EN) pour Épi'Sim 1.12

export const scenarios112 = [
  {
    id: "v112-school-prolonged",
    title: {
      fr: "Crise tonico-clonique prolongée (> 5 min) en milieu scolaire",
      en: "Prolonged tonic-clonic seizure (> 5 min) at school"
    },
    context: {
      fr: "Salle de classe — début observé à l'heure fictive du simulateur. La crise dépasse 5 minutes.",
      en: "Classroom — onset observed at the simulator's fictional time. The seizure exceeds 5 minutes."
    },
    defaultStartMinutes: 615, // 10:15
    requiresTreatment: true,
    steps: [
      {
        fr: "Sécuriser l'espace, protéger la tête et lancer le chronomètre.",
        en: "Clear the area, protect the head, and start the timer."
      },
      {
        fr: "Au passage des 5 minutes, administrer le traitement de secours prévu au protocole.",
        en: "After 5 minutes, administer the rescue treatment according to the action plan."
      },
      {
        fr: "Attendre automatiquement 5 à 10 minutes avec suivi de l'heure fictive (24h) et alerter les secours si nécessaire.",
        en: "Automatically wait 5 to 10 minutes while tracking fictional time (24h) and call emergency services if needed."
      }
    ]
  },
  {
    id: "v112-home-cluster",
    title: {
      fr: "Crises répétées rapprochées (en salve) à domicile",
      en: "Cluster seizures at home"
    },
    context: {
      fr: "Domicile — deux épisodes rapprochés en moins de 10 minutes sans récupération complète.",
      en: "Home — two closely spaced episodes within 10 minutes without full recovery."
    },
    defaultStartMinutes: 1120, // 18:40
    requiresTreatment: true,
    steps: [
      {
        fr: "Installer la personne en position latérale de sécurité et surveiller la SpO2 et les BPM.",
        en: "Place the person in the recovery position and monitor SpO2 and BPM."
      },
      {
        fr: "Administrer le traitement et enregistrer l'heure exacte (format 24h) dans le journal.",
        en: "Administer the treatment and log the exact time (24h format) in the crisis log."
      },
      {
        fr: "Réévaluer à l'issue de la période d'attente automatique (5–10 min).",
        en: "Reassess after the automatic waiting period (5–10 min)."
      }
    ]
  },
  {
    id: "v112-transit-focal",
    title: {
      fr: "Crise focale avec altération de la conscience (transport en commun)",
      en: "Focal impaired awareness seizure (public transit)"
    },
    context: {
      fr: "Sortie / transport en commun — confusion, regard fixe et automatismes.",
      en: "Outing / public transit — confusion, staring, and automatisms."
    },
    defaultStartMinutes: 930, // 15:30
    requiresTreatment: true,
    steps: [
      {
        fr: "Éloigner des dangers (quai, escaliers), parler calmement et ne pas retenir la personne.",
        en: "Move away from hazards (platform, stairs), speak calmly, and do not restrain the person."
      },
      {
        fr: "Noter l'heure de début (24h) et observer l'évolution des constantes.",
        en: "Note the start time (24h) and monitor changes in vital signs."
      },
      {
        fr: "Si la crise persiste ou s'aggrave, administrer le traitement et lancer l'attente de 5 à 10 min.",
        en: "If the seizure persists or worsens, administer the treatment and start the 5 to 10 min wait."
      }
    ]
  }
];
