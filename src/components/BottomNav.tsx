import type { Dictionary } from '@/app/[lang]/dictionaries';
import type { Locale } from '@/lib/types';
import NavLink from './NavLink';

/** Bar at the bottom of the screen on phones. */
export default function BottomNav({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const base = `/${lang}`;
  const items = [
    { href: base, icon: 'fa-house', label: dict.nav_home, extra: '' },
    { href: `${base}/emergency`, icon: 'fa-phone', label: dict.nav_emergency_short, extra: ' emergency' },
    { href: `${base}/map`, icon: 'fa-map', label: dict.nav_map, extra: '' },
    { href: `${base}/alerts`, icon: 'fa-bell', label: dict.nav_alerts, extra: '' },
    { href: `${base}/dashboard`, icon: 'fa-user', label: dict.nav_account_short, extra: '' },
  ];
  return (
    <nav className="mobile-bottom-nav" aria-label={dict.menu}>
      {items.map((i) => (
        <NavLink key={i.href} href={i.href} className={'bottom-nav-item' + i.extra}>
          <i className={`fa-solid ${i.icon}`} aria-hidden="true"></i>
          <span>{i.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
