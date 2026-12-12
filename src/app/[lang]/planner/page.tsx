import PageHeader from '@/components/PageHeader';
import Checklist from '@/components/planner/Checklist';
import { loadPage, titleFrom } from '@/lib/page';

export const generateMetadata = ({ params }: PageProps<'/[lang]/planner'>) => titleFrom(params, 'nav_planner');

export default async function PlannerPage({ params }: PageProps<'/[lang]/planner'>) {
  const { dict } = await loadPage(params);
  return (
    <section className="page-section">
      <div className="container">
        <PageHeader sub={dict.planner_section_sub} title={dict.planner_section_title} desc={dict.planner_section_desc} />
        <Checklist />
      </div>
    </section>
  );
}
