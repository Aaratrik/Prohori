import PageHeader from '@/components/PageHeader';
import { data, formatNumber, pick } from '@/lib/data';
import { loadPage, titleFrom } from '@/lib/page';

export const generateMetadata = ({ params }: PageProps<'/[lang]/missing'>) => titleFrom(params, 'nav_missing');

export default async function MissingPage({ params }: PageProps<'/[lang]/missing'>) {
  const { lang, dict } = await loadPage(params);

  return (
    <section className="page-section">
      <div className="container">
        <PageHeader sub={dict.missing_section_sub} title={dict.missing_section_title} desc={dict.missing_section_desc} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))', gap: '1.5rem' }}>
          {data.missingPersons.map((m) => (
            <article key={m.id} className="card" style={{ borderTop: '4px solid var(--warning)' }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                <span className="badge badge-warning">{dict.missing_badge_case}</span>
                <span className="badge badge-verified">{dict.missing_badge_verified}</span>
              </div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--primary)', marginBottom: 8 }}>
                {lang === 'bn' ? m.name_bn : m.name}
              </h2>
              <dl style={{ fontSize: 14, display: 'grid', gap: 6, marginBottom: '1rem' }}>
                <div>
                  <dt style={{ display: 'inline', fontWeight: 700 }}>{dict.missing_last_seen}: </dt>
                  <dd style={{ display: 'inline', margin: 0 }}>
                    {pick(m, 'last_seen_location', lang)} ({formatNumber(m.last_seen_date, lang)})
                  </dd>
                </div>
                <div>
                  <dt style={{ display: 'inline', fontWeight: 700 }}>{dict.missing_case_no}: </dt>
                  <dd style={{ display: 'inline', margin: 0 }}>{m.gd_case_no}</dd>
                </div>
                <div>
                  <dt style={{ display: 'inline', fontWeight: 700 }}>{dict.missing_contact_authority}: </dt>
                  <dd style={{ display: 'inline', margin: 0 }}>{m.reporting_authority}</dd>
                </div>
              </dl>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: '1rem' }}>{pick(m, 'notes', lang)}</p>
              <a href={`tel:${m.contact_phone}`} className="btn btn-primary btn-sm">
                <i className="fa-solid fa-phone"></i> {dict.missing_contact_officer}
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
