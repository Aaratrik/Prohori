/** Every section of PROHORI. `path` is added after /bn or /en. */
export const NAV_ITEMS = [
  { key: 'nav_home', path: '', icon: 'fa-house' },
  { key: 'nav_emergency', path: '/emergency', icon: 'fa-truck-medical text-danger' },
  { key: 'nav_map', path: '/map', icon: 'fa-map-location-dot' },
  { key: 'nav_services', path: '/services', icon: 'fa-hospital' },
  { key: 'nav_alerts', path: '/alerts', icon: 'fa-cloud-bolt' },
  { key: 'nav_guides', path: '/guides', icon: 'fa-book-medical' },
  { key: 'nav_reports', path: '/reports', icon: 'fa-bullhorn' },
  { key: 'nav_planner', path: '/planner', icon: 'fa-list-check' },
  { key: 'nav_missing', path: '/missing', icon: 'fa-person-circle-question' },
  { key: 'nav_blood', path: '/blood', icon: 'fa-droplet text-danger' },
  { key: 'nav_dashboard', path: '/dashboard', icon: 'fa-user-gear' },
  { key: 'nav_admin', path: '/admin', icon: 'fa-shield-halved' },
  { key: 'nav_about', path: '/about', icon: 'fa-info-circle' },
] as const;

export type NavKey = (typeof NAV_ITEMS)[number]['key'];

/** Shown in the desktop header (the rest are in the mobile menu and footer). */
export const DESKTOP_NAV: NavKey[] = [
  'nav_home',
  'nav_emergency',
  'nav_map',
  'nav_services',
  'nav_alerts',
  'nav_guides',
  'nav_reports',
  'nav_planner',
];

/** Sections not moved over yet. They show a "coming soon" page. */
export const PENDING_SECTIONS = NAV_ITEMS.map((i) => i.path.slice(1)).filter(
  (p) => p !== '' && p !== 'emergency',
);
