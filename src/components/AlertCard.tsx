import type { Dictionary } from '@/app/[lang]/dictionaries';
import { pick } from '@/lib/data';
import type { HazardAlert, Locale } from '@/lib/types';

const ICONS: Record<string, string> = {
  cyclone: 'fa-tornado',
  flood: 'fa-water',
  lightning: 'fa-bolt',
  earthquake: 'fa-house-crack',
  fire: 'fa-fire',
};

export default function AlertCard({ alert: a, lang, dict }: { alert: HazardAlert; lang: Locale; dict: Dictionary }) {
  const areas = (lang === 'bn' ? a.areas_bn : a.areas_en).join(', ');
  return (
    <div className={`alert-item-card severity-${a.severity}`}>
      <div className="alert-icon-wrap">
        <i className={`fa-solid ${ICONS[a.category] ?? 'fa-triangle-exclamation'}`}></i>
      </div>
      <div className="alert-body">
        <div className="alert-header-row">
          <h3 className="alert-title">{pick(a, 'title', lang)}</h3>
          <span className={`badge ${a.severity === 'high' ? 'badge-emergency' : 'badge-warning'}`}>
            {dict[`severity_${a.severity}`]}
          </span>
        </div>
        <p className="alert-desc">{pick(a, 'instructions', lang)}</p>
        <div className="alert-footer-meta">
          <span>
            <strong>{dict.affected_areas}:</strong> {areas}
          </span>
          <span>
            <strong>{dict.official_source}:</strong> {a.source}
          </span>
          <span>
            <strong>{dict.issued_at}:</strong> {a.issued_at}
          </span>
        </div>
      </div>
    </div>
  );
}
