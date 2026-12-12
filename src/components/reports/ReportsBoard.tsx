'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useI18n } from '@/components/providers/I18nProvider';
import { isPublicStatus } from '@/lib/domain';
import { store, useStore } from '@/lib/store';
import ReportCard from './ReportCard';
import ReportForm from './ReportForm';

/** Report button, the reports sent from this browser, and the public verified reports. */
export default function ReportsBoard() {
  const { lang, dict } = useI18n();
  const { reports, user } = useStore();
  const [formOpen, setFormOpen] = useState(false);

  const me = user?.id ?? 'guest';
  const mine = reports.filter((r) => r.reporter_id === me);
  const published = reports.filter((r) => isPublicStatus(r.status));

  return (
    <>
      {store.backendEnabled && !user ? (
        <div className="note" style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <span>{dict.report_signin_needed}</span>
          <Link href={`/${lang}/login`} className="btn btn-primary btn-sm">
            {dict.nav_signin}
          </Link>
        </div>
      ) : (
        <button className="btn btn-primary" style={{ marginBottom: '2rem' }} onClick={() => setFormOpen(true)}>
          {dict.btn_submit_report}
        </button>
      )}

      {mine.length > 0 && (
        <>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '1rem' }}>{dict.report_mine_title}</h2>
          {mine.map((r) => (
            <ReportCard key={r.id} report={r} />
          ))}
        </>
      )}

      <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary)', margin: '1.5rem 0 1rem' }}>{dict.report_public_title}</h2>
      {published.length === 0 ? (
        <div className="card empty-state">{dict.report_none}</div>
      ) : (
        published.map((r) => <ReportCard key={r.id} report={r} />)
      )}

      {formOpen && <ReportForm onClose={() => setFormOpen(false)} />}
    </>
  );
}
