# Épi'Sim V7

Simulateur pédagogique interactif sur l'épilepsie de l'enfant (Espace **Familles** et Espace **Professionnels**).

## Nouveautés V7
- **Nouvelle catégorie « Scénarios spéciaux »** (`src/data/scenarios.js`) regroupant les 12 types de crises demandés :
  1. Tonique
  2. Clonique
  3. Myoclonique
  4. Atonique
  5. Myoclonique-atone
  6. Tonico-clonique-myoclonique
  7. Spasmes épileptiques
  8. Absence typique
  9. Absence atypique
  10. Absence myoclonique
  11. Myoclonie palpébrale
  12. Crise motrice ou non motrice non classée
- **Mode « Scénario guidé par l'app »** : disponible pour tous les scénarios (et dans la barre d'action rapide en simulation) : met en évidence l'étape recommandée par l'application, affiche un bandeau de guidage pas à pas et propose un bouton **« Appliquer le conseil de l'app »**.
- **Conservation de tout le socle V6** : progression par niveaux et XP, actions rapides permanentes (**Ne rien faire** / **Appeler les secours 15 / 112 — Stopper**), profils enfants fictifs, plan d'action adapté à l'âge et créateur de scénarios.

> **Avertissement** : outil exclusivement pédagogique et illustratif. Aucune donnée réelle identifiante n'est collectée, et les scénarios/plans d'action ne remplacent pas un avis médical ni un protocole validé.

## Déploiement sur GitHub + Vercel
1. Décompresse `episim-v7.zip`.
2. Remplace le contenu de ton dépôt GitHub `episim` par les fichiers contenus dans `episim-v7`.
3. Clique sur **Commit changes** pour déclencher le redéploiement Vercel.
