import type { MetadataRoute } from 'next';

/** "Add to Home Screen": how PROHORI looks and opens when installed. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'প্রহরী PROHORI — Bangladesh Public Safety',
    short_name: 'প্রহরী',
    description:
      'Emergency helplines, SOS, map of verified services, disaster alerts and safety guides for Bangladesh. Works offline. Always call 999 in an emergency.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#F5F8FA',
    theme_color: '#FFFFFF',
    lang: 'bn',
    categories: ['utilities', 'health', 'news'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'জরুরি সেবা / Emergency', url: '/bn/emergency', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'মানচিত্র / Map', url: '/bn/map', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'সতর্কতা / Alerts', url: '/bn/alerts', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
    ],
  };
}
