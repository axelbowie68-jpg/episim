import { QUESTIONS, TRAPS } from '../data/questions12.js';

const KEY = 'episim_attempts_v12';
const MAX = 3;
const COOLDOWN = 30 * 60 * 1000;

const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
};

export function getLock(id, now = Date.now()) {
  const e = load()[id];
  if (!e || (e.until && e.until <= now)) return { count: 0, remainingMs: 0 };
  return { count: e.count, remainingMs: e.until ? e.until - now : 0 };
}

export function registerAttempt(id, used = []) {
  const map = load();
  const { count: previous } = getLock(id);
  const seen = previous ? map[id]?.seen || [] : [];
  const count = previous + 1;
  map[id] = { count, seen: [...seen, ...used], until: count >= MAX ? Date.now() + COOLDOWN : null };
  try { localStorage.setItem(KEY, JSON.stringify(map)); } catch { /* stockage indisponible */ }
}

export const formatTime = (ms) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`;
};

const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);

// Essai 1 : la question propre au scénario + 1 piège. Essais 2 et 3 : 2 pièges jamais vus.
export function buildVariant(scenario) {
  const n = getLock(scenario.id).count;
  const seen = n ? load()[scenario.id]?.seen || [] : [];
  const own = n === 0 ? QUESTIONS[scenario.id] : null;
  const used = shuffle(TRAPS.map((_, i) => i).filter((i) => !seen.includes(i))).slice(0, own ? 1 : 2);
  const picks = shuffle([...(own ? [own] : []), ...used.map((i) => TRAPS[i])]);

  const nodes = {};
  Object.entries(scenario.nodes).forEach(([id, node]) => {
    nodes[id] = node.choices ? { ...node, choices: shuffle(node.choices) } : node;
  });
  const steps = Object.keys(nodes).filter((id) => nodes[id].choices);
  let startNodeId = scenario.startNodeId;

  // Chaque question est glissée avant une étape tirée au hasard
  picks.forEach(([prompt, good, bad, why], i) => {
    const qid = `q12_${i}`;
    const target = shuffle(steps)[0];
    Object.keys(nodes).forEach((id) => {
      if (!nodes[id].choices) return;
      nodes[id] = { ...nodes[id], choices: nodes[id].choices.map((c) => (c.nextNodeId === target ? { ...c, nextNodeId: qid } : c)) };
    });
    if (startNodeId === target) startNodeId = qid;
    nodes[qid] = {
      prompt,
      choices: shuffle([
        { label: good, nextNodeId: target, points: 20, quality: 'good', feedback: why },
        { label: bad, nextNodeId: target, points: -10, quality: 'bad', feedback: `Piège. ${why}` }
      ])
    };
  });
  return { ...scenario, startNodeId, nodes, used };
}
