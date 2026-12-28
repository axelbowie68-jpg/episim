/**
 * État propre du patient — base pour la future 2.0 (personnage animé branché sur cette variable).
 * Ne pas confondre avec les vitals numériques (FC, FR, SpO₂).
 */
export const PATIENT_STATES = {
  normal: 'normal',
  absence: 'absence',
  crise: 'crise',
  cyanose: 'cyanose',
  pls: 'pls',
  post_critique: 'post_critique'
};

export const PATIENT_STATE_LABELS = {
  normal: 'État normal / vigilant',
  absence: 'Absence / regard fixe',
  crise: 'Crise active (tonico-clonique ou autre)',
  cyanose: 'Cyanose / détresse respiratoire',
  pls: 'Position latérale de sécurité',
  post_critique: 'Phase post-critique'
};

export function derivePatientState(vitals, simFlags = {}) {
  if (simFlags.stoppedByEmergency || simFlags.inPls) return PATIENT_STATES.pls;
  if (simFlags.failedByTimeout) return PATIENT_STATES.cyanose;
  if (simFlags.alert5MinTriggered && vitals?.spo2 < 90) return PATIENT_STATES.cyanose;

  const cons = (vitals?.consciousness || '').toLowerCase();
  if (cons.includes('post-critique') || cons.includes('post critique') || cons.includes('récupération')) {
    return PATIENT_STATES.post_critique;
  }
  if (cons.includes('absence') || cons.includes('regard fixe') || cons.includes('déconnect')) {
    return PATIENT_STATES.absence;
  }
  if (
    cons.includes('crise') ||
    cons.includes('convuls') ||
    cons.includes('secousse') ||
    cons.includes('tonico') ||
    cons.includes('clonique') ||
    cons.includes('persistante')
  ) {
    return PATIENT_STATES.crise;
  }
  if (vitals?.spo2 != null && vitals.spo2 < 88) return PATIENT_STATES.cyanose;
  if (cons.includes('pls') || cons.includes('latéral')) return PATIENT_STATES.pls;

  return PATIENT_STATES.normal;
}

export function patientStateLabel(state) {
  return PATIENT_STATE_LABELS[state] || PATIENT_STATE_LABELS.normal;
}
