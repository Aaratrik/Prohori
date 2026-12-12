import 'server-only';
import type { Locale } from '@/lib/types';

const dictionaries = {
  bn: () => import('@/dictionaries/bn.json').then((m) => m.default),
  en: () => import('@/dictionaries/en.json').then((m) => m.default),
};

export type Dictionary = Awaited<ReturnType<(typeof dictionaries)['en']>>;

export const locales: Locale[] = ['bn', 'en'];
export const defaultLocale: Locale = 'bn';

export const hasLocale = (value: string): value is Locale => value in dictionaries;

export const getDictionary = async (locale: Locale): Promise<Dictionary> => dictionaries[locale]();
