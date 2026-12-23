# Épi'Sim — application web (version de travail)

Ce dossier contient une base de site web React responsive, destinée à fonctionner sur ordinateur, tablette et smartphone.

## Prérequis
- Node.js 20 ou version récente
- npm

## Lancer le site sur votre ordinateur
1. Décompresser le dossier.
2. Ouvrir un terminal dans le dossier `episim-web`.
3. Exécuter `npm install`.
4. Exécuter `npm run dev`.
5. Ouvrir l'adresse locale affichée dans le terminal (généralement http://localhost:5173).

## Construire la version de production
Exécuter `npm run build`. Le site compilé sera placé dans `dist/`.

## Mise en ligne
Le projet peut être déployé sur un hébergeur compatible avec Vite (par exemple Vercel ou Netlify) en important le dépôt GitHub. Commande de build : `npm run build`. Dossier publié : `dist`.

## État fonctionnel
- Accueil responsive.
- Sélection du parcours famille / professionnel.
- Catalogue de scénarios.
- Démonstration interactive de scénario sur les absences pour les deux parcours.
- Démonstration générique de gestes de protection pour le parcours famille.
- Progression XP locale au navigateur (localStorage), sans compte ni synchronisation.

## Important — validation médicale
Il s'agit d'un prototype technique et pédagogique. Les scénarios, réponses et explications ne constituent ni un protocole clinique ni un conseil médical. Avant toute diffusion, chaque contenu doit être revu, daté et validé par des professionnels compétents, notamment en neurologie pédiatrique et en médecine d'urgence. Les parcours famille et professionnel doivent rester distincts. Aucun dossier patient réel ni donnée de santé identifiable ne doit être saisi dans cette version.

## V2 — moniteur pédagogique
- Chronomètre de 60 secondes avec démarrage, pause, reprise et réinitialisation.
- Moniteur visuel FC / FR / SpO₂ / état observé.
- Séquence illustrative d'absence avec rupture de contact brève et constantes affichées stables.
- Marquage de l'observation par l'apprenant.
- Toutes les valeurs sont fictives et ne constituent pas des références cliniques.


## Version 3 — moniteur enrichi
- Ajout d'un tracé ECG purement illustratif et décoratif.
- Ajout d'une visualisation schématique de tendance FC/FR/SpO₂.
- Les tracés ne sont ni des signaux physiologiques mesurés ni des données cliniques interprétables.
