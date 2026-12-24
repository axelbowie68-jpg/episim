export function computeAgeFromBirthDate(birthDateStr, referenceDate = new Date()) {
  if (!birthDateStr) return null;
  const birth = new Date(`${birthDateStr}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return null;

  let years = referenceDate.getFullYear() - birth.getFullYear();
  let months = referenceDate.getMonth() - birth.getMonth();
  if (referenceDate.getDate() < birth.getDate()) {
    months -= 1;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  if (years < 0) return null;

  const totalMonths = years * 12 + months;
  const label =
    years === 0
      ? `${Math.max(0, months)} mois`
      : months === 0
      ? `${years} an${years > 1 ? 's' : ''}`
      : `${years} an${years > 1 ? 's' : ''} et ${months} mois`;

  let ageGroup = 'school';
  if (years < 1) ageGroup = 'infant';
  else if (years < 6) ageGroup = 'toddler';
  else if (years < 12) ageGroup = 'school';
  else ageGroup = 'adolescent';

  return { years, months, totalMonths, label, ageGroup };
}

export function estimateWeightKg(ageInfo) {
  if (!ageInfo) return 16;
  const { years, totalMonths } = ageInfo;
  if (years < 1) return Number(Math.max(3.5, Math.min(11, 4.5 + totalMonths * 0.5)).toFixed(1));
  if (years <= 10) return Math.round(years * 2 + 8);
  return Math.round(Math.min(85, 30 + (years - 10) * 4.5));
}

export function sexLabel(sex) {
  if (sex === 'F') return 'Fille';
  if (sex === 'M') return 'Garçon';
  return 'Non précisé';
}

export function ageGroupLabel(ageGroup) {
  switch (ageGroup) {
    case 'infant':
      return 'Nourrisson (< 1 an)';
    case 'toddler':
      return 'Jeune enfant (1–5 ans)';
    case 'school':
      return 'Enfant (6–11 ans)';
    case 'adolescent':
      return 'Adolescent (12–17 ans)';
    default:
      return 'Enfant';
  }
}
