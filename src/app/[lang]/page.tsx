import Link from 'next/link';
import AlertsBoard from '@/components/alerts/AlertsBoard';
import { data, formatNumber, helplineShortName } from '@/lib/data';
import { loadPage } from '@/lib/page';
import type { Dictionary } from './dictionaries';

export default async function HomePage({ params }: PageProps<'/[lang]'>) {
  const { lang, dict } = await loadPage(params);
  const base = `/${lang}`;

  const sections: [string, keyof Dictionary, keyof Dictionary][] = [
    ['/map', 'nav_map', 'home_map_desc'],
    ['/services', 'nav_services', 'services_desc'],
    ['/guides', 'nav_guides', 'home_guides_desc'],
    ['/planner', 'nav_planner', 'home_planner_desc'],
    ['/reports', 'nav_reports', 'home_reports_desc'],
    ['/blood', 'nav_blood', 'home_blood_desc'],
  ];

  return (
    <>
      <section className="home-intro">
        <div className="container home-intro-grid">
          <div>
            <h1 className="home-title">{dict.hero_title}</h1>
            <p className="home-lead">{dict.hero_subtitle}</p>
            <div className="home-actions">
              <a href="tel:999" className="btn btn-emergency btn-lg">
                <i className="fa-solid fa-phone" aria-hidden="true"></i> {dict.call_999}
              </a>
              <Link href={`${base}/services`} className="btn btn-outline btn-lg">
                {dict.hero_btn_services}
              </Link>
            </div>
          </div>

          <aside className="numbers-panel" aria-labelledby="numbersTitle">
            <h2 id="numbersTitle">{dict.quick_access_title}</h2>
            <p className="meta">{dict.quick_access_desc}</p>
            <ul className="numbers-list">
              {data.nationalHelplines.slice(0, 6).map((h) => (
                <li key={h.id}>
                  <a href={`tel:${h.number}`}>
                    <span className={`num${h.number === '999' ? ' urgent' : ''}`}>{formatNumber(h.number, lang)}</span>
                    <span className="label">{helplineShortName(h, lang)}</span>
                  </a>
                </li>
              ))}
            </ul>
            <p style={{ padding: '0.25rem 0 0.5rem' }}>
              <Link href={`${base}/emergency`} className="link-arrow">
                {dict.all_numbers} →
              </Link>
            </p>
          </aside>
        </div>
      </section>

      <section className="home-block">
        <div className="container">
          <div className="section-row">
            <h2>{dict.alerts_section_title}</h2>
            <Link href={`${base}/alerts`} className="link-arrow">
              {dict.all_alerts} →
            </Link>
          </div>
          <AlertsBoard limit={2} />
        </div>
      </section>

      <section className="home-block">
        <div className="container">
          <div className="section-row">
            <h2>{dict.home_sections_title}</h2>
          </div>
          <div className="section-links">
            {sections.map(([path, title, desc]) => (
              <Link key={path} href={base + path} className="section-link">
                <strong>{dict[title]}</strong>
                <span>{dict[desc]}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
