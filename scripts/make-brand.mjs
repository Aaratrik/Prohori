// Makes the logo files used on the site from the original (public/brand/logo-original.jpg, on black).
// Run: node scripts/make-brand.mjs  (then `npm run icons` for the app icons)
//
// The original is on black with white hands and lettering, which would vanish on a white page.
// For the light version: black becomes transparent, the faint glow is dropped, and white/grey parts become dark ink.
import sharp from 'sharp';

const SRC = 'public/brand/logo-original.jpg';
const INK = [31, 33, 23]; // --ink

/** Crop areas in the 1254×1254 original. */
const CROPS = {
  mark: { left: 330, top: 118, width: 600, height: 650 }, // shield only
  full: { left: 290, top: 118, width: 680, height: 970 }, // shield, wordmark and tagline
};

async function cutOut(crop, { invertWhite }) {
  const { data, info } = await sharp(SRC).extract(crop).raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(info.width * info.height * 4);
  for (let p = 0; p < info.width * info.height; p++) {
    const r = data[p * 3], g = data[p * 3 + 1], b = data[p * 3 + 2];
    const v = Math.max(r, g, b);
    const x = crop.left + (p % info.width), y = crop.top + Math.floor(p / info.width);
    // Opacity from brightness: the background is near black, the faint glow sits around 30–50.
    let a = Math.min(1, Math.max(0, (v - 45) / 50));
    if (crop === CROPS.mark && ((x > 760 && y > 715) || y > 752)) a = 0; // keep the letter below out of the shield crop
    let [R, G, B] = [r, g, b];
    const sat = v === 0 ? 0 : (v - Math.min(r, g, b)) / v;
    if (invertWhite && sat < 0.25) [R, G, B] = INK; // white/grey parts → dark ink
    out.set([R, G, B, Math.round(a * 255)], p * 4);
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } }).trim({ threshold: 1 });
}

const jobs = [
  ['public/brand/mark-light.png', 'mark', true, 256], // header, on white
  ['public/brand/logo-light.png', 'full', true, 560], // footer / About, on white
  ['public/brand/mark-dark.png', 'mark', false, 256], // high contrast mode, on black
  ['public/brand/logo-dark.png', 'full', false, 560],
  ['scripts/assets/mark-source.png', 'mark', true, 1024], // used by make-icons.mjs
];
for (const [file, crop, invertWhite, height] of jobs) {
  const img = await cutOut(CROPS[crop], { invertWhite });
  await img.resize({ height }).png({ compressionLevel: 9 }).toFile(file);
  console.log('wrote', file);
}
