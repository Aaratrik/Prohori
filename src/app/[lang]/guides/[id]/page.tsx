import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { hasLocale } from '@/app/[lang]/dictionaries';
import { data, formatNumber, pick } from '@/lib/data';
import { loadPage } from '@/lib/page';

export function generateStaticParams() {
  return data.guides.map((g) => ({ id: g.id }));
}

export async function generateMetadata({ params }: PageProps<'/[lang]/guides/[id]'>): Promise<Metadata> {
  const { lang, id } = await params;
  const guide = data.guides.find((g) => g.id === id);
  if (!guide || !hasLocale(lang)) return {};
  return { title: pick(guide, 'title', lang), description: pick(guide, 'summary', lang) };
}

export default async function GuidePage({ params }: PageProps<'/[lang]/guides/[id]'>) {
  const { lang, dict } = await loadPage(params);
  const { id } = await params;
  const guide = data.guides.find((g) => g.id === id);
  if (!guide) notFound();
  const steps = lang === 'bn' ? guide.steps_bn : guide.steps_en;

  return (
    <section className="page-section">
      <div className="container" style={{ maxWidth: 760 }}>
        <p className="no-print" style={{ marginBottom: '1.25rem' }}>
          <Link href={`/${lang}/guides`}>← {dict.back_to_guides}</Link>
        </p>
        <p className="guide-meta">
          {pick(guide, 'category', lang)} · {formatNumber(guide.read_time, lang)} {dict.read_time_min}
        </p>
        <h1 className="section-title" style={{ marginBottom: '0.75rem' }}>{pick(guide, 'title', lang)}</h1>
        <p className="section-desc" style={{ marginBottom: '2rem' }}>{pick(guide, 'summary', lang)}</p>

        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>{dict.guide_steps}</h2>
        <ol className="guide-steps">
          {steps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>

        <p className="note">{dict.guide_advisory}</p>
        <p className="meta" style={{ marginTop: '1rem' }}>
          {dict.source}: {guide.source}
        </p>
      </div>
    </section>
  );
}
