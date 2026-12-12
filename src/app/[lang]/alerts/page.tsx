import AlertsBoard from '@/components/alerts/AlertsBoard';
import PageHeader from '@/components/PageHeader';
import { loadPage, titleFrom } from '@/lib/page';

export const generateMetadata = ({ params }: PageProps<'/[lang]/alerts'>) => titleFrom(params, 'nav_alerts');

export default async function AlertsPage({ params }: PageProps<'/[lang]/alerts'>) {
  const { dict } = await loadPage(params);
  return (
    <section className="page-section alerts-section">
      <div className="container">
        <PageHeader sub={dict.alerts_section_sub} title={dict.alerts_section_title} desc={dict.alerts_section_desc} />
        <AlertsBoard showFilter />
      </div>
    </section>
  );
}
