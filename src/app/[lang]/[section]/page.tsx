import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { NAV_ITEMS, PENDING_SECTIONS } from '@/lib/nav';
import { getDictionary, hasLocale, locales } from '../dictionaries';

/**
 * Placeholder for sections not moved over from the old site yet.
 * Known sections are prerendered; unknown addresses wait for the server and get a 404.
 */
export const instant = false;

export async function generateStaticParams() {
  return locales.flatMap((lang) => PENDING_SECTIONS.map((section) => ({ lang, section })));
}

export async function generateMetadata({ params }: PageProps<'/[lang]/[section]'>): Promise<Metadata> {
  const { lang, section } = await params;
  const item = NAV_ITEMS.find((i) => i.path === `/${section}`);
  if (!hasLocale(lang) || !item) return {};
  const dict = await getDictionary(lang);
  return { title: dict[item.key] };
}

export default async function PendingSection({ params }: PageProps<'/[lang]/[section]'>) {
  const { lang, section } = await params;
  if (!hasLocale(lang)) notFound();
  const item = NAV_ITEMS.find((i) => i.path === `/${section}`);
  if (!item) notFound();
  const dict = await getDictionary(lang);

  return (
    <section style={{ padding: '4rem 0' }}>
      <div className="container" style={{ textAlign: 'center' }}>
        <i className={`fa-solid ${item.icon}`} style={{ fontSize: '2.5rem', color: 'var(--secondary)', marginBottom: '1rem', display: 'inline-block' }}></i>
        <h1 className="section-title">{dict[item.key]}</h1>
        <p className="section-desc" style={{ margin: '0.5rem auto 1.5rem' }}>
          {lang === 'bn' ? 'এই অংশটি শীঘ্রই আসছে।' : 'This section is coming soon.'}
        </p>
        <Link href={`/${lang}/emergency`} className="btn btn-emergency">
          <i className="fa-solid fa-phone-volume"></i> {dict.hero_btn_emergency}
        </Link>
      </div>
    </section>
  );
}
