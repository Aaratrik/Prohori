import PageHeader from '@/components/PageHeader';
import { data, pick } from '@/lib/data';
import { loadPage, titleFrom } from '@/lib/page';

export const generateMetadata = ({ params }: PageProps<'/[lang]/blood'>) => titleFrom(params, 'nav_blood');

export default async function BloodPage({ params }: PageProps<'/[lang]/blood'>) {
  const { lang, dict } = await loadPage(params);
  const division = (id: string) => {
    const d = data.divisions.find((x) => x.id === id);
    return d ? pick(d, 'name', lang) : id;
  };

  return (
    <section className="page-section">
      <div className="container">
        <PageHeader sub={dict.blood_section_sub} title={dict.blood_section_title} desc={dict.blood_section_desc} />
        {data.bloodBanks.map((b) => (
          <div key={b.id} className="card list-card">
            <div style={{ flex: '1 1 320px' }}>
              <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                <span className="badge badge-emergency">
                  <i className="fa-solid fa-droplet"></i> {dict.type_blood}
                </span>
                {b.verified && <span className="badge badge-verified">{dict.verified_badge}</span>}
              </div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--primary)' }}>{pick(b, 'name', lang)}</h2>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: '4px 0' }}>
                <i className="fa-solid fa-location-dot"></i> {pick(b, 'address', lang)} — {division(b.division)}
              </p>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                <strong>{dict.hours}:</strong> {b.hours}
              </p>
            </div>
            <div className="list-card-actions">
              <a href={`tel:${b.phone}`} className="btn btn-emergency btn-sm">
                <i className="fa-solid fa-phone"></i> {dict.blood_call}
              </a>
              {b.mobile && (
                <a href={`tel:${b.mobile}`} className="btn btn-outline btn-sm">
                  <i className="fa-solid fa-mobile-screen"></i> {b.mobile}
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
