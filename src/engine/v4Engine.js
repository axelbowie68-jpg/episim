export function createInitialState(scenario) {
  return {
    scenario,
    currentNodeId: scenario.startNodeId,
    vitals: { ...scenario.initialVitals },
    history: [],
    vitalsTimeline: [{ t: 0, ...scenario.initialVitals }],
    score: 0
  };
}

export function stepSimulation(state, choiceIndex, elapsedSec = 0) {
  const node = state.scenario.nodes[state.currentNodeId];
  if (!node || node.terminal) return state;

  const choice = node.choices[choiceIndex];
  if (!choice) return state;

  const delta = choice.delta || { fc: 0, fr: 0, spo2: 0 };
  const nextVitals = {
    fc: Math.max(40, Math.min(200, state.vitals.fc + (delta.fc || 0))),
    fr: Math.max(8, Math.min(60, state.vitals.fr + (delta.fr || 0))),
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
