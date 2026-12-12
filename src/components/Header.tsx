import Image from 'next/image';
import Link from 'next/link';
import type { Dictionary } from '@/app/[lang]/dictionaries';
import { DESKTOP_NAV, NAV_ITEMS } from '@/lib/nav';
import type { Locale } from '@/lib/types';
import MobileMenu from './MobileMenu';
import NavLink from './NavLink';
import SosButton from './sos/SosButton';

/** The PROHORI shield. A dark-ink version on white, the original colours in high contrast mode. */
export function BrandMark({ height = 44 }: { height?: number }) {
  const width = Math.round((height * 229) / 256);
  return (
    <span className="brand-mark" style={{ width, height }} aria-hidden="true">
      <Image className="on-light" src="/brand/mark-light.png" alt="" width={width} height={height} priority />
      <Image className="on-dark" src="/brand/mark-dark.png" alt="" width={width} height={height} />
    </span>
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
