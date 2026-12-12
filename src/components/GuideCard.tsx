import Link from 'next/link';
import type { Dictionary } from '@/app/[lang]/dictionaries';
import { formatNumber, pick } from '@/lib/data';
import type { Guide, Locale } from '@/lib/types';

export default function GuideCard({ guide: g, lang, dict }: { guide: Guide; lang: Locale; dict: Dictionary }) {
  return (
    <Link href={`/${lang}/guides/${g.id}`} className="guide-card">
      <div className="guide-meta">
        {pick(g, 'category', lang)} · {formatNumber(g.read_time, lang)} {dict.read_time_min}
      </div>
      <h3 className="guide-title">{pick(g, 'title', lang)}</h3>
      <p className="guide-summary">{pick(g, 'summary', lang)}</p>
    </Link>
  );
}
