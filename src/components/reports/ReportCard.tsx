'use client';

import { useI18n } from '@/components/providers/I18nProvider';
import { data, pick } from '@/lib/data';
import type { Report } from '@/lib/store';
import type { IncidentStatus } from '@/lib/types';

export const REPORT_CATEGORIES = ['hazard', 'road_block', 'fire', 'flood', 'accident'] as const;
export type ReportCategory = (typeof REPORT_CATEGORIES)[number];

export const CATEGORY_ICON: Record<string, string> = {
  hazard: 'fa-triangle-exclamation',
  road_block: 'fa-road-barrier',
  fire: 'fa-fire',
  flood: 'fa-water',
  accident: 'fa-car-burst',
};

export const STATUS_BADGE: Record<IncidentStatus, string> = {
  DRAFT: 'badge-info',
  SUBMITTED: 'badge-warning',
  UNDER_REVIEW: 'badge-info',
  VERIFIED_PUBLISHED: 'badge-verified',
  REJECTED: 'badge-emergency',
  RESOLVED: 'badge-verified',
};

export function useReportLabels() {
  const { lang, dict } = useI18n();
  const category = (c: string) =>
    (REPORT_CATEGORIES as readonly string[]).includes(c) ? dict[`report_cat_${c as ReportCategory}`] : c;
  const district = (id: string) => {
    const d = data.districts.find((x) => x.id === id);
    return d ? pick(d, 'name', lang) : id;
  };
  return { category, district, status: (s: IncidentStatus) => dict[`status_${s}`] };
}

/** One incident report as a card. */
export default function ReportCard({ report: r }: { report: Report }) {
  const { lang, dict } = useI18n();
  const labels = useReportLabels();

  return (
    <article className="card" style={{ marginBottom: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap', marginBottom: 8 }}>
        <span className="badge badge-info">
          <i className={`fa-solid ${CATEGORY_ICON[r.category] ?? 'fa-circle-info'}`}></i> {labels.category(r.category)}
        </span>
        {r.queued ? (
          <span className="badge badge-warning">
            <i className="fa-solid fa-clock"></i> {dict.report_waiting}
          </span>
        ) : (
          <span className={`badge ${STATUS_BADGE[r.status]}`}>{labels.status(r.status)}</span>
        )}
      </div>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>{pick(r, 'title', lang)}</h3>
      <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 8 }}>
        <i className="fa-solid fa-location-dot"></i> {r.location}
        {r.district && <>, {labels.district(r.district)}</>} &nbsp;•&nbsp; {r.timestamp}
      </p>
      <p style={{ fontSize: 14, lineHeight: 1.6 }}>{pick(r, 'description', lang)}</p>
      {r.queued && (
        <p style={{ fontSize: 12, color: 'var(--warning)', marginTop: 8, fontWeight: 600 }}>
          <i className="fa-solid fa-wifi"></i> {dict.report_waiting_note}
        </p>
      )}
      {r.moderated_by && (r.status === 'VERIFIED_PUBLISHED' || r.status === 'RESOLVED') && (
        <p style={{ fontSize: 12, color: 'var(--success)', marginTop: 8, fontWeight: 600 }}>
          <i className="fa-solid fa-circle-check"></i> {dict.verified_by}: {r.moderated_by}
        </p>
      )}
    </article>
  );
}
