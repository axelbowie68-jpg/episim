# Épi'Sim V9.1

Version complète **V9.1** du simulateur pédagogique interactif sur l'épilepsie de l'enfant (Espace **Familles** et Espace **Professionnels**).

## Nouveautés V9.1
- **Énoncés de scénarios réécrits** : formulations cliniques et immersives dynamiques (`{name}`, `{ageLabel}`, `{weightKg}`, `{context}`) au lieu de phrases figées.
- **Scénarios complets avec questions enchaînées** : chaque scénario standard et spécial inclut désormais un parcours en plusieurs étapes couvrant la sécurisation, l'observation/bilan, la phase post-critique et la conduite d'alerte.
- **Correction de `src/components/ChildBuilder.jsx`** : suppression du bloc JSX dupliqué et correction des guillemets autour de `Épi'Sim V9.1`.
- **Conservation intégrale du socle V8** :
  - Création de l'enfant fictif avant de démarrer
  - Normes médicales pédiatriques selon l'âge (`src/data/medicalGuides.js`)
  - Plan RCP et Plan PLS adaptés à la tranche d'âge
  - Onglet **Donner un avis** sauvegardé localement (`localStorage`)
  - Parcours progressif **Niveaux 1 à 4** avec XP et **Mode test (tout débloquer)**
  - Onglet **Scénarios spéciaux (12)**
  - **Mode guidé** et actions rapides (**Ne rien faire** / **Appeler les secours 15 / 112 — Stopper**)
  - Créateur de scénarios personnalisés et sauvegarde multi-enfants

## Déploiement sur GitHub + Vercel
1. Décompresse `EpiSim-V9.1-complet.zip`.
2. Remplace le contenu de ton dépôt GitHub `episim` par les fichiers du dossier `episim-v9.1`.
3. Clique sur **Commit changes** : Vercel redéploiera automatiquement le site.
