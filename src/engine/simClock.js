// src/engine/simClock.js - Horloge fictive 24h & attente automatique (5–10 min)

/**
 * Formate un nombre de minutes depuis minuit en HH:MM (format 24h).
 */
export function formatSimTime24(totalMinutes) {
  const wrapped = ((Math.floor(totalMinutes) % 1440) + 1440) % 1440;
  const h = String(Math.floor(wrapped / 60)).padStart(2, "0");
  const m = String(wrapped % 60).padStart(2, "0");
  return `${h}:${m}`;
}

/**
 * Tire une durée d'attente automatique entre 5 et 10 minutes inclus.
 */
export function getRandomWaitMinutes(min = 5, max = 10) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

/**
 * Crée un objet d'événement de traitement avec heure fictive 24h et prochaine évaluation.
 */
export function createTreatmentWaitEvent(currentSimMinutes, treatmentName = "Traitement de secours") {
  const waitMinutes = getRandomWaitMinutes(5, 10);
  const nextCheckMinutes = currentSimMinutes + waitMinutes;
  return {
    treatmentName,
    administeredAtMinutes: currentSimMinutes,
    administeredAt: formatSimTime24(currentSimMinutes),
    waitMinutes,
    nextCheckMinutes,
    nextCheckAt: formatSimTime24(nextCheckMinutes),
    completed: false
  };
}
