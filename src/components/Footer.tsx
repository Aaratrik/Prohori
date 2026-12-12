import Link from 'next/link';
import type { Dictionary } from '@/app/[lang]/dictionaries';
import type { Locale } from '@/lib/types';
import InstallButton from './pwa/InstallButton';

const HOTLINES = [
  ['999', 'National Emergency'],
  ['16163', 'Fire Service Control'],
  ['16263', 'Health Call Center'],
  ['1090', 'Disaster Warnings'],
  ['109', 'Women & Child Support'],
  ['333', 'Citizen Services'],
];

export default function Footer({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const base = `/${lang}`;
  const link = (path: string, key: keyof Dictionary) => (
    <li>
      <Link href={base + path}>{dict[key]}</Link>
    </li>
  );

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand-title" style={{ color: '#fff', marginBottom: '0.75rem' }}>
              <span>PROHORI</span> <span className="bn-title" style={{ color: 'var(--accent)' }}>প্রহরী</span>
            </div>
            <p style={{ fontSize: '0.875rem', color: '#94A3B8', lineHeight: 1.6, marginBottom: '1.25rem' }}>
              {dict.hero_subtitle}
            </p>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.06)', padding: '6px 12px', borderRadius: 'var(--radius-full)', fontSize: 12, color: 'var(--accent)' }}>
              <i className="fa-solid fa-shield-halved"></i> Open Civic Safety Initiative &bull; Bangladesh
            </div>
            <div style={{ marginTop: '1rem' }}>
              <InstallButton />
            </div>
          </div>

          <div>
            <h4 className="footer-col-title">Navigation</h4>
            <ul className="footer-links-list">
              {link('', 'nav_home')}
              {link('/emergency', 'nav_emergency')}
              {link('/map', 'nav_map')}
              {link('/services', 'nav_services')}
              {link('/alerts', 'nav_alerts')}
            </ul>
          </div>

          <div>
            <h4 className="footer-col-title">Resources & Tools</h4>
            <ul className="footer-links-list">
              {link('/guides', 'nav_guides')}
              {link('/reports', 'nav_reports')}
              {link('/planner', 'nav_planner')}
              {link('/missing', 'nav_missing')}
              {link('/blood', 'nav_blood')}
              {link('/admin', 'nav_admin')}
            </ul>
          </div>

          <div>
            <h4 className="footer-col-title">National Helplines</h4>
            <ul className="footer-links-list">
              {HOTLINES.map(([num, label]) => (
                <li key={num}>
                  <a href={`tel:${num}`}>
                    <strong>{num}:</strong> {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer-bottom-bar">
          <div>
            <p>{dict.footer_rights}</p>
            <p style={{ fontSize: '0.75rem', marginTop: 4 }}>{dict.footer_disclaimer}</p>
          </div>
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <Link href={`${base}/about`} style={{ color: '#94A3B8' }}>Privacy & Transparency</Link>
            <Link href={`${base}/about`} style={{ color: '#94A3B8' }}>Official Sources</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
