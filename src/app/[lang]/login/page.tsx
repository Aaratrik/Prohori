import AuthForm from '@/components/account/AuthForm';
import { loadPage, titleFrom } from '@/lib/page';

export const generateMetadata = ({ params }: PageProps<'/[lang]/login'>) => titleFrom(params, 'nav_signin');

export default async function LoginPage({ params }: PageProps<'/[lang]/login'>) {
  await loadPage(params);
  return (
    <section className="page-section">
      <div className="container">
        <AuthForm />
      </div>
    </section>
  );
}
