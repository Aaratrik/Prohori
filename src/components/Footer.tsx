import Image from 'next/image';
import Link from 'next/link';
import type { Dictionary } from '@/app/[lang]/dictionaries';
import { data, formatNumber, helplineShortName } from '@/lib/data';
import type { Locale } from '@/lib/types';
import InstallButton from './pwa/InstallButton';

export default function Footer({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const base = `/${lang}`;
  const sections: [string, keyof Dictionary][] = [
    ['/emergency', 'nav_emergency'],
    ['/map', 'nav_map'],
    ['/services', 'nav_services'],
    ['/alerts', 'nav_alerts'],
    ['/guides', 'nav_guides'],
    ['/planner', 'nav_planner'],
    ['/reports', 'nav_reports'],
    ['/blood', 'nav_blood'],
    ['/missing', 'nav_missing'],
  ];

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-about">
            <h2 className="sr-only">প্রহরী · PROHORI</h2>
            <span className="brand-logo">
              <Image className="on-light" src="/brand/logo-light.png" alt="প্রহরী: নিরাপদ মানুষ, নিরাপদ বাংলাদেশ" width={97} height={140} />
              <Image className="on-dark" src="/brand/logo-dark.png" alt="" width={97} height={140} />
            </span>
            <p style={{ marginBottom: '1rem' }}>{dict.footer_disclaimer}</p>
            <InstallButton />
          </div>

          <div>
            <h2 className="footer-col-title">{dict.footer_sections}</h2>
            <ul className="footer-links-list" style={{ gridTemplateColumns: '1fr 1fr', columnGap: '1rem' }}>
              {sections.map(([path, key]) => (
                <li key={path}>
                  <Link href={base + path}>{dict[key]}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="footer-col-title">{dict.footer_helplines}</h2>
            <ul className="footer-links-list">
              {data.nationalHelplines.slice(0, 6).map((h) => (
                <li key={h.id}>
                  <a href={`tel:${h.number}`}>
                    <strong style={{ color: 'var(--ink)' }}>{formatNumber(h.number, lang)}</strong> {helplineShortName(h, lang)}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer-bottom-bar">
          <p>{dict.footer_rights}</p>
          <Link href={`${base}/about`}>{dict.nav_about}</Link>
        </div>
      </div>
    </footer>
  );
}
