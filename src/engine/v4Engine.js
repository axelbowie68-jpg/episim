export function createInitialState(scenario, childProfile, options = {}) {
  const baseVitals = { ...scenario.initialVitals };
  if (childProfile?.ageInfo?.ageGroup === 'infant') {
    baseVitals.fc = Math.max(baseVitals.fc, 136);
    baseVitals.fr = Math.max(baseVitals.fr, 34);
  }
  return {
    scenario,
    childProfile,
    currentNodeId: scenario.startNodeId,
    vitals: baseVitals,
    history: [],
    vitalsTimeline: [{ t: 0, ...baseVitals }],
    score: 0,
    guidedMode: Boolean(options.guidedMode),
    stoppedByEmergency: false,
    emergencyOutcome: null
  };
}

export function getRecommendedChoiceIndex(node) {
  if (!node || !Array.isArray(node.choices) || node.choices.length === 0) return -1;
  const goodIdx = node.choices.findIndex((c) => c.quality === 'good');
  if (goodIdx >= 0) return goodIdx;
  let bestIdx = 0;
  let bestPts = -Infinity;
  node.choices.forEach((c, idx) => {
    const pts = c.points || 0;
    if (pts > bestPts) {
      bestPts = pts;
      bestIdx = idx;
    }
  });
  return bestIdx;
}

export function stepSimulation(state, choiceIndex, elapsedSec = 0) {
  const node = state.scenario.nodes[state.currentNodeId];
  if (!node || node.terminal) return state;

  const choice = node.choices[choiceIndex];
  if (!choice) return state;

  if (choice.triggersEmergencyStop) {
    return triggerEmergencyCall(state, elapsedSec, choice.feedback);
  }

  const delta = choice.delta || { fc: 0, fr: 0, spo2: 0 };
  const nextVitals = {
    fc: Math.max(40, Math.min(210, state.vitals.fc + (delta.fc || 0))),
    fr: Math.max(8, Math.min(65, state.vitals.fr + (delta.fr || 0))),
    spo2: Math.max(70, Math.min(100, state.vitals.spo2 + (delta.spo2 || 0))),
    consciousness: choice.consciousness || state.vitals.consciousness
  };

  return {
    ...state,
    currentNodeId: choice.nextNodeId,
    vitals: nextVitals,
    score: state.score + (choice.points || 0),
    vitalsTimeline: [...state.vitalsTimeline, { t: elapsedSec, ...nextVitals }],
    history: [
      ...state.history,
      {
        nodeId: state.currentNodeId,
        prompt: node.prompt,
        choiceLabel: choice.label,
        feedback: choice.feedback,
        quality: choice.quality || 'neutral',
        timeSec: elapsedSec
      }
    ]
  };
}

export function triggerEmergencyCall(state, elapsedSec = 0, customFeedback = null) {
  const isSevere = state.scenario.severity === 'severe' || state.scenario.severity === 'moderate';
  const quality = isSevere ? 'good' : 'neutral';
  const defaultFeedback = isSevere
    ? 'Appel direct au 15 / 112 : la simulation est stoppée pour laisser la prise en charge aux secours.'
    : 'Appel direct au 15 / 112 : simulation stoppée. Pour un épisode bref sans signe de gravité, une observation structurée et un avis médical suffisent souvent.';

  return {
    ...state,
    currentNodeId: '__emergency_stop__',
    stoppedByEmergency: true,
    emergencyOutcome: {
      summary: customFeedback || defaultFeedback,
      quality
    },
    score: state.score + (isSevere ? 60 : 20),
    history: [
      ...state.history,
      {
        nodeId: state.currentNodeId,
        prompt: 'Action directe',
        choiceLabel: 'Appeler directement les secours (15 / 112)',
        feedback: customFeedback || defaultFeedback,
        quality,
        timeSec: elapsedSec
      }
    ]
  };
}

export function triggerDoNothing(state, elapsedSec = 0) {
  const node = state.scenario.nodes[state.currentNodeId];
  if (!node || node.terminal || state.stoppedByEmergency) return state;

  const isSevere = state.scenario.severity === 'severe';
  const nextVitals = {
    fc: Math.min(210, state.vitals.fc + (isSevere ? 12 : 2)),
    fr: Math.max(8, state.vitals.fr - (isSevere ? 3 : 0)),
    spo2: Math.max(70, Math.min(100, state.vitals.spo2 - (isSevere ? 5 : 0))),
    consciousness: state.vitals.consciousness
  };

  const feedback =
    state.scenario.severity === 'mild'
      ? "Ne rien faire physiquement et observer calmement peut être adapté lors d'un épisode bref — pense quand même à chronométrer et noter l'épisode."
      : "Ne rien faire laisse la situation évoluer sans sécurisation ni surveillance : les constantes peuvent se dégrader.";

  const nextNodeId = node.choices?.[0]?.nextNodeId || state.currentNodeId;

  return {
    ...state,
    currentNodeId: nextNodeId,
    vitals: nextVitals,
    score: state.score + (state.scenario.severity === 'mild' ? 20 : -10),
    vitalsTimeline: [...state.vitalsTimeline, { t: elapsedSec, ...nextVitals }],
    history: [
      ...state.history,
      {
        nodeId: state.currentNodeId,
        prompt: node.prompt,
        choiceLabel: 'Ne rien faire (laisser évoluer)',
        feedback,
        quality: state.scenario.severity === 'mild' ? 'neutral' : 'bad',
        timeSec: elapsedSec
      }
    ]
  };
}
