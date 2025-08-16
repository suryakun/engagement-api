export function bucketAge(ageYears?: number | null): string | null {
  if (ageYears == null) return null;
  const lo = Math.floor(ageYears / 10) * 10;
  const hi = lo + 9;
  return `${lo}-${hi}`;
}

export function bucketTenure(tenureDays?: number | null): string | null {
  if (tenureDays == null) return null;
  const months = Math.floor(tenureDays / 30);
  if (months < 6) return "0-6m";
  if (months < 12) return "6-12m";
  if (months < 24) return "1-2y";
  return "2y+";
}
