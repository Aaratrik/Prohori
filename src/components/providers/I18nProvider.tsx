'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { Dictionary } from '@/app/[lang]/dictionaries';
import type { Locale } from '@/lib/types';

const I18nContext = createContext<{ lang: Locale; dict: Dictionary } | null>(null);

/** Gives interactive (client) components the current language and its texts. */
export function I18nProvider({ lang, dict, children }: { lang: Locale; dict: Dictionary; children: ReactNode }) {
  return <I18nContext.Provider value={{ lang, dict }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used inside I18nProvider');
  return value;
}
