import type { Dictionary } from '@/app/[lang]/dictionaries';
import { formatNumber, pick } from '@/lib/data';
import type { Helpline, Locale } from '@/lib/types';

/** A national helpline with a call button. */
export default function HelplineCard({
  helpline: h,
  lang,
  dict,
}: {
  helpline: Helpline;
  lang: Locale;
  dict: Dictionary;
  showVerifiedDate?: boolean;
}) {
  return (
    <div className={`helpline${h.urgent && h.number === '999' ? ' urgent' : ''}`}>
      <div>
        <h3>{pick(h, 'name', lang)}</h3>
        <p>{pick(h, 'desc', lang)}</p>
        <p className="meta" style={{ marginTop: '0.4rem' }}>
          {dict.official_source}: {h.source}
        </p>
      </div>
      <div className="helpline-foot">
        <span className="helpline-number">{formatNumber(h.number, lang)}</span>
        <a href={`tel:${h.number}`} className={`btn btn-sm ${h.number === '999' ? 'btn-emergency' : 'btn-primary'}`}>
          <i className="fa-solid fa-phone" aria-hidden="true"></i> {dict.call_now}
        </a>
      </div>
    </div>
  );
}
