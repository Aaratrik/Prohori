// Writes public/sw.js (the offline service worker) before each build.
// Run automatically by `npm run build` (see "prebuild" in package.json).
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const data = JSON.parse(readFileSync('src/data/prohori-data.json', 'utf8'));
const sections = ['', '/emergency', '/map', '/services', '/alerts', '/guides', '/reports', '/planner', '/missing', '/blood', '/dashboard', '/login', '/about', '/offline'];
const pages = [];
for (const lang of ['bn', 'en']) {
  for (const s of sections) pages.push(`/${lang}${s}`);
  for (const g of data.guides) pages.push(`/${lang}/guides/${g.id}`);
}
const assets = ['/manifest.webmanifest', '/icon.png', '/brand/mark-light.png', '/brand/logo-light.png', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png'];

let commit = 'local';
try {
  commit = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
} catch {
  /* not a git checkout */
}
const version = `${new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12)}-${commit}`;

const sw = readFileSync('scripts/sw.template.js', 'utf8')
  .replace('__VERSION__', version)
  .replace('__PAGES__', JSON.stringify(pages))
  .replace('__ASSETS__', JSON.stringify(assets));
writeFileSync('public/sw.js', sw);
console.log(`public/sw.js written (version ${version}, ${pages.length} pages)`);
