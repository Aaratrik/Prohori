import Link from 'next/link';
import type { Dictionary } from '@/app/[lang]/dictionaries';
import { DESKTOP_NAV, NAV_ITEMS } from '@/lib/nav';
import type { Locale } from '@/lib/types';
import MobileMenu from './MobileMenu';
import NavLink from './NavLink';
import SosButton from './sos/SosButton';

/** Simple shield outline used as the logo. */
export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg className="brand-mark" width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2.5 4.5 5.4v5.9c0 4.7 3.2 8.6 7.5 10.2 4.3-1.6 7.5-5.5 7.5-10.2V5.4L12 2.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M12 7.5v9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default function Header({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const base = `/${lang}`;

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href={base} className="brand" aria-label="প্রহরী PROHORI">
          <BrandMark />
          <span className="brand-name">
            <span className="bn">প্রহরী</span>
            <span className="en">PROHORI</span>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label={dict.menu}>
          {NAV_ITEMS.filter((i) => DESKTOP_NAV.includes(i.key)).map((i) => (
            <NavLink key={i.key} href={base + i.path} className="nav-link">
              {dict[i.key]}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <SosButton className="btn-sos" label={dict.sos_modal_title}>
            {dict.sos_button_label}
          </SosButton>
          <Link href={`${base}/dashboard`} className="icon-link" aria-label={dict.nav_dashboard} title={dict.nav_dashboard}>
            <i className="fa-regular fa-user" aria-hidden="true"></i>
          </Link>
          <MobileMenu
            items={NAV_ITEMS.map((i) => ({ href: base + i.path, label: dict[i.key] }))}
            labels={{ menu: dict.menu, close: dict.close, sos: dict.sos_modal_title }}
          />
        </div>
      </div>
    </header>
  );
}
