import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import HelplineCard from '@/components/HelplineCard';
import { data } from '@/lib/data';
import { getDictionary, hasLocale } from '../dictionaries';

export async function generateMetadata({ params }: PageProps<'/[lang]/emergency'>): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return { title: dict.nav_emergency };
}

export default async function EmergencyPage({ params }: PageProps<'/[lang]/emergency'>) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <section style={{ padding: '3rem 0' }}>
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">24/7 RAPID DISPATCH</span>
          <h1 className="section-title">{dict.nav_emergency}</h1>
          <p className="section-desc">Direct verified emergency lines. Click on any contact to place an immediate call.</p>
        </div>

        <div
          style={{
            background: 'var(--emergency-light)',
            border: '1px solid rgba(198,40,40,0.3)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.5rem',
            marginBottom: '2rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <h2 style={{ color: 'var(--emergency)', fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.25rem' }}>
              <i className="fa-solid fa-triangle-exclamation"></i> Immediate Life Danger? Call 999
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--text)', margin: 0 }}>
              Free national hotline connecting police control, fire dispatch, and ambulance services across all upazilas.
            </p>
          </div>
          <a href="tel:999" className="btn btn-emergency btn-lg">
            <i className="fa-solid fa-phone"></i> CALL 999 NOW
          </a>
        </div>

        <div className="emergency-cards-grid">
          {data.nationalHelplines.map((h) => (
            <HelplineCard key={h.id} helpline={h} lang={lang} dict={dict} showVerifiedDate={false} />
          ))}
        </div>
      </div>
    </section>
  );
}
