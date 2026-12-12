import PageHeader from '@/components/PageHeader';
import ReportsBoard from '@/components/reports/ReportsBoard';
import { loadPage, titleFrom } from '@/lib/page';

export const generateMetadata = ({ params }: PageProps<'/[lang]/reports'>) => titleFrom(params, 'nav_reports');

export default async function ReportsPage({ params }: PageProps<'/[lang]/reports'>) {
  const { dict } = await loadPage(params);
  return (
    <section className="page-section">
      <div className="container" style={{ maxWidth: 900 }}>
        <PageHeader sub={dict.report_section_sub} title={dict.report_section_title} desc={dict.report_section_desc} />
        <ReportsBoard />
      </div>
    </section>
  );
}
