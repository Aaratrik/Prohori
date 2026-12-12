import type { Dictionary } from '@/app/[lang]/dictionaries';
import { pick } from '@/lib/data';
import type { Helpline, Locale } from '@/lib/types';

/** A national helpline with a tap-to-call button. */
export default function HelplineCard({
  helpline: h,
  lang,
  dict,
  showVerifiedDate = true,
}: {
  helpline: Helpline;
  lang: Locale;
  dict: Dictionary;
  showVerifiedDate?: boolean;
}) {
  return (
    <div className={`emergency-service-card${h.urgent ? ' urgent' : ''}`}>
      <div>
        <div className="service-card-top">
          <div className="service-icon-box">
            <i className={`fa-solid ${h.icon}`}></i>
          </div>
          <span className={`badge ${h.urgent ? 'badge-emergency' : 'badge-verified'}`}>{dict.verified_badge}</span>
        </div>
        <h3 className="service-card-title">{pick(h, 'name', lang)}</h3>
        <p className="service-card-desc">{pick(h, 'desc', lang)}</p>
      </div>
      <div>
        <div className="service-meta-info">
          <span>
            <strong>{dict.official_source}:</strong> {h.source}
          </span>
          {showVerifiedDate ? (
            <span>
              <strong>{dict.last_verified}:</strong> {h.verified_date} ({h.hours})
            </span>
          ) : (
            <span>
              <strong>Hours:</strong> {h.hours}
            </span>
          )}
        </div>
        <a href={`tel:${h.number}`} className="service-call-action">
          <span>
            <i className="fa-solid fa-phone"></i> {h.number}
          </span>
          <span style={{ fontSize: 12, textTransform: 'uppercase' }}>{dict.call_now}</span>
        </a>
      </div>
    </div>
  );
}
