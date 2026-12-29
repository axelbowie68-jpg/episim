# Épi'Sim 1.12 — Patch d'intégration (FR/EN, 3 scénarios, horloge fictive 24h & attente 5–10 min)

Comme le contenu réel de `EpiSim-1.11-complet.zip` n'était pas accessible, cette archive contient les modules **1.12** prêts à être ajoutés/fusionnés dans ton dossier `episim-1.11/` :

1. `src/i18n.js` — Dictionnaires complets `fr` / `en` + helpers `t()` et `tField()`.
2. `src/engine/simClock.js` — Horloge fictive en format 24h (`formatSimTime24`) et génération d'attente automatique entre 5 et 10 minutes (`createTreatmentWaitEvent`).
3. `src/data/scenarios112.js` — Les 3 nouveaux scénarios bilingues prêts à être fusionnés dans `src/data/scenarios.js`.
4. `src/components/TreatmentWaitPanel.jsx` — Composant React gérant l'administration du traitement, l'affichage de l'attente (5–10 min) et l'avancement de l'heure fictive 24h.

## Intégration rapide dans `App.jsx`
- Importe `scenarios112` dans `src/data/scenarios.js` et ajoute `...scenarios112` au tableau exporté.
- Ajoute un état `const [lang, setLang] = useState("fr");` et `const [simMinutes, setSimMinutes] = useState(870);` (`14:30`).
- Intègre `<TreatmentWaitPanel lang={lang} simMinutes={simMinutes} onAdvanceSimMinutes={setSimMinutes} onLogTreatment={...} />` dans `Treatments.jsx` ou `Monitor.jsx`.
