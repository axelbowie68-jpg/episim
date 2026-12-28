import React from 'react';

export default function StatsDashboard({ stats, activeChildId, childrenList, onResetStats }) {
  const formatDuration = (sec) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${mins}m ${String(rem).padStart(2, '0')}s`;
  };

  const totalAttempts = stats.successes + stats.failures + stats.emergencies;
  const successRate = totalAttempts > 0 ? Math.round((stats.successes / totalAttempts) * 100) : 0;
  const failureRate = totalAttempts > 0 ? Math.round((stats.failures / totalAttempts) * 100) : 0;
  const avgSec = totalAttempts > 0 ? Math.round(stats.totalTimeSec / totalAttempts) : 0;

  const childStats = stats.byChild?.[activeChildId] || {
    successes: 0,
    failures: 0,
    emergencies: 0,
    totalTimeSec: 0
  };
  const childAttempts = childStats.successes + childStats.failures + childStats.emergencies;
  const childRate = childAttempts > 0 ? Math.round((childStats.successes / childAttempts) * 100) : 0;

  const activeChildName =
    childrenList.find((c) => c.id === activeChildId)?.name || 'Enfant actif';

  return (
    <section className="builder-card">
      <div className="builder-header">
        <div>
          <h2>Statistiques de réussite, d'échec & temps consommé</h2>
          <p className="muted">
            Suivi global et par profil enfant (sauvegarde locale dans le navigateur).
          </p>
        </div>
        <button type="button" className="ghost-btn" onClick={onResetStats}>
          Réinitialiser les stats
        </button>
      </div>

      <div className="vitals-grid" style={{ marginTop: 14 }}>
        <div className="vital-box vital-fc">
          <span className="label">Réussites (global)</span>
          <span className="value">{stats.successes} <small>({successRate}%)</small></span>
        </div>
        <div className="vital-box" style={{ borderLeft: '3px solid var(--danger)' }}>
          <span className="label">Échecs (global)</span>
          <span className="value" style={{ color: 'var(--danger)' }}>{stats.failures} <small>({failureRate}%)</small></span>
        </div>
        <div className="vital-box vital-spo2">
          <span className="label">Temps consommé total</span>
          <span className="value" style={{ fontSize: '1.15rem' }}>{formatDuration(stats.totalTimeSec)}</span>
        </div>
        <div className="vital-box vital-fr">
          <span className="label">Temps moyen / scénario</span>
          <span className="value" style={{ fontSize: '1.15rem' }}>{formatDuration(avgSec)}</span>
        </div>
      </div>

      <div className="active-child-banner" style={{ marginTop: 8 }}>
        <span>
          Profil <strong>{activeChildName}</strong> : {childStats.successes} réussite(s), {childStats.failures} échec(s), {childStats.emergencies} arrêt(s) secours · Taux réussite : <strong>{childRate}%</strong> · Temps : <strong>{formatDuration(childStats.totalTimeSec)}</strong>
        </span>
      </div>

      {stats.runs.length > 0 && (
        <div className="custom-list">
          <h3>Historique des simulations ({stats.runs.length})</h3>
          <div className="norms-table-wrap">
            <table className="norms-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Scénario</th>
                  <th>Résultat</th>
                  <th>Temps</th>
                  <th>Score</th>
                </tr>
              </thead>
              <tbody>
                {stats.runs.slice(0, 20).map((r) => (
                  <tr key={r.id}>
                    <td>{r.date}</td>
                    <td>{r.title}</td>
                    <td>
                      <span className={`tag ${r.status === 'success' ? 'ok-tag' : r.status === 'failure' ? 'bad-tag' : 'warn-tag'}`}>
                        {r.status === 'success' ? 'Réussite' : r.status === 'failure' ? 'Échec' : 'Secours'}
                      </span>
                    </td>
                    <td>{formatDuration(r.durationSec)}</td>
                    <td>{r.score} pts</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
