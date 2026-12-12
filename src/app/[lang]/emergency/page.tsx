import HelplineCard from '@/components/HelplineCard';
import PageHeader from '@/components/PageHeader';
import { data } from '@/lib/data';
import { loadPage, titleFrom } from '@/lib/page';

export const generateMetadata = ({ params }: PageProps<'/[lang]/emergency'>) => titleFrom(params, 'nav_emergency');

export default async function EmergencyPage({ params }: PageProps<'/[lang]/emergency'>) {
  const { lang, dict } = await loadPage(params);

  return (
    <section className="page-section">
      <div className="container">
        <PageHeader title={dict.nav_emergency} desc={dict.emergency_page_desc} />

        <div className="callout-999">
          <div>
            <h2>{dict.emergency_999_title}</h2>
            <p>{dict.emergency_999_desc}</p>
          </div>
          <a href="tel:999" className="btn btn-emergency btn-lg">
            <i className="fa-solid fa-phone" aria-hidden="true"></i> {dict.call_999}
          </a>
        </div>

        <div className="emergency-cards-grid">
          {data.nationalHelplines
            .filter((h) => h.number !== '999')
            .map((h) => (
              <HelplineCard key={h.id} helpline={h} lang={lang} dict={dict} />
            ))}
        </div>
      </div>
    </section>
  );
}
