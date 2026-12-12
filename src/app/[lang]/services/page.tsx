import PageHeader from '@/components/PageHeader';
import ServicesDirectory from '@/components/services/ServicesDirectory';
import { loadPage, titleFrom } from '@/lib/page';

export const generateMetadata = ({ params }: PageProps<'/[lang]/services'>) => titleFrom(params, 'nav_services');

export default async function ServicesPage({ params }: PageProps<'/[lang]/services'>) {
  const { dict } = await loadPage(params);
  return (
    <section className="page-section">
      <div className="container">
        <PageHeader sub={dict.verified_service_points} title={dict.nav_services} desc={dict.services_desc} />
        <ServicesDirectory />
      </div>
    </section>
  );
}
