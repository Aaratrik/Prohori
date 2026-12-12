import 'server-only';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDictionary, hasLocale, type Dictionary } from '@/app/[lang]/dictionaries';
import type { Locale } from './types';

/** Reads the language from the address and loads its texts (404 for an unknown language). */
export async function loadPage(params: Promise<{ lang: string }>): Promise<{ lang: Locale; dict: Dictionary }> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return { lang, dict: await getDictionary(lang) };
}

/** Page title from a dictionary key. */
export async function titleFrom(params: Promise<{ lang: string }>, key: keyof Dictionary): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return { title: (await getDictionary(lang))[key] };
}
