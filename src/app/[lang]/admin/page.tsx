import AdminPanel from '@/components/admin/AdminPanel';
import PageHeader from '@/components/PageHeader';
import { loadPage, titleFrom } from '@/lib/page';

export const generateMetadata = async ({ params }: PageProps<'/[lang]/admin'>) => ({
  ...(await titleFrom(params, 'nav_admin')),
  robots: { index: false },
});

export default async function AdminPage({ params }: PageProps<'/[lang]/admin'>) {
  const { dict } = await loadPage(params);
  return (
    <section className="page-section">
      <div className="container">
        <PageHeader sub={dict.admin_sub} title={dict.admin_title} />
        <AdminPanel />
      </div>
    </section>
  );
}
