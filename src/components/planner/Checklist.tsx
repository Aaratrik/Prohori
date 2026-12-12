'use client';

import { useI18n } from '@/components/providers/I18nProvider';
import { data, formatNumber, pick } from '@/lib/data';
import { store, useStore } from '@/lib/store';
import type { ChecklistItem } from '@/lib/types';

const GROUPS: { id: ChecklistItem['category']; key: 'planner_cat_kit' | 'planner_cat_docs' | 'planner_cat_plan'; icon: string }[] = [
  { id: 'kit', key: 'planner_cat_kit', icon: 'fa-suitcase-medical' },
  { id: 'docs', key: 'planner_cat_docs', icon: 'fa-folder-open' },
  { id: 'plan', key: 'planner_cat_plan', icon: 'fa-people-roof' },
];

/** Household preparedness checklist. Ticks are saved in this browser. */
export default function Checklist() {
  const { lang, dict } = useI18n();
  const { checklist } = useStore();
  const items = data.checklistItems;
  const done = items.filter((i) => checklist[i.id]).length;
  const percent = Math.round((done / items.length) * 100);

  return (
    <>
      <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 260px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginBottom: 6 }}>
            <span>{dict.checklist_completed}</span>
            <span aria-live="polite">
              {formatNumber(done, lang)} / {formatNumber(items.length, lang)} ({formatNumber(percent, lang)}%)
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            style={{ height: 10, background: 'var(--surface-alt)', borderRadius: 999, overflow: 'hidden', border: '1px solid var(--border)' }}
          >
            <div style={{ width: `${percent}%`, height: '100%', background: 'var(--success)', transition: 'width .3s' }} />
          </div>
        </div>
        <button className="btn btn-outline" onClick={() => window.print()}>
          <i className="fa-solid fa-print"></i> {dict.btn_print_plan}
        </button>
      </div>

      <div style={{ display: 'grid', gap: '1.25rem', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
        {GROUPS.map((g) => (
          <div key={g.id} className="card">
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '1rem' }}>
              <i className={`fa-solid ${g.icon}`} style={{ color: 'var(--secondary)', marginRight: 6 }}></i> {dict[g.key]}
            </h2>
            {items
              .filter((i) => i.category === g.id)
              .map((i) => (
                <label
                  key={i.id}
                  style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '8px 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
                >
                  <input
                    type="checkbox"
                    checked={!!checklist[i.id]}
                    onChange={() => store.toggleChecklist(i.id)}
                    style={{ width: 18, height: 18, marginTop: 3, accentColor: 'var(--secondary)' }}
                  />
                  <span style={checklist[i.id] ? { textDecoration: 'line-through', color: 'var(--text-muted)' } : undefined}>
                    {pick(i, 'title', lang)}
                  </span>
                </label>
              ))}
          </div>
        ))}
      </div>
      <p className="no-print" style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: '1rem' }}>
        <i className="fa-solid fa-floppy-disk"></i> {dict.planner_saved_note}
      </p>
    </>
  );
}
