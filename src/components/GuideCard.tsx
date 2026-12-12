import Link from 'next/link';
import type { Dictionary } from '@/app/[lang]/dictionaries';
import { formatNumber, pick } from '@/lib/data';
import type { Guide, Locale } from '@/lib/types';

export default function GuideCard({ guide: g, lang, dict }: { guide: Guide; lang: Locale; dict: Dictionary }) {
  return (
    <div className="guide-card">
      <div className="guide-thumb-banner">
        <i className={`fa-solid ${g.icon}`}></i>
      </div>
      <div className="guide-card-content">
        <div>
          <div className="guide-meta">
            {pick(g, 'category', lang)} &bull; {formatNumber(g.read_time, lang)} {dict.read_time_min}
          </div>
          <h3 className="guide-title">{pick(g, 'title', lang)}</h3>
          <p className="guide-summary">{pick(g, 'summary', lang)}</p>
        </div>
        <Link href={`/${lang}/guides/${g.id}`} className="btn btn-outline btn-sm">
          {dict.read_guide} <i className="fa-solid fa-arrow-right"></i>
        </Link>
      </div>
    </div>
  );
}
