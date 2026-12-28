import { QUESTIONS, EXTRA, TRAPS } from '../data/questions12.js';

const KEY = 'episim_attempts_v12';
const MAX = 3;
const COOLDOWN = 30 * 60 * 1000;
/** Après lecture de la fiche réflexe, cooldown réduit à 2 minutes. */
const COOLDOWN_AFTER_REFLEX = 2 * 60 * 1000;

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
};

const save = (map) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(map));
  } catch {
    /* stockage indisponible */
  }
};

export function getLock(id, now = Date.now()) {
  const e = load()[id];
  if (!e) return { count: 0, remainingMs: 0, reflexRead: false };
  if (e.until && e.until <= now) {
    const map = load();
    delete map[id];
    save(map);
    return { count: 0, remainingMs: 0, reflexRead: false };
  }
  return {
    count: e.count || 0,
    remainingMs: e.until ? Math.max(0, e.until - now) : 0,
    reflexRead: Boolean(e.reflexRead)
  };
}

export function registerAttempt(id, used = []) {
  const map = load();
  const prev = getLock(id);
  const seen = prev.count ? map[id]?.seen || [] : [];
  const count = prev.count + 1;
  map[id] = {
    count,
    seen: [...seen, ...used],
    until: count >= MAX ? Date.now() + COOLDOWN : null,
    reflexRead: false
  };
  save(map);
}

/**
 * Lecture de la fiche réflexe : réduit le blocage à 2 min (ou débloque si déjà < 2 min).
 */
export function unlockViaReflex(id, now = Date.now()) {
  const map = load();
  const e = map[id];
  if (!e || !e.until || e.until <= now) {
    return getLock(id, now);
  }
  const reducedUntil = Math.min(e.until, now + COOLDOWN_AFTER_REFLEX);
  map[id] = { ...e, until: reducedUntil, reflexRead: true };
  save(map);
  return getLock(id, now);
}

export const formatTime = (ms) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`;
};

const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);

export function buildVariant(scenario) {
  const n = getLock(scenario.id).count;
  const seen = n ? load()[scenario.id]?.seen || [] : [];
  const bank = [QUESTIONS[scenario.id], ...(EXTRA[scenario.id] || [])].filter(Boolean);
  const mine = EXTRA[scenario.id] ? bank.slice((n % 3) * 2, (n % 3) * 2 + 2) : n === 0 ? bank : [];
  const used = shuffle(TRAPS.map((_, i) => i).filter((i) => !seen.includes(i))).slice(
    0,
    EXTRA[scenario.id] || mine.length ? 1 : 2
  );
  const picks = [...mine, ...used.map((i) => TRAPS[i])];

  const nodes = {};
  Object.entries(scenario.nodes).forEach(([id, node]) => {
    nodes[id] = node.choices ? { ...node, choices: shuffle(node.choices) } : node;
  });
  const steps = Object.keys(nodes).filter((id) => nodes[id].choices);
  let startNodeId = scenario.startNodeId;

  picks.forEach(([prompt, good, bad, why], i) => {
    const qid = `q12_${i}`;
    const target = i < mine.length ? scenario.startNodeId : shuffle(steps)[0];
    Object.keys(nodes).forEach((id) => {
      if (!nodes[id].choices) return;
      nodes[id] = {
        ...nodes[id],
        choices: nodes[id].choices.map((c) => (c.nextNodeId === target ? { ...c, nextNodeId: qid } : c))
      };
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
