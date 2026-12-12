import Link from 'next/link';
import { notFound } from 'next/navigation';
import AlertCard from '@/components/AlertCard';
import GuideCard from '@/components/GuideCard';
import HelplineCard from '@/components/HelplineCard';
import { data } from '@/lib/data';
import { getDictionary, hasLocale } from './dictionaries';

const headerRow = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-end',
  flexWrap: 'wrap',
  gap: '1rem',
} as const;

export default async function HomePage({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const base = `/${lang}`;

  return (
    <>
      {/* HERO */}
      <div className="hero-section">
        <div className="container hero-grid">
          <div>
            <div className="hero-badge-pill">
              <i className="fa-solid fa-shield-heart"></i>
              <span>{dict.hero_badge}</span>
            </div>
            <h1 className="hero-title">{dict.hero_title}</h1>
            <p className="hero-desc">{dict.hero_subtitle}</p>
            <div className="hero-ctas">
              <Link href={`${base}/emergency`} className="btn btn-emergency btn-lg">
                <i className="fa-solid fa-phone-volume"></i> <span>{dict.hero_btn_emergency}</span>
              </Link>
              <Link href={`${base}/map`} className="btn btn-accent btn-lg">
                <i className="fa-solid fa-map-location-dot"></i> <span>{dict.hero_btn_map}</span>
              </Link>
              <Link href={`${base}/services`} className="btn btn-outline-light btn-lg">
                <span>{dict.hero_btn_services}</span>
              </Link>
            </div>
            <div className="hero-stats-row">
              {[
                [dict.stat_divisions, 'Administrative Coverage'],
                [dict.stat_districts, 'Verified Service Points'],
                [dict.stat_helpline, 'Direct Toll-Free Access'],
                [dict.stat_verified, 'Official Sources Only'],
              ].map(([num, label]) => (
                <div className="stat-item" key={label}>
                  <span className="stat-num">{num}</span>
                  <span className="stat-label">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* SOS quick card. The full SOS flow moves over in the next step. */}
          <div>
            <div className="hero-sos-card">
              <Link href={`${base}/emergency`} className="sos-shield-interactive" aria-label="Emergency assistance SOS">
                <span className="sos-shield-title">SOS</span>
                <span className="sos-shield-sub">{dict.sos_button_sub}</span>
              </Link>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#fff', marginBottom: '0.4rem' }}>
                {dict.sos_card_title}
              </h3>
              <p style={{ fontSize: '0.875rem', color: '#CBD5E1', lineHeight: 1.5 }}>{dict.sos_card_desc}</p>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', marginTop: '1.25rem' }}>
                <a href="tel:999" className="btn btn-sm btn-outline-light">
                  <i className="fa-solid fa-phone"></i> 999
                </a>
              </div>
              <p className="hero-sos-disclaimer">{dict.sos_disclaimer}</p>
            </div>
          </div>
        </div>
      </div>

      {/* NATIONAL HELPLINES */}
      <section className="quick-access-section">
        <div className="container">
          <div className="section-header">
            <span className="section-subtitle">{dict.quick_access_sub}</span>
            <h2 className="section-title">{dict.quick_access_title}</h2>
            <p className="section-desc">{dict.quick_access_desc}</p>
          </div>
          <div className="emergency-cards-grid">
            {data.nationalHelplines.map((h) => (
              <HelplineCard key={h.id} helpline={h} lang={lang} dict={dict} />
            ))}
          </div>
        </div>
      </section>

      {/* MAP TEASER — the interactive map moves over in a later step */}
      <section className="map-view-section">
        <div className="container">
          <div className="section-header" style={headerRow}>
            <div>
              <span className="section-subtitle">{dict.map_section_sub}</span>
              <h2 className="section-title">{dict.map_section_title}</h2>
              <p className="section-desc">{dict.map_section_desc}</p>
            </div>
            <Link href={`${base}/map`} className="btn btn-secondary">
              <span>{dict.view_full_directory}</span> <i className="fa-solid fa-arrow-right"></i>
            </Link>
          </div>
        </div>
      </section>

      {/* ALERTS */}
      <section className="alerts-section">
        <div className="container">
          <div className="section-header" style={headerRow}>
            <div>
              <span className="section-subtitle">{dict.alerts_section_sub}</span>
              <h2 className="section-title">{dict.alerts_section_title}</h2>
              <p className="section-desc">{dict.alerts_section_desc}</p>
            </div>
            <Link href={`${base}/alerts`} className="btn btn-outline">
              All Notices <i className="fa-solid fa-arrow-right"></i>
            </Link>
          </div>
          <div className="alerts-list-wrap">
            {data.alerts.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                {dict.no_active_alerts}
              </div>
            ) : (
              data.alerts.map((a) => <AlertCard key={a.id} alert={a} lang={lang} dict={dict} />)
            )}
          </div>
        </div>
      </section>

      {/* SAFETY GUIDES */}
      <section style={{ padding: '3.5rem 0', background: 'var(--bg)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-subtitle">{dict.guides_section_sub}</span>
            <h2 className="section-title">{dict.guides_section_title}</h2>
            <p className="section-desc">{dict.guides_section_desc}</p>
          </div>
          <div className="guides-grid">
            {data.guides.map((g) => (
              <GuideCard key={g.id} guide={g} lang={lang} dict={dict} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
