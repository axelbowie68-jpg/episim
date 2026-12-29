// src/i18n.js - Epi'Sim 1.12 (FR / EN)

export const translations = {
  fr: {
    appTitle: "Épi'Sim 1.12",
    langToggle: "EN",
    simClockLabel: "Heure simulée (24h)",
    treatmentTitle: "Administration du traitement",
    administerBtn: "Administrer le traitement",
    waitingBanner: "Attente en cours : +{min} min (prochaine évaluation à {time})",
    skipWaitBtn: "Passer l'attente",
    waitDone: "Délai écoulé — Évaluation post-traitement disponible à {time}",
    logTreatment: "Traitement administré à {time} — suivi programmé dans {min} min ({next})",
    statusLabel: "Statut",
    startScenario: "Lancer le scénario",
    nextStep: "Étape suivante",
    reset: "Réinitialiser",
    vitalsTitle: "Constantes vitales",
    bpm: "BPM",
    spo2: "SpO2"
  },
  en: {
    appTitle: "Epi'Sim 1.12",
    langToggle: "FR",
    simClockLabel: "Simulated time (24h)",
    treatmentTitle: "Treatment Administration",
    administerBtn: "Administer treatment",
    waitingBanner: "Waiting: +{min} min (next check at {time})",
    skipWaitBtn: "Skip wait",
    waitDone: "Wait complete — Post-treatment assessment available at {time}",
    logTreatment: "Treatment administered at {time} — follow-up scheduled in {min} min ({next})",
    statusLabel: "Status",
    startScenario: "Start scenario",
    nextStep: "Next step",
    reset: "Reset",
    vitalsTitle: "Vital Signs",
    bpm: "BPM",
    spo2: "SpO2"
  }
};

export function t(key, lang = "fr", vars = {}) {
  const dict = translations[lang] || translations.fr;
  let text = dict[key] ?? translations.fr[key] ?? key;
  for (const [k, v] of Object.entries(vars)) {
    text = text.replaceAll(`{${k}}`, String(v));
  }
  return text;
}

export function tField(field, lang = "fr") {
  if (typeof field === "string") return field;
  if (!field || typeof field !== "object") return "";
  return field[lang] ?? field.fr ?? field.en ?? "";
}
