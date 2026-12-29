// src/components/TreatmentWaitPanel.jsx - Composant prêt à intégrer dans Epi'Sim 1.12
import React, { useState } from "react";
import { t } from "../i18n112";
import { formatSimTime24, createTreatmentWaitEvent } from "../engine/simClock";

export default function TreatmentWaitPanel({
  lang = "fr",
  simMinutes = 870, // 14:30 par défaut
  onAdvanceSimMinutes,
  onLogTreatment
}) {
  const [activeWait, setActiveWait] = useState(null);
  const [lastCompleted, setLastCompleted] = useState(null);

  const handleAdminister = () => {
    const evt = createTreatmentWaitEvent(simMinutes);
    setActiveWait(evt);
    setLastCompleted(null);
    if (onLogTreatment) onLogTreatment(evt);
  };

  const handleCompleteWait = () => {
    if (!activeWait) return;
    if (onAdvanceSimMinutes) {
      onAdvanceSimMinutes(activeWait.nextCheckMinutes);
    }
    setLastCompleted({ ...activeWait, completed: true });
    setActiveWait(null);
  };

  return (
    <div style={{ padding: "12px", border: "1px solid #cbd5e1", borderRadius: "10px" }}>
      <div style={{ marginBottom: "8px", fontWeight: "bold" }}>
        {t("simClockLabel", lang)} : {formatSimTime24(simMinutes)}
      </div>

      {!activeWait ? (
        <button onClick={handleAdminister} style={{ padding: "8px 14px", cursor: "pointer" }}>
          {t("administerBtn", lang)}
        </button>
      ) : (
        <div>
          <p>
            {t("waitingBanner", lang, {
              min: activeWait.waitMinutes,
              time: activeWait.nextCheckAt
            })}
          </p>
          <button onClick={handleCompleteWait} style={{ padding: "6px 12px", cursor: "pointer" }}>
            {t("skipWaitBtn", lang)}
          </button>
        </div>
      )}

      {lastCompleted && (
        <p style={{ marginTop: "8px", color: "#0f766e" }}>
          {t("waitDone", lang, { time: lastCompleted.nextCheckAt })}
        </p>
      )}
    </div>
  );
}
