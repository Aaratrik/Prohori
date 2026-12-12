'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Dictionary } from '@/app/[lang]/dictionaries';
import type { Locale } from '@/lib/types';

const PREFS_KEY = 'prohori_a11y';

/** Thin strip above the header: 999, accessibility settings and language. */
export default function TopBar({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const pathname = usePathname();
  const [contrast, setContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [restored, setRestored] = useState(false);

  // Restore saved accessibility settings.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}');
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading saved prefs once on load
      setContrast(Boolean(saved.contrast));
      setLargeText(Boolean(saved.largeText));
    } catch {
      /* ignore bad saved value */
    }
    setRestored(true);
  }, []);

  // Apply and save, but only after the saved values were read (otherwise the defaults overwrite them).
  useEffect(() => {
    if (!restored) return;
    document.body.classList.toggle('high-contrast', contrast);
    document.body.classList.toggle('text-large', largeText);
    localStorage.setItem(PREFS_KEY, JSON.stringify({ contrast, largeText }));
  }, [restored, contrast, largeText]);

  const switchTo = (target: Locale) => pathname.replace(/^\/(bn|en)(?=\/|$)/, `/${target}`);

  return (
    <div className="top-bar">
      <div className="container top-bar-inner">
        <a href="tel:999" className="top-bar-call">
          {dict.call_999}
          <span className="long"> · {lang === 'bn' ? 'বিনামূল্যে, ২৪ ঘণ্টা' : 'free, 24 hours'}</span>
        </a>
        <div className="top-bar-tools">
          <button className="tool-btn" aria-pressed={largeText} onClick={() => setLargeText((v) => !v)}>
            {dict.a11y_text}
          </button>
          <button className="tool-btn" aria-pressed={contrast} onClick={() => setContrast((v) => !v)}>
            {dict.a11y_contrast}
          </button>
          <span className="tool-sep" aria-hidden="true"></span>
          <nav className="lang-switch" aria-label={dict.language}>
            {(['bn', 'en'] as const).map((l) => (
              <Link key={l} href={switchTo(l)} lang={l} hrefLang={l} aria-current={lang === l ? 'true' : undefined}>
                {l === 'bn' ? 'বাংলা' : 'English'}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}
