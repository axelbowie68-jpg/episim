# Épi'Sim V8 — Alpha 1.0

Première version **Alpha 1.0** du simulateur pédagogique interactif sur l'épilepsie de l'enfant (Espace **Familles** et Espace **Professionnels**).

## Nouveautés V8 (Alpha 1.0)
- **Création de l'enfant avant de commencer** : un écran d'accueil guidé permet de créer et valider le profil fictif de l'enfant (prénom, sexe, date de naissance, poids estimé, contexte, épilepsie connue) avant d'entrer dans le simulateur.
- **Normes médicales pédiatriques selon l'âge** (`src/data/medicalGuides.js`) : repères indicatifs de fréquence cardiaque (FC), fréquence respiratoire (FR), SpO₂ et estimation pondérale adaptés automatiquement à la tranche d'âge de l'enfant actif.
- **Plan RCP (Réanimation Cardio-Pulmonaire)** : étapes détaillées selon l'âge (nourrisson < 1 an, enfant 1–11 ans, adolescent 12–17 ans) — appel 15/112, insufflations initiales, compressions thoraciques.
- **Plan PLS (Position Latérale de Sécurité)** : étapes illustrées par texte et points de vigilance respiratoires adaptés à la tranche d'âge.
- **Donner un avis sur l'app** : nouvel onglet permettant de noter l'application (1 à 5 étoiles), laisser un commentaire et consulter/supprimer ses avis sauvegardés en local (`localStorage`).
- **Conservation intégrale du socle V7** :
  - Parcours progressif **Niveaux 1 à 4** avec système d'XP et **Mode test (tout débloquer)**
  - Onglet **Scénarios spéciaux (12)** (Tonique, Clonique, Myoclonique, Atonique, Myoclonique-atone, Tonico-clonique-myoclonique, Spasmes épileptiques, Absence typique, Absence atypique, Absence myoclonique, Myoclonie palpébrale, Crise motrice ou non motrice non classée)
  - **Mode guidé intégralement par l'app**
  - Actions rapides permanentes en simulation (**Ne rien faire** / **Appeler les secours 15 / 112 — Stopper**)
  - Créateur de scénarios personnalisés et sauvegarde multi-enfants

> **Avertissement** : outil exclusivement pédagogique et illustratif. Aucune donnée réelle identifiante n'est collectée, et les normes, plans RCP/PLS ou scénarios ne remplacent pas une formation aux premiers secours certifiée ni un avis médical.

## Déploiement sur GitHub + Vercel
1. Décompresse `episim-v8-alpha1.zip`.
2. Remplace le contenu de ton dépôt GitHub `episim` par les fichiers du dossier `episim-v8-alpha1`.
3. Clique sur **Commit changes** : Vercel redéploiera automatiquement le site.
