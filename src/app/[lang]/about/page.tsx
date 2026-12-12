import PageHeader from '@/components/PageHeader';
import { backendEnabled } from '@/lib/backend-config';
import { loadPage, titleFrom } from '@/lib/page';

export const generateMetadata = ({ params }: PageProps<'/[lang]/about'>) => titleFrom(params, 'nav_about');

const SOURCES = [
  { en: 'Bangladesh National Portal', bn: 'বাংলাদেশ জাতীয় তথ্য বাতায়ন', url: 'https://bangladesh.gov.bd', note: '' },
  { en: 'Fire Service and Civil Defence', bn: 'ফায়ার সার্ভিস ও সিভিল ডিফেন্স', url: 'https://fireservice.gov.bd', note: '16163' },
  { en: 'Department of Disaster Management (DDM)', bn: 'দুর্যোগ ব্যবস্থাপনা অধিদপ্তর', url: 'https://rapid.ddm.gov.bd', note: '1090' },
  { en: 'Bangladesh Police & 999', bn: 'বাংলাদেশ পুলিশ ও ৯৯৯', url: 'https://police.gov.bd', note: '999' },
  { en: 'Ministry of Women & Children Affairs', bn: 'মহিলা ও শিশু বিষয়ক মন্ত্রণালয়', url: 'https://mowca.gov.bd', note: '109' },
  { en: 'Directorate General of Health Services', bn: 'স্বাস্থ্য অধিদপ্তর', url: 'https://dghs.gov.bd', note: '16263' },
];

const TEXT = {
  en: {
    sub: 'PROJECT MISSION & TRANSPARENCY',
    desc: 'A civic public-safety project that makes emergency resources easy to reach for people across Bangladesh.',
    sourcesTitle: 'Official information sources',
    sourcesText: 'PROHORI does not make up emergency data. Every helpline and safety guide comes from official government portals and civic authorities:',
    hotline: 'Hotline',
    privacyTitle: 'Privacy and disclaimer',
    privacy:
      'Privacy by design: your location is read only after you allow it in your browser, and only to put it into a message you send yourself. PROHORI does no background tracking and never sells personal data.',
    storagePreview: 'In this preview, your account, contacts and reports stay in your own browser.',
    storageBackend:
      'If you sign in, your trusted contacts, checklist and SOS history are stored securely so only you can see them, and you can delete your account and data at any time from My account. Reports are seen only by you and the moderators until they are approved.',
    disclaimer:
      'Disclaimer: PROHORI is an information platform and directory. It does not replace the police, hospital emergency departments or the 999 call centre. In a life-threatening emergency, always call 999 directly.',
  },
  bn: {
    sub: 'প্রকল্পের লক্ষ্য ও স্বচ্ছতা',
    desc: 'বাংলাদেশের মানুষের কাছে জরুরি সেবার তথ্য সহজে পৌঁছে দেওয়ার একটি নাগরিক জননিরাপত্তা উদ্যোগ।',
    sourcesTitle: 'সরকারি তথ্যসূত্র',
    sourcesText: 'প্রহরী কোনো জরুরি তথ্য বানিয়ে দেয় না। প্রতিটি হেল্পলাইন ও নিরাপত্তা নির্দেশিকা সরকারি পোর্টাল ও দায়িত্বশীল কর্তৃপক্ষ থেকে নেওয়া:',
    hotline: 'হটলাইন',
    privacyTitle: 'গোপনীয়তা ও দায়মুক্তি',
    privacy:
      'গোপনীয়তা প্রথমে: আপনি ব্রাউজারে অনুমতি দিলে তবেই আপনার অবস্থান নেওয়া হয়, এবং শুধু আপনার নিজের পাঠানো বার্তায় যোগ করা হয়। প্রহরী গোপনে অবস্থান ট্র্যাক করে না এবং কোনো ব্যক্তিগত তথ্য বিক্রি করে না।',
    storagePreview: 'এই প্রিভিউ সংস্করণে আপনার অ্যাকাউন্ট, পরিচিতি ও রিপোর্ট শুধু আপনার ব্রাউজারেই থাকে।',
    storageBackend:
      'সাইন ইন করলে আপনার বিশ্বস্ত পরিচিতি, চেকলিস্ট ও এসওএস ইতিহাস নিরাপদে সংরক্ষিত থাকে, যা শুধু আপনিই দেখতে পান। আমার অ্যাকাউন্ট থেকে যেকোনো সময় অ্যাকাউন্ট ও তথ্য মুছে ফেলতে পারবেন। অনুমোদনের আগে রিপোর্ট শুধু আপনি ও মডারেটররা দেখতে পান।',
    disclaimer:
      'দায়মুক্তি: প্রহরী একটি তথ্যভিত্তিক প্ল্যাটফর্ম ও ডিরেক্টরি। এটি পুলিশ, হাসপাতালের জরুরি বিভাগ বা ৯৯৯ কল সেন্টারের বিকল্প নয়। জীবন-ঝুঁকিপূর্ণ জরুরি অবস্থায় সবসময় সরাসরি ৯৯৯-এ কল করুন।',
  },
};

export default async function AboutPage({ params }: PageProps<'/[lang]/about'>) {
  const { lang, dict } = await loadPage(params);
  const t = TEXT[lang];

  return (
    <section className="page-section">
      <div className="container" style={{ maxWidth: 900 }}>
        <PageHeader title={dict.nav_about} desc={t.desc} />
        <div style={{ display: 'grid', gap: '2rem' }}>
          <div className="card">
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.75rem' }}>{t.sourcesTitle}</h2>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '1rem' }}>{t.sourcesText}</p>
            <ul style={{ paddingLeft: '1.5rem', lineHeight: 2 }}>
              {SOURCES.map((s) => (
                <li key={s.url}>
                  <strong>{s[lang]}:</strong>{' '}
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.url.replace('https://', '')}
                  </a>
                  {s.note && (
                    <>
                      {' '}
                      ({t.hotline}: <a href={`tel:${s.note}`}>{s.note}</a>)
                    </>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <div className="card">
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.75rem' }}>{t.privacyTitle}</h2>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '0.75rem' }}>{t.privacy}</p>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '0.75rem' }}>{backendEnabled ? t.storageBackend : t.storagePreview}</p>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>{t.disclaimer}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
