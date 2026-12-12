'use client';

import { useSearchParams } from 'next/navigation';
import MapExplorer from './MapExplorer';

/** Full map page: `?focus=<facility id>` opens the map on that place (used by Find Services). */
export default function MapFromUrl() {
  const focus = useSearchParams().get('focus');
  return <MapExplorer key={focus ?? 'all'} height={620} focusId={focus} />;
}
