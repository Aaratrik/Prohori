import GuideCard from '@/components/GuideCard';
import PageHeader from '@/components/PageHeader';
import { data } from '@/lib/data';
import { loadPage, titleFrom } from '@/lib/page';

export const generateMetadata = ({ params }: PageProps<'/[lang]/guides'>) => titleFrom(params, 'nav_guides');

export default async function GuidesPage({ params }: PageProps<'/[lang]/guides'>) {
  const { lang, dict } = await loadPage(params);
  return (
    <section className="page-section">
      <div className="container">
        <PageHeader sub={dict.guides_section_sub} title={dict.guides_section_title} desc={dict.guides_section_desc} />
        <div className="guides-grid">
          {data.guides.map((g) => (
            <GuideCard key={g.id} guide={g} lang={lang} dict={dict} />
          ))}
        </div>
      </div>
    </section>
  );
}
