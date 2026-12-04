const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** "Nov 1, 2026" or "2026-11-01" as "2026-11-01". No time zone math, so the day never shifts. */
export function isoDay(value: string | undefined | null): string | undefined {
  if (!value) return undefined;
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const us = /^([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2}),\s*(\d{4})$/.exec(value.trim());
  if (!us) return undefined;
  const m = MONTHS.indexOf(us[1].toLowerCase());
  return m < 0 ? undefined : `${us[3]}-${String(m + 1).padStart(2, '0')}-${us[2].padStart(2, '0')}`;
}
