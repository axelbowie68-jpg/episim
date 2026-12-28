import React, { useEffect, useState } from 'react';
import CrisisLog from './CrisisLog.jsx';
import MiniGames from './MiniGames.jsx';

const KEY = 'episim_crisis_log';

export function CrisisLogTab() {
  const [logs, setLogs] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
  });
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(logs)); }, [logs]);
  return <div className="v19"><CrisisLog logs={logs} onAdd={(e) => setLogs((p) => [e, ...p])} onDelete={(id) => setLogs((p) => p.filter((e) => e.id !== id))} /></div>;
}

export function GamesTab() {
  return <div className="v19"><MiniGames onScore={() => {}} /></div>;
}
