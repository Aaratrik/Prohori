'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Locale } from '@/lib/types';

const PREFS_KEY = 'prohori_a11y';

/** Official banner with 999 quick call, accessibility tools and language switch. */
export default function TopBar({ lang, bannerText }: { lang: Locale; bannerText: string }) {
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
    <aside className="official-top-bar" aria-label="Official platform announcement">
      <div className="official-top-bar-badge">
        <span className="bd-flag" aria-hidden="true"></span>
        <span>{bannerText}</span>
      </div>
      <div className="top-bar-actions">
        <a href="tel:999" className="quick-call-pill">
          <i className="fa-solid fa-phone"></i> 999 (24/7 Helpline)
        </a>
        <button
          className="btn-icon-tool"
          title="Toggle High Contrast"
          aria-label="High Contrast Mode"
          aria-pressed={contrast}
          style={{ width: 28, height: 28, fontSize: 12 }}
          onClick={() => setContrast((v) => !v)}
        >
          <i className="fa-solid fa-circle-half-stroke"></i>
        </button>
        <button
          className="btn-icon-tool"
          title="Increase Font Size"
          aria-label="Toggle Font Size"
          aria-pressed={largeText}
          style={{ width: 28, height: 28, fontSize: 12 }}
          onClick={() => setLargeText((v) => !v)}
        >
          <i className="fa-solid fa-text-height"></i>
        </button>
        <div className="lang-toggle-btn" role="group" aria-label="Language Selector">
          {(['bn', 'en'] as const).map((l) => (
            <Link
              key={l}
              href={switchTo(l)}
              className={lang === l ? 'active' : undefined}
              lang={l}
              hrefLang={l}
            >
              <span className={lang === l ? 'active' : undefined}>{l === 'bn' ? 'বাংলা' : 'English'}</span>
            </Link>
          ))}
        </div>
      </div>
    </aside>
  );
}
