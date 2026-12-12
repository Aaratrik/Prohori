'use client';

import { useState } from 'react';
import AlertCard from '@/components/AlertCard';
import { useI18n } from '@/components/providers/I18nProvider';
import { useStore } from '@/lib/store';
import type { DatasetSeverity } from '@/lib/types';

const SEVERITIES: DatasetSeverity[] = ['high', 'medium', 'low'];

/** Alerts from the browser store, so alerts published in the admin panel show up here. */
export default function AlertsBoard({ limit, showFilter = false }: { limit?: number; showFilter?: boolean }) {
  const { lang, dict } = useI18n();
  const { alerts } = useStore();
  const [severity, setSeverity] = useState<'all' | DatasetSeverity>('all');

  const list = alerts.filter((a) => severity === 'all' || a.severity === severity).slice(0, limit);

  return (
    <>
      {showFilter && (
        <div className="chip-row" role="group" aria-label={dict.alerts_filter_label}>
          {(['all', ...SEVERITIES] as const).map((s) => (
            <button
              key={s}
              className={`map-filter-btn${severity === s ? ' active' : ''}`}
              aria-pressed={severity === s}
              onClick={() => setSeverity(s)}
            >
              {s === 'all' ? dict.all_notices : dict[`severity_${s}`]}
            </button>
          ))}
        </div>
      )}
      <div className="alerts-list-wrap">
        {list.length === 0 ? (
          <div className="card empty-state">
            <i className="fa-solid fa-circle-check" style={{ color: 'var(--success)' }}></i> {dict.no_active_alerts}
          </div>
        ) : (
          list.map((a) => <AlertCard key={a.id} alert={a} lang={lang} dict={dict} />)
        )}
      </div>
    </>
  );
}
