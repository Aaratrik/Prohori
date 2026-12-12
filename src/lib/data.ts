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

/** Short helpline labels for compact lists (home page, footer). */
const HELPLINE_SHORT: Record<string, [string, string]> = {
  '999': ['Police, fire, ambulance', 'পুলিশ, ফায়ার সার্ভিস, অ্যাম্বুলেন্স'],
  '16163': ['Fire service', 'ফায়ার সার্ভিস'],
  '16263': ['Health advice', 'স্বাস্থ্য পরামর্শ'],
  '1090': ['Disaster warnings', 'দুর্যোগের আগাম বার্তা'],
  '109': ['Violence against women and children', 'নারী ও শিশু নির্যাতন প্রতিরোধ'],
  '1098': ['Child helpline', 'শিশু সহায়তা'],
  '333': ['Government information', 'সরকারি তথ্য ও সেবা'],
  '16445': ['Legal aid', 'আইনগত সহায়তা'],
};

export function helplineShortName(h: { number: string; name_en: string; name_bn: string }, lang: Locale): string {
  const short = HELPLINE_SHORT[h.number];
  return short ? short[lang === 'bn' ? 1 : 0] : pick(h, 'name', lang);
}
