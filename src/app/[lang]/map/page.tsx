import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import MapExplorer from '@/components/map/MapExplorer';
import MapFromUrl from '@/components/map/MapFromUrl';
import { getDictionary, hasLocale } from '../dictionaries';

export async function generateMetadata({ params }: PageProps<'/[lang]/map'>): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return { title: (await getDictionary(lang)).nav_map };
}

export default async function MapPage({ params }: PageProps<'/[lang]/map'>) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <section style={{ padding: '2.5rem 0' }}>
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">{dict.map_section_sub}</span>
          <h1 className="section-title">{dict.map_section_title}</h1>
          <p className="section-desc">{dict.map_full_desc}</p>
        </div>
        {/* The address may say which place to open (?focus=...), read in the browser */}
        <Suspense fallback={<MapExplorer height={620} />}>
          <MapFromUrl />
        </Suspense>
      </div>
    </section>
  );
}
