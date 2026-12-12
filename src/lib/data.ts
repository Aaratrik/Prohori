import raw from '@/data/prohori-data.json';
import type { Locale, ProhoriData } from './types';

/** Verified datasets carried over unchanged from the legacy site. */
export const data = raw as ProhoriData;

/** Picks the `_bn` or `_en` version of a field. */
export function pick<T extends object, K extends string>(
  item: T,
  field: K,
  lang: Locale,
): string {
  const record = item as Record<string, unknown>;
  return String(record[`${field}_${lang}`] ?? record[`${field}_en`] ?? '');
}

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

/** Shows numbers in Bangla digits when the page is in Bangla. */
export function formatNumber(value: string | number, lang: Locale): string {
  const s = String(value);
  return lang === 'bn' ? s.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]) : s;
}
