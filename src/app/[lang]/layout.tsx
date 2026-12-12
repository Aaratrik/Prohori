import type { Metadata, Viewport } from 'next';
import { Noto_Sans_Bengali, Source_Sans_3 } from 'next/font/google';
import { notFound } from 'next/navigation';
import '@fortawesome/fontawesome-free/css/all.min.css';
import '../globals.css';
import BottomNav from '@/components/BottomNav';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import { I18nProvider } from '@/components/providers/I18nProvider';
import OfflineBanner from '@/components/pwa/OfflineBanner';
import SyncErrors from '@/components/SyncErrors';
import ServiceWorker from '@/components/pwa/ServiceWorker';
import { ToastProvider } from '@/components/providers/ToastProvider';
import { SosProvider } from '@/components/sos/SosProvider';
import TopBar from '@/components/TopBar';
import { getDictionary, hasLocale, locales } from './dictionaries';

const sourceSans = Source_Sans_3({ subsets: ['latin'], variable: '--font-source' });
const notoBengali = Noto_Sans_Bengali({ subsets: ['bengali'], variable: '--font-noto-bengali' });

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: '#FFFFFF',
};

export async function generateMetadata({ params }: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params;
  const isBn = lang === 'bn';
  return {
    title: {
      default: isBn
        ? 'প্রহরী (PROHORI) — বাংলাদেশ পাবলিক সেফটি প্ল্যাটফর্ম'
        : 'PROHORI (প্রহরী) — Bangladesh Public Safety Platform',
      template: isBn ? '%s | প্রহরী' : '%s | PROHORI',
    },
    description:
      "PROHORI (প্রহরী) is Bangladesh's all-in-one public safety platform offering emergency contacts (999, 16163), interactive maps, disaster alerts, and preparedness tools.",
    keywords: ['Prohori', 'প্রহরী', 'Bangladesh Emergency', '999 Bangladesh', 'Fire Service', 'Disaster Management', 'Cyclone Alert'],
    openGraph: {
      title: 'PROHORI (প্রহরী) — Bangladesh Public Safety Platform',
      description:
        'Making safety information, emergency resources, and disaster awareness accessible to people across all 64 districts of Bangladesh.',
      type: 'website',
    },
    alternates: { languages: { bn: '/bn', en: '/en' } },
    applicationName: 'PROHORI',
    appleWebApp: { capable: true, title: 'প্রহরী', statusBarStyle: 'black-translucent' },
    icons: { apple: '/icons/apple-touch-icon.png' },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <html lang={lang} className={`${sourceSans.variable} ${notoBengali.variable}`}>
      <body className={lang === 'bn' ? 'lang-bn' : 'lang-en'}>
        <I18nProvider lang={lang} dict={dict}>
          <ToastProvider>
            <SosProvider>
              <a href="#mainContent" className="skip-link">
                {dict.skip_to_content}
              </a>
              <TopBar lang={lang} dict={dict} />
              <Header lang={lang} dict={dict} />
              <OfflineBanner />
              <BottomNav lang={lang} dict={dict} />
              <main id="mainContent" tabIndex={-1} style={{ flex: 1, outline: 'none' }}>
                {children}
              </main>
              <Footer lang={lang} dict={dict} />
              <ServiceWorker />
              <SyncErrors />
            </SosProvider>
          </ToastProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
