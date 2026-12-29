# Épi'Sim 1.10

Basé sur votre archive **EpiSim-1.9-corrige.zip** avec les nouveautés de la version **1.10** :

- **Bouton de langue FR / EN** (`🌐 English (EN)` / `Français (FR)`) dans le bandeau supérieur (`src/i18n.js` + `src/components/QuickToolbar.jsx`).
- **Ajouter à la page d'accueil / écran d'accueil** (`🏠 Ajouter à l'accueil`) avec `public/manifest.webmanifest`, `public/icon.svg` et support `beforeinstallprompt`.
- **Symptôme complémentaire** ajouté dans `SymptomCheck.jsx` : *« Perte de contrôle de la vessie ou des intestins »* (*« Loss of bladder or bowel control »* en anglais).
- **Nouveaux scénarios 1.10** ajoutés dans `src/data/scenarios.js` (*Crise dans une salle de cinéma* et *Crise au centre commercial*).

## Démarrage
```bash
npm install
npm run dev
```
