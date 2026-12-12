'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useI18n } from '@/components/providers/I18nProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { data, pick } from '@/lib/data';
import { store } from '@/lib/store';
import { REPORT_CATEGORIES } from './ReportCard';

/** Pop-up form for a new incident report. It goes to the moderation queue first. */
export default function ReportForm({ onClose }: { onClose: () => void }) {
  const { lang, dict } = useI18n();
  const toast = useToast();
  const [division, setDivision] = useState(data.divisions[0].id);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const photo = f.get('photo');
    setBusy(true);
    const ok = await store.submitReport(
      {
      category: String(f.get('category')),
      title_en: String(f.get('title')).trim(),
      description_en: String(f.get('description')).trim(),
      division,
      district: String(f.get('district')),
      location: String(f.get('location')).trim(),
      },
      photo instanceof File && photo.size > 0 ? photo : null,
    );
    setBusy(false);
    if (!ok) return; // the error is shown by <SyncErrors>; the form stays open
    toast(navigator.onLine ? dict.report_submitted_toast : dict.report_saved_offline_toast, navigator.onLine ? 'success' : 'info');
    onClose();
  };

  return (
    <div className="modal-overlay open" role="dialog" aria-modal="true" aria-labelledby="reportFormTitle" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-container">
        <form onSubmit={submit}>
          <div className="modal-header">
            <h2 id="reportFormTitle" className="modal-title">
              {dict.btn_submit_report}
            </h2>
            <button type="button" className="btn-icon-tool" onClick={onClose} aria-label={dict.close}>
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label" htmlFor="repCategory">{dict.report_field_category}</label>
              <select id="repCategory" name="category" className="form-control" required>
                {REPORT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{dict[`report_cat_${c}`]}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="repTitle">{dict.report_field_title}</label>
              <input id="repTitle" name="title" className="form-control" required maxLength={120} placeholder={dict.report_placeholder_title} autoFocus />
            </div>
            <div className="form-row-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="repDivision">{dict.report_field_division}</label>
                <select id="repDivision" className="form-control" value={division} onChange={(e) => setDivision(e.target.value)}>
                  {data.divisions.map((d) => (
                    <option key={d.id} value={d.id}>{pick(d, 'name', lang)}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="repDistrict">{dict.report_field_district}</label>
                <select id="repDistrict" name="district" className="form-control" key={division}>
                  {data.districts
                    .filter((d) => d.division === division)
                    .map((d) => (
                      <option key={d.id} value={d.id}>{pick(d, 'name', lang)}</option>
                    ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="repLocation">{dict.report_field_location}</label>
              <input id="repLocation" name="location" className="form-control" required maxLength={120} placeholder={dict.report_placeholder_location} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="repDesc">{dict.report_field_desc}</label>
              <textarea id="repDesc" name="description" className="form-control" rows={4} required maxLength={1000} placeholder={dict.report_placeholder_desc} />
            </div>
            {store.backendEnabled && (
              <div className="form-group">
                <label className="form-label" htmlFor="repPhoto">{dict.report_field_photo}</label>
                <input id="repPhoto" name="photo" type="file" accept="image/*" className="form-control" />
                <p className="meta" style={{ marginTop: '0.3rem' }}>{dict.report_photo_note}</p>
              </div>
            )}
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 13 }}>
              <input type="checkbox" required style={{ marginTop: 3 }} />
              <span>{dict.report_field_consent}</span>
            </label>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: '0.75rem' }}>
              {dict.report_privacy_notice}
            </p>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>{dict.cancel}</button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
              {busy ? dict.report_sending : dict.report_submit_action}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
