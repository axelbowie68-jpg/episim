export function buildActionPlan(profile, scenario, level = 1) {
  const safeLevel = Math.max(1, Math.min(99, Number(level) || 1));
  const isCritical = scenario.durationSec >= 300 || safeLevel >= 75;
  return {
    summary: isCritical
      ? `Protocole renforcé (Niveau ${safeLevel}/99) pour ${profile.name} : vigilance maximale et appel rapide aux secours.`
      : `Protocole standard (Niveau ${safeLevel}/99) pour ${profile.name} : sécurisation, chronomètre et surveillance.`,
    steps: [
      'Chronométrer immédiatement la durée de l’épisode.',
      'Protéger la tête et écarter tout objet dangereux.',
      `Prévenir : ${profile.emergencyContact}.`,
      isCritical
        ? 'Appeler le 15 / 112 sans attendre si les signes persistent.'
        : 'Placer en PLS dès la fin des mouvements et consigner la crise dans le carnet.'
    ]
  };
}
