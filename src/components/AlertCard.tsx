import type { Dictionary } from '@/app/[lang]/dictionaries';
import { pick } from '@/lib/data';
import type { HazardAlert, Locale } from '@/lib/types';

const BADGE: Record<string, string> = { high: 'badge-emergency', medium: 'badge-warning', low: 'badge-info' };

export default function AlertCard({ alert: a, lang, dict }: { alert: HazardAlert; lang: Locale; dict: Dictionary }) {
  const areas = (lang === 'bn' ? a.areas_bn : a.areas_en).join(', ');
  return (
    <article className={`alert-item-card severity-${a.severity}`}>
      <div className="alert-header-row">
        <h3 className="alert-title">{pick(a, 'title', lang)}</h3>
        <span className={`badge ${BADGE[a.severity] ?? 'badge-info'}`}>{dict[`severity_${a.severity}`]}</span>
      </div>
      <p className="alert-desc">{pick(a, 'instructions', lang)}</p>
      <div className="alert-footer-meta">
        <span>
          {dict.affected_areas}: {areas}
        </span>
        <span>
          {dict.issued_at}: {a.issued_at}
        </span>
        <span>
          {dict.official_source}: {a.source}
        </span>
      </div>
    </article>
  );
}
