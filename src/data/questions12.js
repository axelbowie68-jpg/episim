// id : [question, bonne réponse, réponse piège, explication]
export const QUESTIONS = {
  'absence-lvl1': ['Que noter après cet épisode ?', 'Heure, durée et ce que faisait l’enfant', 'Rien, c’était de la rêverie', 'Ces notes aident le médecin.'],
  'absence-pro-lvl1': ['Comment distinguer une absence d’une simple distraction ?', 'Elle ne s’interrompt pas quand on appelle ou touche l’enfant', 'Elle s’arrête dès qu’on l’appelle', 'Une distraction cède à la stimulation.'],
  'focale-lvl2': ['L’enfant est confus et veut marcher. Que fais-tu ?', 'L’accompagner et écarter les dangers', 'Le maintenir de force', 'La contrainte peut le blesser.'],
  'tc-famille-lvl3': ['Les secousses cessent. Quelle position ?', 'Sur le côté, en surveillant la respiration', 'Sur le dos avec à boire', 'La position latérale protège les voies aériennes.'],
  'tc-severe-lvl4': ['La crise dépasse 5 minutes. Que faire ?', 'Appeler le 15 / 112 et suivre le protocole prescrit', 'Attendre 10 minutes', '5 minutes est le seuil d’alerte.'],
  'tc-severe-pro-lvl4': ['Après le traitement de secours, que surveiller en priorité ?', 'Respiration, SpO₂ et conscience', 'Seulement la température', 'Ces traitements peuvent ralentir la respiration.'],
  'spec-tonique': ['Les membres se raidissent. Que fais-tu ?', 'Protéger sans forcer les membres', 'Plier les bras pour les détendre', 'Forcer peut blesser.'],
  'spec-clonique': ['Face aux secousses rythmiques ?', 'Dégager l’espace et chronométrer', 'Tenir fermement les membres', 'On ne bloque jamais les mouvements.'],
  'spec-myoclonique': ['Que rapporter sur ces secousses brèves ?', 'Moment, fréquence et parties du corps', 'Uniquement la date', 'La description oriente le diagnostic.'],
  'spec-atonique': ['Après la chute, que vérifier ?', 'Choc à la tête ou au visage', 'Seulement les vêtements', 'La chute brutale expose aux traumatismes.'],
  'spec-myoclonique-atone': ['Comment limiter les blessures ?', 'Écarter les objets durs et surveiller de près', 'Le laisser monter seul en hauteur', 'Les chutes sont soudaines.'],
  'spec-tcm': ['Que faire à propos de la bouche ?', 'Ne rien y mettre', 'Glisser une cuillère', 'Risque de blessure et d’étouffement.'],
  'spec-spasmes': ['Des spasmes en salves chez un nourrisson ?', 'Filmer si possible et consulter en urgence', 'Attendre le prochain rendez-vous', 'Un avis rapide est essentiel.'],
  'spec-absence-typique': ['Comment aider après l’absence ?', 'Répéter calmement la consigne manquée', 'Le gronder pour son inattention', 'L’enfant n’a pas perçu ce moment.'],
  'spec-absence-atypique': ['L’absence se prolonge et la récupération est lente. Que fais-tu ?', 'Surveiller, chronométrer et alerter à 5 minutes', 'Le laisser seul se reposer', 'Une crise prolongée est une urgence.'],
  'spec-absence-myoclonique': ['Que faut-il observer ?', 'La rupture de contact et les secousses associées', 'Seulement la couleur des yeux', 'Les deux signes comptent.'],
  'spec-myoclonie-palpebrale': ['Les paupières clignent par saccades. Que noter ?', 'Durée et déclencheur, comme une lumière vive', 'Rien, c’est un tic certain', 'Seul un médecin peut trancher.'],
  'spec-non-classee': ['Tu ne sais pas nommer la crise. Que transmettre ?', 'Une description factuelle avec la durée', 'Un diagnostic deviné', 'Les faits sont plus utiles.'],
  'adv-ecole-lvl5': ['Après la crise en classe ?', 'Prévenir la famille et noter selon le PAI', 'Le renvoyer seul chez lui', 'La surveillance reste nécessaire.'],
  'adv-nuit-lvl6': ['Après une crise nocturne ?', 'Installer sur le côté et surveiller la respiration', 'Le recoucher sur le ventre sans surveillance', 'La surveillance post-critique compte.'],
  'adv-piscine-lvl7': ['Sorti de l’eau, l’enfant semble aller mieux.', 'Faire évaluer médicalement', 'Le laisser retourner nager', 'De l’eau inhalée peut agir avec retard.'],
  'adv-febrile-lvl8': ['L’enfant dort après la crise fébrile. Que faire ?', 'Surveiller et obtenir un avis médical', 'Le couvrir fortement', 'La cause de la fièvre doit être évaluée.'],
  'adv-salves-lvl9': ['Entre deux crises, pas de reprise de conscience ?', 'Urgence : appeler le 15 / 112', 'Attendre le réveil', 'Cela évoque un état de mal.'],
  'adv-trauma-lvl10': ['Une plaie saigne à la tête ?', 'Comprimer doucement avec un linge propre et alerter', 'Secouer pour vérifier la conscience', 'Éviter de mobiliser la tête.'],
  'adv-transport-lvl11': ['Qui doit appeler les secours ?', 'Une personne désignée précisément', 'N’importe qui, sans le demander', 'Désigner évite que chacun attende.'],
  'adv-detresse-lvl12': ['La respiration est absente ou anormale ?', 'Alerter et commencer la réanimation', 'Attendre une minute de plus', 'Chaque seconde compte.'],
  'adv-public-lvl13': ['Des passants filment la scène.', 'Demander de s’écarter et préserver la dignité', 'Les laisser approcher', 'L’espace et le respect protègent l’enfant.'],
  'adv-double-lvl14': ['Lèvres bleues et crise qui dure ?', '15 / 112 immédiatement et surveillance de la respiration', 'Donner à boire', 'Ne rien donner par la bouche.']
};
export const EXTRA = {
  'absence-lvl1': [["Pendant l’absence, on appelle l’enfant. Qu’observes-tu en général ?", "Il ne répond pas, puis reprend comme avant", "Il répond normalement et discute", "Le contact est rompu quelques secondes."], ["Que peut-on remarquer pendant une absence ?", "Regard fixe, parfois des battements de paupières", "Une forte fièvre soudaine", "Les signes sont discrets."], ["L’enfant reprend son activité. Que lui dire ?", "Le rassurer et répéter ce qu’il a manqué", "Lui reprocher de ne pas écouter", "Il n’a pas choisi ce moment."], ["Les épisodes reviennent plusieurs fois par jour. Que faire ?", "Les noter et consulter un médecin sans tarder", "Attendre que cela passe tout seul", "La fréquence compte pour le médecin."], ["Qu’est-ce qui aide le plus le médecin ?", "Un carnet des épisodes, ou une vidéo si possible", "Un souvenir vague en fin d’année", "Des faits datés orientent le diagnostic."]]
};
export const TRAPS = [
  ['Un témoin veut glisser un mouchoir entre les dents.', 'Refuser', 'Accepter pour protéger la langue', 'On ne met rien dans la bouche.'],
  ['Quelqu’un propose de tenir l’enfant pour arrêter la crise.', 'Refuser et protéger sa tête', 'Aider à le tenir', 'La contrainte n’arrête pas la crise.'],
  ['L’enfant est chaud : un bain glacé ?', 'Non, découvrir légèrement', 'Oui, immédiatement', 'Le bain glacé est dangereux.'],
  ['Tu n’as pas vu le début de la crise.', 'Chronométrer maintenant et signaler le doute', 'Dire qu’elle vient de commencer', 'Ne jamais minimiser la durée.'],
  ['Il se réveille et réclame à boire.', 'Attendre qu’il soit bien réveillé', 'Lui donner un grand verre tout de suite', 'Risque de fausse route.'],
  ['On suggère de doubler le traitement de secours.', 'Respecter la prescription et appeler le 15', 'Doubler la dose', 'Seul un médecin ajuste la dose.']
];
