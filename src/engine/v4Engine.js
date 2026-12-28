export const ALERT_5MIN_SEC = 300;
export const FAIL_10MIN_SEC = 600;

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
    vitalsTimeline: [{ t: 0, ...baseVitals, decision: 'Début', quality: 'neutral' }],
    score: 0,
    guidedMode: Boolean(options.guidedMode),
    stoppedByEmergency: false,
    failedByTimeout: false,
    alert5MinTriggered: false,
    outcomeStatus: null, // 'success' | 'failure' | 'emergency'
    emergencyOutcome: null,
    lastStepTimeSec: 0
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

export function applyElapsedTick(state, elapsedSec) {
  if (!state || state.stoppedByEmergency || state.failedByTimeout) return state;
  const node = state.scenario.nodes[state.currentNodeId];
  if (!node || node.terminal) return state;

  let next = state;
  if (elapsedSec >= ALERT_5MIN_SEC && !state.alert5MinTriggered) {
    const alertVitals = {
      fc: Math.min(210, state.vitals.fc + 10),
      fr: Math.min(65, state.vitals.fr + 4),
      spo2: Math.max(75, state.vitals.spo2 - 4),
      consciousness: 'Crise persistante (> 5 min)'
    };
    next = {
      ...next,
      alert5MinTriggered: true,
      vitals: alertVitals,
      vitalsTimeline: [
        ...next.vitalsTimeline,
        {
          t: elapsedSec,
          ...alertVitals,
          decision: 'ALERTE 5 MIN — Appel 15/112 requis',
          quality: 'bad'
        }
      ],
      history: [
        ...next.history,
        {
          nodeId: '__alert_5min__',
          prompt: 'Seuil 5 minutes atteint',
          choiceLabel: 'Alerte d’urgence (5 min)',
          feedback: 'Crise convulsive persistante à 5 minutes : alerte d’urgence 15 / 112 déclenchée.',
          quality: 'bad',
          timeSec: elapsedSec,
          spentSec: 0
        }
      ]
    };
  }

  if (elapsedSec >= FAIL_10MIN_SEC) {
    const failVitals = {
      fc: Math.min(210, next.vitals.fc + 14),
      fr: Math.max(8, next.vitals.fr - 6),
      spo2: Math.max(70, next.vitals.spo2 - 8),
      consciousness: 'Échec critique (10 min)'
    };
    return {
      ...next,
      currentNodeId: '__timeout_fail_10min__',
      failedByTimeout: true,
      outcomeStatus: 'failure',
      vitals: failVitals,
      score: next.score - 40,
      vitalsTimeline: [
        ...next.vitalsTimeline,
        {
          t: elapsedSec,
          ...failVitals,
          decision: 'ÉCHEC 10 MIN — Crise persistante',
          quality: 'bad'
        }
      ],
      history: [
        ...next.history,
        {
          nodeId: '__timeout_fail_10min__',
          prompt: 'Seuil 10 minutes atteint',
          choiceLabel: 'Échec (10 min)',
          feedback: 'La crise convulsive a persisté 10 minutes sans résolution : échec de la simulation.',
          quality: 'bad',
          timeSec: elapsedSec,
          spentSec: Math.max(0, elapsedSec - next.lastStepTimeSec)
        }
      ]
    };
  }

  return next;
}

export function stepSimulation(state, choiceIndex, elapsedSec = 0) {
  const node = state.scenario.nodes[state.currentNodeId];
  if (!node || node.terminal || state.stoppedByEmergency || state.failedByTimeout) return state;

  const choice = node.choices[choiceIndex];
  if (!choice) return state;

  const spentSec = Math.max(0, elapsedSec - state.lastStepTimeSec);

  if (choice.triggersEmergencyStop) {
    return triggerEmergencyCall(state, elapsedSec, choice.feedback, spentSec);
  }

  const delta = choice.delta || { fc: 0, fr: 0, spo2: 0 };
  const nextVitals = {
    fc: Math.max(40, Math.min(210, state.vitals.fc + (delta.fc || 0))),
    fr: Math.max(8, Math.min(65, state.vitals.fr + (delta.fr || 0))),
    spo2: Math.max(70, Math.min(100, state.vitals.spo2 + (delta.spo2 || 0))),
    consciousness: choice.consciousness || state.vitals.consciousness
  };

  const nextNode = state.scenario.nodes[choice.nextNodeId];
  const isTerminal = Boolean(nextNode?.terminal);
  const outcomeStatus = isTerminal
    ? choice.quality === 'bad' || choice.nextNodeId === 'end_warn'
      ? 'failure'
      : 'success'
    : null;

  return {
    ...state,
    currentNodeId: choice.nextNodeId,
    vitals: nextVitals,
    lastStepTimeSec: elapsedSec,
    outcomeStatus,
    score: state.score + (choice.points || 0),
    vitalsTimeline: [
      ...state.vitalsTimeline,
      {
        t: elapsedSec,
        ...nextVitals,
        decision: choice.label,
        quality: choice.quality || 'neutral'
      }
    ],
    history: [
      ...state.history,
      {
        nodeId: state.currentNodeId,
        prompt: node.prompt,
        choiceLabel: choice.label,
        feedback: choice.feedback,
        quality: choice.quality || 'neutral',
        timeSec: elapsedSec,
        spentSec
      }
    ]
  };
}

export function triggerEmergencyCall(state, elapsedSec = 0, customFeedback = null, spentSec = null) {
  const isSevere = state.scenario.severity === 'severe' || state.scenario.severity === 'moderate';
  const quality = isSevere ? 'good' : 'neutral';
  const defaultFeedback = isSevere
    ? 'Appel direct au 15 / 112 : la simulation est stoppée pour laisser la prise en charge aux secours.'
    : 'Appel direct au 15 / 112 : simulation stoppée. Pour un épisode bref sans signe de gravité, un avis médical suffit souvent.';

  const computedSpent = spentSec !== null ? spentSec : Math.max(0, elapsedSec - state.lastStepTimeSec);

  return {
    ...state,
    currentNodeId: '__emergency_stop__',
    stoppedByEmergency: true,
    outcomeStatus: isSevere ? 'success' : 'emergency',
    emergencyOutcome: {
      summary: customFeedback || defaultFeedback,
      quality
    },
    score: state.score + (isSevere ? 60 : 20),
    vitalsTimeline: [
      ...state.vitalsTimeline,
      {
        t: elapsedSec,
        ...state.vitals,
        decision: 'Appel secours (15 / 112) — Stop',
        quality
      }
    ],
    history: [
      ...state.history,
      {
        nodeId: state.currentNodeId,
        prompt: 'Action directe',
        choiceLabel: 'Appeler directement les secours (15 / 112)',
        feedback: customFeedback || defaultFeedback,
        quality,
        timeSec: elapsedSec,
        spentSec: computedSpent
      }
    ]
  };
}

export function triggerDoNothing(state, elapsedSec = 0) {
  const node = state.scenario.nodes[state.currentNodeId];
  if (!node || node.terminal || state.stoppedByEmergency || state.failedByTimeout) return state;

  const isSevere = state.scenario.severity === 'severe';
  const spentSec = Math.max(0, elapsedSec - state.lastStepTimeSec);
  const nextVitals = {
    fc: Math.min(210, state.vitals.fc + (isSevere ? 12 : 2)),
    fr: Math.max(8, state.vitals.fr - (isSevere ? 3 : 0)),
    spo2: Math.max(70, Math.min(100, state.vitals.spo2 - (isSevere ? 5 : 0))),
    consciousness: state.vitals.consciousness
  };

  const feedback =
    state.scenario.severity === 'mild'
      ? "Ne rien faire physiquement et observer calmement peut être adapté lors d'un épisode bref — pense quand même à chronométrer."
      : "Ne rien faire laisse la situation évoluer sans sécurisation ni surveillance : les constantes peuvent se dégrader.";

  const nextNodeId = node.choices?.[0]?.nextNodeId || state.currentNodeId;
  const nextNode = state.scenario.nodes[nextNodeId];
  const isTerminal = Boolean(nextNode?.terminal);

  return {
    ...state,
    currentNodeId: nextNodeId,
    vitals: nextVitals,
    lastStepTimeSec: elapsedSec,
    outcomeStatus: isTerminal ? (state.scenario.severity === 'mild' ? 'success' : 'failure') : null,
    score: state.score + (state.scenario.severity === 'mild' ? 20 : -10),
    vitalsTimeline: [
      ...state.vitalsTimeline,
      {
        t: elapsedSec,
        ...nextVitals,
        decision: 'Ne rien faire',
        quality: state.scenario.severity === 'mild' ? 'neutral' : 'bad'
      }
    ],
    history: [
      ...state.history,
      {
        nodeId: state.currentNodeId,
        prompt: node.prompt,
        choiceLabel: 'Ne rien faire (laisser évoluer)',
        feedback,
        quality: state.scenario.severity === 'mild' ? 'neutral' : 'bad',
        timeSec: elapsedSec,
        spentSec
      }
    ]
  };
}
