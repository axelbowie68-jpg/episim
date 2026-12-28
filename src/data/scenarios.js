export const defaultScenarios = [
  {
    id: 'ecole-cour',
    title: 'Récréation sous haute tension',
    location: 'Cour d’école',
    description: 'Crise généralisée survenant en milieu scolaire. Objectif : sécuriser le périmètre et alerter efficacement.',
    recommendedLevel: 12,
    durationSec: 185,
    baseHr: 128,
    baseSpo2: 94,
    isNew: true
  },
  {
    id: 'transport-nocturne',
    title: 'Alerte dans le bus de nuit',
    location: 'Transport en commun',
    description: 'Espace restreint et bruit ambiant. Il faut coordonner l’arrêt du véhicule et protéger la tête.',
    recommendedLevel: 28,
    durationSec: 210,
    baseHr: 136,
    baseSpo2: 93,
    isNew: true
  },
  {
    id: 'sommeil-fievre',
    title: 'Réveil fébrile au petit matin',
    location: 'Domicile',
    description: 'Épisode déclenché par une forte fatigue et de la fièvre. Surveillez la respiration et chronométrez.',
    recommendedLevel: 45,
    durationSec: 240,
    baseHr: 132,
    baseSpo2: 92,
    isNew: true
  },
  {
    id: 'sport-endurance',
    title: 'Malaise après l’entraînement',
    location: 'Gymnase',
    description: 'Crise focale évoluant vers une confusion prolongée après un effort intense.',
    recommendedLevel: 68,
    durationSec: 295,
    baseHr: 144,
    baseSpo2: 91,
    isNew: true
  },
  {
    id: 'protocole-omega-99',
    title: 'Protocole Oméga — Crise prolongée',
    location: 'Zone isolée',
    description: 'Scénario expert conçu pour les niveaux élevés (jusqu’au niveau 99) : risque d’état de mal.',
    recommendedLevel: 99,
    durationSec: 340,
    baseHr: 152,
    baseSpo2: 89,
    isNew: true
  }
];
