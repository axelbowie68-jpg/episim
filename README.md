# Épi'Sim V5

Simulateur pédagogique interactif sur l'épilepsie de l'enfant (Espace **Familles** et Espace **Professionnels**).

## Nouveautés V5
- **Création d'enfant fictif personnalisable** (`src/components/ChildBuilder.jsx`) : prénom, sexe, date de naissance avec calcul automatique de l'âge (`src/engine/childProfile.js`), poids estimé/saisi, contexte et antécédents (aucune donnée réelle identifiante).
- **Plan d'action adapté à la tranche d'âge** (`src/engine/actionPlan.js`) : nourrisson (< 1 an), jeune enfant (1–5 ans), enfant d'âge scolaire (6–11 ans), adolescent (12–17 ans), avec points de vigilance et appels d'urgence pédagogiques.
- **Moteur V4 conservé et enrichi** : scénarios à embranchements, constantes évolutives, courbe ECG illustrative et débriefing intégrant le plan d'action.

> **Avertissement** : outils exclusivement pédagogiques et illustratifs. Les plans d'action affichés ne remplacent pas un PAI, une ordonnance ni un protocole validé par un médecin.

## Déploiement sur GitHub + Vercel
1. Décompresse `episim-v5.zip`.
2. Envoie le **contenu du dossier** `episim-v5` à la racine de ton dépôt GitHub `episim`.
3. Clique sur **Commit changes** pour déclencher le redéploiement Vercel.
