# Épi'Sim V6

Simulateur pédagogique interactif sur l'épilepsie de l'enfant (Espace **Familles** et Espace **Professionnels**).

## Nouveautés V6
- **Catalogue progressif classé par niveau et XP** (`src/data/scenarios.js`) : de l'absence (Niveau 1) à la crise tonico-clonique sévère / état de mal épileptique (Niveau 4), avec déblocage selon l'XP accumulée.
- **Actions rapides permanentes en simulation** :
  - **Ne rien faire (observer / attendre)** : fait évoluer la simulation ou passer vers une branche de conséquence.
  - **Appeler directement les secours (15 / 112)** : stoppe immédiatement la simulation et ouvre un débriefing dédié selon la situation.
- **Conservation de tout le socle V5.2** : menu par onglets, création et sauvegarde de plusieurs enfants fictifs, calcul d'âge par date de naissance, plan d'action adapté à l'âge et créateur de scénarios.

> **Avertissement** : outil exclusivement pédagogique et illustratif. Aucune donnée réelle identifiante n'est collectée, et les scénarios/plans d'action ne remplacent pas un avis médical ni un protocole validé.

## Déploiement sur GitHub + Vercel
1. Décompresse `episim-v6.zip`.
2. Remplace le contenu de ton dépôt GitHub `episim` par les fichiers contenus dans `episim-v6`.
3. Clique sur **Commit changes** pour déclencher le redéploiement Vercel.
