import React from 'react';
import { ALERT_5MIN_SEC, FAIL_10MIN_SEC } from '../engine/v4Engine.js';
import { patientStateLabel } from '../engine/patientState.js';

export default function Monitor({
  vitals,
  elapsedSec,
  isRunning,
  timeScale = 1,
  onTimeScaleChange,
  patientState = 'normal',
  onGiveRescue
}) {
  const formatTime = (s) => {
    const mins = String(Math.floor(s / 60)).padStart(2, '0');
    const secs = String(s % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const remainingToFail = Math.max(0, FAIL_10MIN_SEC - elapsedSec);
  const remainingToAlert = Math.max(0, ALERT_5MIN_SEC - elapsedSec);
  const isAlert = elapsedSec >= ALERT_5MIN_SEC;

  return (
    <div className={`monitor-card ${isAlert ? 'monitor-alert' : ''}`}>
      <div className="monitor-header">
        <span>
          Moniteur · Alerte 05:00 · Échec 10:00 (reste {formatTime(remainingToFail)})
        </span>
        <span className="timer">{formatTime(elapsedSec)}</span>
      </div>

      <div className="chrono-controls">
        <span className="muted">Vitesse simulation :</span>
        {[1, 5, 10].map((s) => (
          <button
            key={s}
            type="button"
            className={`speed-btn ${timeScale === s ? 'active' : ''}`}
            onClick={() => onTimeScaleChange?.(s)}
          >
            ×{s}
          </button>
        ))}
        {!isAlert && (
          <span className="muted chrono-hint">Prochaine alerte dans {formatTime(remainingToAlert)}</span>
        )}
        {typeof onGiveRescue === 'function' && (
          <button type="button" className="rescue-btn" onClick={onGiveRescue}>
            Donner traitement de secours (selon poids)
          </button>
        )}
      </div>

      <div className="patient-state-row">
        <span className="label">État patient</span>
        <span className={`patient-state-pill state-${patientState}`}>{patientStateLabel(patientState)}</span>
      </div>

      <div className="vitals-grid">
        <div className="vital-box vital-fc">
          <span className="label">FC (BPM)</span>
          <span className="value">
            {vitals.fc} <small>bpm</small>
          </span>
        </div>
        <div className="vital-box vital-fr">
          <span className="label">Respiration (FR)</span>
          <span className="value">
            {vitals.fr} <small>/min</small>
          </span>
        </div>
        <div className="vital-box vital-spo2">
          <span className="label">SpO₂</span>
          <span className="value">
            {vitals.spo2} <small>%</small>
          </span>
        </div>
        <div className="vital-box vital-cons">
          <span className="label">Conscience</span>
          <span className="value small-text">{vitals.consciousness}</span>
        </div>
      </div>

      <div className="ecg-container">
        <svg viewBox="0 0 400 70" className={`ecg-svg ${isRunning ? 'animate' : ''}`}>
          <polyline
            fill="none"
            stroke={isAlert ? '#f87171' : '#34d399'}
            strokeWidth="2.5"
            points="0,40 35,40 45,32 55,40 70,40 78,48 88,10 98,58 106,40 130,40 142,30 154,40 200,40 235,40 245,32 255,40 270,40 278,48 288,10 298,58 306,40 330,40 342,30 354,40 400,40"
          />
        </svg>
      </div>
    </div>
  );
}
