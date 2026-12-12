import Dashboard from '@/components/account/Dashboard';
import PageHeader from '@/components/PageHeader';
import { loadPage, titleFrom } from '@/lib/page';

export const generateMetadata = ({ params }: PageProps<'/[lang]/dashboard'>) => titleFrom(params, 'nav_dashboard');

export default async function DashboardPage({ params }: PageProps<'/[lang]/dashboard'>) {
  const { dict } = await loadPage(params);
  return (
    <section className="page-section">
      <div className="container" style={{ maxWidth: 900 }}>
        <PageHeader title={dict.dash_title} desc={dict.dash_desc} />
        <Dashboard />
      </div>
    </section>
  );
}
