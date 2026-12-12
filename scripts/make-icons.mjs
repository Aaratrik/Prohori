// Makes the app icons (PNG) from the PROHORI shield. Run: node scripts/make-icons.mjs
import sharp from 'sharp';

// Same outline shield as the site logo (components/Header.tsx).
const SHIELD = '<path d="M12 2.5 4.5 5.4v5.9c0 4.7 3.2 8.6 7.5 10.2 4.3-1.6 7.5-5.5 7.5-10.2V5.4L12 2.5Z" stroke-linejoin="round"/><path d="M12 7.5v9" stroke-linecap="round"/>';

/** White square with the olive shield; `scale` is how much of the square the shield fills. */
function svg(size, scale, rounded) {
  const s = (size * scale) / 24;
  const offset = (size - 24 * s) / 2;
  const r = rounded ? size * 0.22 : 0;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
  <rect width="${size}" height="${size}" rx="${r}" fill="#FFFFFF"/>
  <g transform="translate(${offset} ${offset}) scale(${s})"><g fill="none" stroke="#556B2F" stroke-width="1.8">${SHIELD}</g></g>
</svg>`);
}

const jobs = [
  ['public/icons/icon-192.png', 192, 0.7, true],
  ['public/icons/icon-512.png', 512, 0.7, true],
  // Maskable: Android may crop to a circle, so keep the shield inside the middle 60%.
  ['public/icons/icon-maskable-512.png', 512, 0.5, false],
  ['public/icons/apple-touch-icon.png', 180, 0.65, false],
];
for (const [file, size, scale, rounded] of jobs) {
  await sharp(svg(size, scale, rounded)).png().toFile(file);
  console.log('wrote', file);
}
