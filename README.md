# Épi'Sim V4

Simulateur pédagogique interactif sur l'épilepsie de l'enfant (Espace **Familles** et Espace **Professionnels**).

## Nouveautés V4
- **Moteur de scénarios à embranchements** (`src/engine/v4Engine.js`) : chaque choix modifie la suite de la situation, les constantes (FC, FR, SpO2, conscience) et le débriefing.
- **Moniteur dynamique** (`src/components/Monitor.jsx`) : chronomètre, constantes évolutives et courbe ECG illustrative animée.
- **Progression locale** : XP et badges sauvegardés dans `localStorage`.

> **Avertissement** : les valeurs et courbes sont purement illustratives et pédagogiques. Ce projet est un prototype de formation et ne remplace pas un avis médical ni un protocole validé.

## Déploiement sur GitHub + Vercel
1. Décompresse ce fichier ZIP.
2. Envoie le **contenu du dossier** (`package.json`, `index.html`, `vite.config.js`, `README.md`, `src/`) à la racine de ton dépôt GitHub `episim`.
3. Clique sur **Commit changes**. Vercel redéploiera automatiquement le site.
