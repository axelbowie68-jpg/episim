export function simulateVitals(scenario, level = 1) {
  const lvl = Math.max(1, Math.min(99, Number(level) || 1));
  const pressure = 1 + (lvl - 1) * 0.004;
  const points = [];
  for (let t = 0; t <= 6; t++) {
    const wave = Math.sin(t * 0.9);
    points.push({
      label: `${t} min`,
      hr: Math.round(scenario.baseHr * pressure + wave * 6 - t * 3),
      spo2: Math.max(85, Math.min(99, Math.round(scenario.baseSpo2 + t * 0.8 - (lvl > 70 ? 2 : 0))))
    });
  }
  return points;
}
