import type { Metadata } from 'next';
import Link from 'next/link';
import HelplineCard from '@/components/HelplineCard';
import PageHeader from '@/components/PageHeader';
import { data } from '@/lib/data';
import { NAV_ITEMS } from '@/lib/nav';
import { loadPage, titleFrom } from '@/lib/page';

export const generateMetadata = async ({ params }: PageProps<'/[lang]/offline'>): Promise<Metadata> => ({
  ...(await titleFrom(params, 'offline_title')),
  robots: { index: false },
});

/** Shown by the service worker when a page was not saved and there is no internet. */
export default async function OfflinePage({ params }: PageProps<'/[lang]/offline'>) {
  const { lang, dict } = await loadPage(params);
  const saved = NAV_ITEMS.filter((i) => i.key !== 'nav_admin');

  return (
    <section className="page-section">
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
          <i className="fa-solid fa-wifi" style={{ fontSize: '2.5rem', color: 'var(--text-muted)' }}></i>
        </div>
        <PageHeader title={dict.offline_title} desc={dict.offline_desc} />
        <a href="tel:999" className="btn btn-emergency btn-lg" style={{ display: 'flex', justifyContent: 'center', maxWidth: 420, margin: '0 auto 2rem' }}>
          <i className="fa-solid fa-phone"></i> {dict.sos_call_999}
        </a>
        <div className="emergency-cards-grid" style={{ marginBottom: '2.5rem' }}>
          {data.nationalHelplines.map((h) => (
            <HelplineCard key={h.id} helpline={h} lang={lang} dict={dict} showVerifiedDate={false} />
          ))}
        </div>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '1rem' }}>{dict.offline_saved_pages}</h2>
        <div className="chip-row">
          {saved.map((i) => (
            <Link key={i.key} href={`/${lang}${i.path}`} className="btn btn-outline btn-sm">
              <i className={`fa-solid ${i.icon}`}></i> {dict[i.key]}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
