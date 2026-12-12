// Makes the app icons (PNG) from the logo's shield. Run after make-brand.mjs: node scripts/make-icons.mjs
import sharp from 'sharp';

const SOURCE = 'scripts/assets/mark-source.png';

/** The shield centred on white; `scale` is how much of the square's height it fills. */
async function icon(size, scale) {
  const mark = await sharp(SOURCE).resize({ height: Math.round(size * scale) }).toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: '#FFFFFF' } })
    .composite([{ input: mark, gravity: 'center' }])
    .png();
}

const jobs = [
  ['public/icons/icon-192.png', 192, 0.78],
  ['public/icons/icon-512.png', 512, 0.78],
  // Maskable: Android may crop to a circle, so keep the shield inside the middle 60%.
  ['public/icons/icon-maskable-512.png', 512, 0.58],
  ['public/icons/apple-touch-icon.png', 180, 0.72],
  ['src/app/icon.png', 64, 0.92],
];
for (const [file, size, scale] of jobs) {
  await (await icon(size, scale)).toFile(file);
  console.log('wrote', file);
}
