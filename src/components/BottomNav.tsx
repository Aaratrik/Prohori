import type { Dictionary } from '@/app/[lang]/dictionaries';
import type { Locale } from '@/lib/types';
import NavLink from './NavLink';

/** App-style bar at the bottom of the screen on phones. */
export default function BottomNav({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const base = `/${lang}`;
  const items = [
    { href: base, icon: 'fa-house', label: dict.nav_home, extra: '' },
    { href: `${base}/emergency`, icon: 'fa-phone-volume', label: dict.nav_emergency, extra: ' emergency-pulse' },
    { href: `${base}/map`, icon: 'fa-map', label: dict.nav_map, extra: '' },
    { href: `${base}/alerts`, icon: 'fa-triangle-exclamation', label: dict.nav_alerts, extra: '' },
    { href: `${base}/dashboard`, icon: 'fa-user-shield', label: dict.nav_dashboard, extra: '' },
  ];
  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile Bottom App Bar">
      {items.map((i) => (
        <NavLink key={i.href} href={i.href} className={'bottom-nav-item' + i.extra}>
          <i className={`fa-solid ${i.icon}`}></i>
          <span>{i.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
