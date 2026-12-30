const s = (fr, en) => ({ fr, en });
const sc = (id, title, context, steps) => ({ id, title, context, steps });

export const scenarios113 = [
  sc('v113-meal', s('Crise pendant le repas', 'Seizure during a meal'), s('À table, une crise commence, la bouche pleine.', 'At the table, a seizure starts with food in the mouth.'), [
    s('Écarter les objets, protéger la tête, chronométrer, sans mettre les doigts dans la bouche', 'Clear objects, protect the head, start timing, keep fingers out of the mouth'),
    s('Dès que possible, mettre sur le côté et surveiller la respiration', 'As soon as possible, turn onto the side and watch breathing')
  ]),
  sc('v113-playground', s('Chute au parc de jeux', 'Fall at the playground'), s('Au parc, l’enfant tombe du toboggan puis convulse.', 'At the park, the child falls off the slide and then has a seizure.'), [
    s('Appeler le 15 / 112, ne pas déplacer sans danger immédiat et protéger la tête', 'Call 15 / 112, do not move unless in danger, protect the head'),
    s('Surveiller la respiration et la conscience jusqu’aux secours', 'Monitor breathing and consciousness until help arrives')
  ]),
  sc('v113-car', s('Crise en voiture', 'Seizure in a car'), s('Pendant un trajet, l’enfant convulse dans son siège auto.', 'During a ride, the child has a seizure in the car seat.'), [
    s('Se garer en sécurité, couper le moteur, protéger la tête et chronométrer', 'Pull over safely, stop the engine, protect the head and start timing'),
    s('Appeler le 15 / 112 si la crise atteint 5 minutes ou si la respiration inquiète', 'Call 15 / 112 if it reaches 5 minutes or breathing is worrying')
  ])
];
