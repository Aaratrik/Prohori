import Link from 'next/link';
import type { Dictionary } from '@/app/[lang]/dictionaries';
import { DESKTOP_NAV, NAV_ITEMS } from '@/lib/nav';
import type { Locale } from '@/lib/types';
import MobileMenu from './MobileMenu';
import NavLink from './NavLink';

export default function Header({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const base = `/${lang}`;
  const emergencyHref = `${base}/emergency`;

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href={base} className="brand-logo-link">
          <div className="brand-icon-shield" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="M12 8v4" />
              <path d="M12 16h.01" />
            </svg>
          </div>
          <div className="brand-text-wrap">
            <span className="brand-title">
              <span className="en-title">PROHORI</span>
              <span className="bn-title">প্রহরী</span>
            </span>
            <span className="brand-tagline">{dict.brand_tagline}</span>
          </div>
        </Link>

        <nav className="desktop-nav" aria-label="Primary Navigation">
          {NAV_ITEMS.filter((i) => DESKTOP_NAV.includes(i.key)).map((i) => (
            <NavLink key={i.key} href={base + i.path} className="nav-link">
              {dict[i.key]}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          {/* The SOS flow (countdown, location, siren) moves over in the next step; for now it opens the Emergency Center. */}
          <Link href={emergencyHref} className="btn-emergency-nav" aria-label="Emergency Help SOS">
            <i className="fa-solid fa-triangle-exclamation"></i>
            <span>{dict.sos_button_label}</span>
          </Link>
          <Link href={`${base}/dashboard`} className="btn-icon-tool" title="Personal Dashboard" aria-label="User Dashboard">
            <i className="fa-solid fa-user-shield"></i>
          </Link>
          <MobileMenu
            items={NAV_ITEMS.map((i) => ({ href: base + i.path, icon: i.icon, label: dict[i.key] }))}
            sosLabel={dict.sos_button_label}
            sosHref={emergencyHref}
          />
        </div>
      </div>
    </header>
  );
}
