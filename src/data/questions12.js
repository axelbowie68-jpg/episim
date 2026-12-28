// id : [question, bonne réponse, mauvaise réponse plausible, explication]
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
  'spec-absence-typique': ['Comment aider après l’absence ?', 'Répéter calmement la consigne manquée', 'Le gronder pour son inattention', 'Il n’a pas choisi de « décrocher ».'],
  'spec-absence-atypique': ['Une absence plus longue et atypique. Que faire ?', 'Chronométrer et noter le contexte', 'Ignorer si l’enfant reprend', 'La durée et le contexte comptent.'],
  'spec-absence-myoclonique': ['Absences avec petites secousses. Priorité ?', 'Sécuriser et décrire précisément les mouvements', 'Les confondre avec des tics anodins', 'Le détail du mouvement aide le diagnostic.'],
  'spec-myoclonie-palpebrale': ['Battements de paupières répétés. Que noter ?', 'Déclencheurs (lumière, fermeture des yeux) et durée', 'Rien de particulier', 'Les déclencheurs orientent le type de crise.'],
  'spec-non-classee': ['Crise difficile à classer. Que transmettre ?', 'Description précise, durée, vidéo si possible', 'Un diagnostic improvisé', 'La description brute vaut mieux qu’un label incertain.'],
  'adv-ecole-lvl5': ['En classe, où trouver les consignes ?', 'Dans le PAI de l’élève', 'Dans le cahier de textes uniquement', 'Le PAI guide les gestes autorisés.'],
  'adv-nuit-lvl6': ['Crise dans le lit la nuit. Premier réflexe ?', 'Allumer une lumière douce, chronométrer, sécuriser', 'Secouer fort pour le réveiller', 'La stimulation brutale n’arrête pas la crise.'],
  'adv-piscine-lvl7': ['Crise au bord de l’eau. Priorité absolue ?', 'Maintenir les voies aériennes hors de l’eau et alerter', 'Continuer à nager à côté', 'Le risque de noyade prime.'],
  'adv-febrile-lvl8': ['Convulsion avec fièvre. Que faire en plus ?', 'Chronométrer, protéger, appeler si > 5 min ou complexe', 'Couvrir chaudement l’enfant', 'La fièvre se gère après la phase aiguë.'],
  'adv-salves-lvl9': ['Crises qui se répètent sans récupération. ?', 'Alerter le 15 / 112 sans attendre', 'Attendre la fin de la série', 'Les salves rapprochées sont une urgence.'],
  'adv-trauma-lvl10': ['Chute avec choc à la tête. Surveillance ?', 'Conscience, vomissements, comportement inhabituel', 'Uniquement la durée de la crise', 'Un traumatisme associé change la conduite.'],
  'adv-transport-lvl11': ['Crise dans un bus / train. Que demander ?', 'Arrêt sécurisé et espace dégagé', 'De continuer le trajet normalement', 'L’espace et l’accès aux secours comptent.'],
  'adv-detresse-lvl12': ['Respiration difficile après la crise. ?', 'Libérer les voies, PLS si besoin, appeler le 15', 'Lui faire boire pour le rassurer', 'Rien par la bouche tant que la vigilance est altérée.'],
  'adv-public-lvl13': ['Crise en public. Comment gérer la foule ?', 'Demander de l’espace, un témoin pour appeler, rester calme', 'Laisser tout le monde filmer de près', 'L’espace et un appel clair priment.'],
  'adv-double-lvl14': ['Lèvres bleues et crise qui dure ?', '15 / 112 immédiatement et surveillance de la respiration', 'Donner à boire', 'Ne rien donner par la bouche.']
};

// Questions supplémentaires (rotation selon l’essai) — tous les scénarios
export const EXTRA = {
  'absence-lvl1': [
    ['Pendant l’absence, on appelle l’enfant. Qu’observes-tu en général ?', 'Il ne répond pas, puis reprend comme avant', 'Il répond normalement et discute', 'Le contact est rompu quelques secondes.'],
    ['Que peut-on remarquer pendant une absence ?', 'Regard fixe, parfois des battements de paupières', 'Une forte fièvre soudaine', 'Les signes sont discrets.'],
    ['L’enfant reprend son activité. Que lui dire ?', 'Le rassurer et répéter ce qu’il a manqué', 'Lui reprocher de ne pas écouter', 'Il n’a pas choisi ce moment.'],
    ['Les épisodes reviennent plusieurs fois par jour. Que faire ?', 'Les noter et consulter un médecin sans tarder', 'Attendre que cela passe tout seul', 'La fréquence compte pour le médecin.'],
    ['Qu’est-ce qui aide le plus le médecin ?', 'Un carnet des épisodes, ou une vidéo si possible', 'Un souvenir vague en fin d’année', 'Des faits datés orientent le diagnostic.']
  ],
  'absence-pro-lvl1': [
    ['En milieu scolaire, que documenter après une absence ?', 'Heure, durée, activité interrompue, récupération', 'Uniquement le nom de l’élève', 'Le détail aide le médecin scolaire et la famille.'],
    ['Faut-il interrompre toute la classe ?', 'Non : sécuriser discrètement et reprendre calmement', 'Oui, évacuer toute la salle', 'L’absence brève ne justifie pas une alerte générale.'],
    ['L’élève reprend. Quelle attitude ?', 'Reprendre sans dramatiser, noter l’épisode', 'Le mettre à l’écart pour la journée', 'La routine rassure et limite la stigmatisation.']
  ],
  'focale-lvl2': [
    ['Pendant la confusion, l’enfant tire sur un objet. ?', 'Écarter l’objet sans le contredire frontalement', 'Lui arracher de force', 'Éviter le conflit pendant la phase confuse.'],
    ['Combien de temps chronométrer au minimum ?', 'Dès le début des signes jusqu’à la récupération claire', 'Seulement les secousses visibles', 'La phase confuse fait partie de l’épisode.'],
    ['Quand appeler les secours ?', 'Si première crise, durée longue, traumatisme ou détresse', 'Jamais pour une crise focale', 'La gravité dépend du contexte, pas seulement du type.']
  ],
  'tc-famille-lvl3': [
    ['Pendant les secousses, où placer ta priorité ?', 'Protéger la tête et chronométrer', 'Ouvrir de force la bouche', 'La tête et le temps sont prioritaires.'],
    ['Après la crise, l’enfant somnole. Que faire ?', 'PLS si besoin, surveillance jusqu’au réveil clair', 'Le forcer à se lever', 'La phase post-critique demande de la patience.'],
    ['Que noter pour le médecin ?', 'Début, durée, côtés touchés, récupération', 'Uniquement « grosse crise »', 'Les détails orientent le suivi.']
  ],
  'tc-severe-lvl4': [
    ['À 5 minutes de crise, que faire en parallèle de l’appel ?', 'Appliquer le traitement de secours prescrit si disponible', 'Doubler la dose sans consigne', 'Le protocole écrit guide la dose.'],
    ['L’enfant cyanose légèrement. Priorité ?', 'Libérer les voies aériennes et poursuivre l’alerte', 'Attendre que ça passe', 'La coloration oriente l’urgence respiratoire.'],
    ['Qui décide d’un second traitement de secours ?', 'Le médecin / le 15 selon le protocole', 'N’importe quel adulte présent', 'L’ajustement est médical.']
  ],
  'tc-severe-pro-lvl4': [
    ['En structure, où est le PAI ?', 'Dans le dossier accessible de l’enfant', 'Uniquement chez les parents', 'Le PAI doit être consultable sur place.'],
    ['Après administration, que transmettre au 15 ?', 'Heure, dose, poids, état respiratoire actuel', 'Seulement le nom de l’enfant', 'Ces éléments guident la régulation.'],
    ['Les autres enfants s’agglutinent. ?', 'Demander de l’espace et un adulte référent', 'Les laisser filmer', 'L’espace et la confidentialité comptent.']
  ],
  'spec-tonique': [
    ['La phase tonique dure. Que surveiller ?', 'Respiration et coloration', 'Uniquement les membres', 'Le thorax peut être rigide, la respiration altérée.'],
    ['Peut-on « casser » la rigidité ?', 'Non, protéger sans forcer', 'Oui, en pliant les articulations', 'Forcer risque fractures ou luxations.']
  ],
  'spec-clonique': [
    ['Les secousses s’arrêtent d’un côté seulement. ?', 'Le noter : asymétrie utile au diagnostic', 'Ignorer ce détail', 'L’asymétrie oriente vers une origine focale possible.'],
    ['Durée à retenir pour l’alerte ?', 'Au-delà de 5 minutes de crise active', 'Après 30 minutes seulement', '5 minutes reste le seuil pédagogique d’alerte.']
  ],
  'spec-myoclonique': [
    ['Les myoclonies sont isolées et brèves. ?', 'Noter le contexte et en parler au médecin', 'Administrer tout de suite un traitement de secours', 'Les myoclonies isolées ne justifient pas toujours un secours.'],
    ['Déclencheur fréquent à rechercher ?', 'Fatigue, écran, transition veille-sommeil', 'Uniquement l’alimentation', 'Le contexte aide le neurologue.']
  ],
  'spec-atonique': [
    ['Chute brutale sans secousse. Risque principal ?', 'Traumatisme crânien ou facial', 'Hyperthermie immédiate', 'L’atonie expose aux chocs.'],
    ['Équipement parfois utile au long cours ?', 'Casque de protection si chutes répétées (avis médical)', 'Muselière', 'La prévention se discute avec le spécialiste.']
  ],
  'spec-myoclonique-atone': [
    ['Enfants actifs : quelle prévention simple ?', 'Environnement débarrassé des angles durs', 'Interdiction totale de marcher', 'Adapter l’environnement sans sur-restreindre.'],
    ['Après une chute atone, l’enfant pleure. ?', 'Examiner la tête et rassurer', 'Reprendre immédiatement une activité sportive', 'Un temps d’observation s’impose.']
  ],
  'spec-tcm': [
    ['Salive et respiration bruyante. ?', 'Tourner sur le côté dès que possible', 'Verser de l’eau dans la bouche', 'Le drainage latéral limite l’inhalation.'],
    ['Quand commencer le chrono ?', 'Au premier signe clair de la crise', 'Seulement à l’arrivée des secours', 'Le temps total guide l’alerte.']
  ],
  'spec-spasmes': [
    ['Âge typique des spasmes du nourrisson ?', 'Souvent avant 1 an — urgence de signalement', 'Uniquement à l’adolescence', 'Un avis spécialisé rapide est crucial.'],
    ['Pourquoi filmer les spasmes ?', 'Aide majeure au diagnostic pour le neurologue', 'Pour les réseaux sociaux', 'La vidéo clinique est un outil médical.']
  ],
  'spec-absence-typique': [
    ['Durée habituelle d’une absence typique ?', 'Quelques secondes à une vingtaine de secondes', 'Plusieurs heures', 'La brièveté est caractéristique.'],
    ['Après l’épisode, l’enfant ?', 'Reprend en général sans phase confuse longue', 'Dort toujours 2 heures', 'La récupération rapide est fréquente.']
  ],
  'spec-absence-atypique': [
    ['Différence fréquente avec l’absence typique ?', 'Début/fin moins nets, parfois signes associés', 'Toujours une fièvre', 'Le tableau est plus variable.'],
    ['Conduite si les absences se multiplient en classe ?', 'Informer la famille et le médecin scolaire', 'Sanctionner l’inattention', 'Ce n’est pas un comportement volontaire.']
  ],
  'spec-absence-myoclonique': [
    ['Que décrire au médecin ?', 'Rythme des secousses et lien avec le regard fixe', '« Il fait des crises » sans détail', 'La précision évite les erreurs de classification.'],
    ['Risque pendant l’épisode ?', 'Chute si perte de tonus associée', 'Aucun', 'La combinaison de signes change le risque.']
  ],
  'spec-myoclonie-palpebrale': [
    ['Test simple parfois observé ?', 'Fermeture forcée des yeux pouvant majorer les myoclonies', 'Faire courir l’enfant', 'Certains déclencheurs sont cliniques.'],
    ['Conduite immédiate ?', 'Noter et sécuriser si nécessaire, pas de panique', 'Injection immédiate sans prescription', 'L’observation guide la suite.']
  ],
  'spec-non-classee': [
    ['Si tu hésites sur le type de crise ?', 'Décrire sans forcer un label', 'Inventer un nom technique', 'La description brute est plus utile.'],
    ['Éléments minimaux à transmettre ?', 'Début, durée, mouvements, conscience, récupération', 'Uniquement l’âge', 'Ces 5 axes structurent l’appel ou le compte-rendu.']
  ],
  'adv-ecole-lvl5': [
    ['Qui peut administrer le traitement de secours à l’école ?', 'La personne formée selon le PAI', 'N’importe quel élève volontaire', 'Le PAI désigne les rôles.'],
    ['Après la crise en classe, que faire ?', 'Informer la famille selon le protocole interne', 'Publier un message sur le groupe parents', 'Confidentialité et circuit officiel.'],
    ['L’enfant veut reprendre le cours tout de suite. ?', 'Laisser un temps de récupération selon son état', 'Exiger une interrogation écrite immédiate', 'La fatigue post-critique est réelle.']
  ],
  'adv-nuit-lvl6': [
    ['Parent seul la nuit : premier geste ?', 'Sécurité, chrono, observation de la respiration', 'Quitter la pièce pour chercher un voisin d’abord', 'Ne pas laisser l’enfant sans surveillance immédiate.'],
    ['Traitement de secours nocturne. ?', 'Suivre la dose et le délai du protocole', 'En donner « un peu plus » car il fait nuit', 'La nuit ne change pas la prescription.'],
    ['Quand appeler le 15 la nuit ?', 'Crise > 5 min, première crise, détresse, doute', 'Seulement le matin', 'L’heure ne retarde pas l’alerte.']
  ],
  'adv-piscine-lvl7': [
    ['Enfant encore dans l’eau en crise. ?', 'Sortir la tête hors de l’eau en priorité', 'Finir la longueur', 'Voies aériennes hors d’eau = priorité absolue.'],
    ['Après sortie de l’eau, position ?', 'Côté si inconscient qui respire, surveillance continue', 'Sur le ventre face au sol sans surveillance', 'PLS adaptée dès que possible.'],
    ['Faut-il attendre les maîtres-nageurs uniquement ?', 'Alerter et agir en même temps', 'Oui, ne rien faire soi-même', 'Chacun a un rôle : alerte + sécurisation.']
  ],
  'adv-febrile-lvl8': [
    ['Convulsion fébrile complexe : critères fréquents ?', 'Durée longue, répétition, signes focaux', 'Toujours bénigne sous 3 ans', 'Le caractère complexe change la conduite.'],
    ['Après l’épisode fébrile. ?', 'Surveillance, hydratation quand vigilant, avis médical', 'Bain glacé immédiat', 'Refroidissement brutal déconseillé.'],
    ['Antipyrétique pendant la crise ?', 'Non pendant les secousses ; après, selon avis', 'Oui, de force', 'Rien par la bouche en crise.']
  ],
  'adv-salves-lvl9': [
    ['Entre deux crises rapprochées, que faire ?', 'Maintenir surveillance et préparer l’appel / le secours', 'Considérer que c’est fini', 'L’intervalle court est un signe d’alerte.'],
    ['État de mal : idée clé ?', 'Crise prolongée ou répétée sans récupération', 'Une seule absence de 3 secondes', 'La définition guide l’urgence.'],
    ['Rôle du traitement de secours ici ?', 'Selon protocole, souvent dès le seuil prévu', 'Jamais utile en salves', 'Le PAI prévoit souvent ce cas.']
  ],
  'adv-trauma-lvl10': [
    ['Signes d’alerte après choc crânien ?', 'Somnolence inhabituelle, vomissements répétés, confusion', 'Une petite bosse uniquement', 'Certains signes imposent un avis urgent.'],
    ['Mobiliser le cou si chute violente ?', 'Éviter les mouvements inutiles si suspicion de traumatisme', 'Secouer pour tester', 'Précaution tant que non évalué.'],
    ['Que dire au 15 ?', 'Chute + crise + signes neurologiques observés', 'Seulement « il est tombé »', 'L’association crise + trauma est importante.']
  ],
  'adv-transport-lvl11': [
    ['Demander l’arrêt du véhicule. Pourquoi ?', 'Sécurité, accès secours, espace pour la PLS', 'Pour finir le trajet plus vite', 'L’arrêt facilite la prise en charge.'],
    ['Témoins nombreux. ?', 'Un seul interlocuteur pour le 15, les autres dégagent', 'Tout le monde parle en même temps au téléphone', 'Un message clair au régulateur.'],
    ['Après l’épisode dans le bus. ?', 'Ne pas laisser repartir seul si récupération incomplète', 'Le mettre descendu sans accompagnement', 'La vigilance post-critique peut rester altérée.']
  ],
  'adv-detresse-lvl12': [
    ['SpO₂ basse illustrée sur le moniteur. ?', 'Prioriser voies aériennes et alerte', 'Ignorer le moniteur', 'La désaturation est un signal d’alarme pédagogique.'],
    ['Position si inconscient qui respire encore ?', 'PLS et surveillance continue', 'Assis forcé avec un verre d’eau', 'PLS = drainage et liberté des voies.'],
    ['Quand débuter une RCP de formation ?', 'Si plus de respiration normale et pas de réaction', 'Dès la première secousse', 'La RCP suit l’absence de respiration efficace.']
  ],
  'adv-public-lvl13': [
    ['Gérer les téléphones des passants. ?', 'Un appel secours clair ; limiter les vidéos intrusives', 'Tout filmer de très près', 'Dignité et efficacité priment.'],
    ['Matériel utile en public ?', 'Vêtement sous la tête, espace dégagé, horloge', 'Ceinture dans la bouche', 'Moyens simples et sûrs.'],
    ['L’enfant se réveille entouré. ?', 'Expliquer calmement, protéger son intimité', 'Le questionner en public sur sa maladie', 'Confidentialité et calme.']
  ],
  'adv-double-lvl14': [
    ['Cyanose + crise prolongée : ordre des priorités ?', 'Alerte 15, voies aériennes, traitement selon protocole', 'Photo pour le dossier d’abord', 'Respiration et alerte avant tout.'],
    ['Deux urgences en même temps. ?', 'Déléguer l’appel pendant que tu sécurises', 'Tout faire seul sans appeler', 'La répartition des rôles gagne du temps.'],
    ['Après stabilisation apparente. ?', 'Surveillance continue jusqu’aux secours', 'Partir dès que les secousses cessent', 'La phase post-critique reste à risque.']
  ]
};

// Réponses incorrectes crédibles — jamais libellées « piège »
export const TRAPS = [
  ['Un témoin veut glisser un mouchoir entre les dents.', 'Refuser et protéger la tête', 'Accepter pour éviter qu’il se morde la langue', 'On ne met rien dans la bouche pendant une crise.'],
  ['Quelqu’un propose de maintenir fermement les bras et les jambes.', 'Refuser : dégager l’espace et protéger la tête', 'Aider à immobiliser pour calmer les secousses', 'Immobiliser ne stoppe pas la crise et peut blesser.'],
  ['L’enfant est très chaud. On propose un bain d’eau glacée.', 'Non : découvrir légèrement et aérer', 'Oui, le plonger tout de suite dans l’eau très froide', 'Le choc thermique brutal est dangereux.'],
  ['Tu n’as pas vu le début exact de la crise.', 'Chronométrer à partir de maintenant et le signaler', 'Affirmer que cela ne fait que quelques secondes', 'Mieux vaut indiquer l’incertitude que sous-estimer.'],
  ['Il ouvre les yeux et demande à boire juste après.', 'Attendre une vigilance franche avant toute boisson', 'Lui donner un grand verre immédiatement', 'Risque de fausse route si la vigilance est encore altérée.'],
  ['On suggère de donner une seconde dose de traitement de secours tout de suite.', 'Respecter la prescription écrite et appeler le 15', 'Doubler la dose pour aller plus vite', 'Seul le protocole / un médecin ajuste la dose.'],
  ['Un adulte veut asperger le visage d’eau froide pour « le réveiller ».', 'Refuser : surveiller respiration et coloration', 'Accepter pour accélérer le réveil', 'L’eau froide n’arrête pas la crise et distrait de l’essentiel.'],
  ['On propose de le mettre debout pour qu’il « reprenne ses esprits ».', 'Le laisser au sol protégé tant que la crise ou la confusion dure', 'Le hisser debout immédiatement', 'Le verticaliser trop tôt expose à une nouvelle chute.']
];
