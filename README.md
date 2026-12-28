# Épi'Sim 1.5 Alpha

Simulateur pédagogique d’épilepsie de l’enfant — **version Alpha**.

## Nouveautés 1.5 Alpha

- **Chronomètre accélérable** : boutons `×1` / `×5` / `×10` pendant la simulation pour atteindre le seuil 5 min sans attendre en temps réel.
- **Traitement de secours selon le poids** : bouton sur le moniteur (dose pédagogique midazolam buccal adaptée au poids de l’enfant actif).
- **Mini-jeu « Appel au 15 / 112 (/ 144) »** : en fin de crise prolongée / première crise / appel secours, structurer l’appel (âge-poids → durée → antécédents → traitement → respiration).
- **Retours différenciés Familles / Professionnels** : tips de débriefing adaptés (PAI & isolement côté Pro ; sécurisation, film de crise, calme côté Familles).
- **État patient propre** (`normal | absence | crise | cyanose | pls | post_critique`) — base architecture pour la future 2.0.
- **Blocage 30 min assoupli** : lecture de la « fiche réflexe » réduit le cooldown à 2 minutes.
- **Onglet Avis** aligné (titre 1.5 Alpha + catégories à jour).

## Installation

```bash
unzip EpiSim-1.5-alpha-complet.zip
cd episim-1.5-alpha
npm install
npm run dev
```

## Avertissement

Outil de **simulation / formation** uniquement. En cas de crise réelle, appelez le **15** ou le **112**.
