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
      <div className="container" style={{ maxWidth: 820 }}>
        <Link href={`/${lang}/guides`} className="btn btn-outline btn-sm no-print" style={{ marginBottom: '1.5rem' }}>
          <i className="fa-solid fa-arrow-left"></i> {dict.back_to_guides}
        </Link>
        <div className="card">
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
            <div className="helpline-icon-box" style={{ fontSize: '1.5rem' }}>
              <i className={`fa-solid ${guide.icon}`}></i>
            </div>
            <div>
              <div className="guide-meta">
                {pick(guide, 'category', lang)} &bull; {formatNumber(guide.read_time, lang)} {dict.read_time_min}
              </div>
              <h1 className="section-title" style={{ fontSize: '1.75rem', margin: 0 }}>{pick(guide, 'title', lang)}</h1>
            </div>
          </div>
          <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{pick(guide, 'summary', lang)}</p>

          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '1rem' }}>{dict.guide_steps}</h2>
          <ol style={{ paddingLeft: '1.25rem', display: 'grid', gap: '0.85rem', marginBottom: '1.5rem' }}>
            {steps.map((step, i) => (
              <li key={i} style={{ lineHeight: 1.6 }}>{step}</li>
            ))}
          </ol>

          <div style={{ padding: '1rem', background: 'var(--warning-light, #FEF3C7)', borderRadius: 'var(--radius-md)', fontSize: 14 }}>
            <i className="fa-solid fa-circle-info"></i> {dict.guide_advisory}
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: '1rem' }}>
            <strong>{dict.source}:</strong> {guide.source}
          </p>
        </div>
      </div>
    </section>
  );
}
