/**
 * Retours différenciés Espace Familles vs Espace Professionnels
 */
export function buildSpaceDebriefTips(space, context = {}) {
  const { elapsedSec = 0, alert5Min = false, firstSeizure = false, emergency = false } = context;
  const isPro = space === 'pro';

  if (isPro) {
    return {
      title: 'Points de vigilance — Espace Professionnels (école / AESH / crèche)',
      tips: [
        'Consulter immédiatement le PAI (Protocole d’Accueil Individualisé) s’il existe — ne rien administrer hors protocole signé.',
        'Isoler discrètement les autres enfants et sécuriser la zone (meubles, coins, escaliers).',
        'Chronométrer dès le début et noter l’heure exacte pour le régulateur / les parents.',
        alert5Min || elapsedSec >= 300
          ? 'Au-delà de 5 minutes : alerter le 15 / 112 et appliquer le traitement de secours uniquement si le PAI le prévoit.'
          : 'Si première crise connue dans l’établissement : alerter les parents et le 15 / 112 selon le protocole interne.',
        'Ne jamais glisser d’objet dans la bouche ; ne pas forcer de boisson.',
        emergency
          ? 'Transmettre au régulateur : identité, âge/poids, durée au chrono, PAI/traitement donné ou non, état respiratoire.'
          : 'Après l’épisode : rassurer l’enfant, informer la famille, consigner l’événement dans le cahier de liaison.'
      ]
    };
  }

  return {
    title: 'Points de vigilance — Espace Familles',
    tips: [
      'Sécuriser l’environnement : écarter objets durs, coussins sous la tête, desserrer col / ceinture.',
      'Chronométrer dès le premier signe — la durée exacte est cruciale pour le neuropédiatre et le 15 / 112.',
      'Filmer la crise (si possible sans stress) : vidéo courte utile au spécialiste pour classer le type de crise.',
      'Rester calme, parler doucement ; ne rien mettre dans la bouche, ne pas immobiliser de force.',
      alert5Min || elapsedSec >= 300 || firstSeizure
        ? 'Première crise ou durée > 5 min : appeler le 15 / 112. Administrer le traitement de secours uniquement si prescrit (PAI / ordonnance).'
        : 'Après l’arrêt des secousses : PLS si inconscient qui respire, surveillance jusqu’au retour à la normale.',
      'Noter : heure de début, durée, côtés touchés, coloration, récupération — pour le compte-rendu médical.'
    ]
  };
}

/** Dose indicative pédagogique de secours selon le poids (midazolam buccal type Buccolam — repère uniquement). */
export function emergencyDoseHint(weightKg) {
  const w = Number(weightKg) || 16;
  if (w < 10) return { drug: 'Midazolam buccal', dose: '2,5 mg', note: 'Repère pédagogique < 10 kg — suivre strictement l’ordonnance / PAI.' };
  if (w < 15) return { drug: 'Midazolam buccal', dose: '5 mg', note: 'Repère pédagogique 10–14 kg — suivre strictement l’ordonnance / PAI.' };
  if (w < 25) return { drug: 'Midazolam buccal', dose: '7,5 mg', note: 'Repère pédagogique 15–24 kg — suivre strictement l’ordonnance / PAI.' };
  return { drug: 'Midazolam buccal', dose: '10 mg', note: 'Repère pédagogique ≥ 25 kg — suivre strictement l’ordonnance / PAI.' };
}
