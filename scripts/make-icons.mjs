// Makes the app icons (PNG) from the PROHORI shield. Run: node scripts/make-icons.mjs
import sharp from 'sharp';

const SHIELD = 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z';

/** Navy square with the mint shield; `scale` is how much of the square the shield fills. */
function svg(size, scale, rounded) {
  const s = (size * scale) / 24;
  const offset = (size - 24 * s) / 2;
  const r = rounded ? size * 0.22 : 0;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
  <rect width="${size}" height="${size}" rx="${r}" fill="#102C3A"/>
  <g transform="translate(${offset} ${offset}) scale(${s})"><path d="${SHIELD}" fill="#65D6C0"/></g>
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
