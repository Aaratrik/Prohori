'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { useI18n } from '@/components/providers/I18nProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { ReportPhoto, STATUS_BADGE, useReportLabels } from '@/components/reports/ReportCard';
import { data, formatNumber, pick } from '@/lib/data';
import { store, useStore, type Role } from '@/lib/store';
import type { DatasetSeverity, IncidentStatus } from '@/lib/types';

type Tab = 'overview' | 'reports' | 'alerts' | 'services' | 'audit' | 'members';
const TABS: { id: Tab; key: 'admin_tab_overview' | 'admin_tab_reports' | 'admin_tab_alerts' | 'admin_tab_services' | 'admin_tab_audit' | 'admin_tab_members'; icon: string }[] = [
  { id: 'overview', key: 'admin_tab_overview', icon: 'fa-chart-line' },
  { id: 'reports', key: 'admin_tab_reports', icon: 'fa-list-check' },
  { id: 'alerts', key: 'admin_tab_alerts', icon: 'fa-bullhorn' },
  { id: 'services', key: 'admin_tab_services', icon: 'fa-hospital' },
  { id: 'audit', key: 'admin_tab_audit', icon: 'fa-clipboard-list' },
  { id: 'members', key: 'admin_tab_members', icon: 'fa-users' },
];
const VALID_HOURS = [12, 24, 48, 72, 168] as const;
const ROLES: Role[] = ['Citizen', 'Moderator', 'Administrator'];
const ALERT_CATEGORIES = ['cyclone', 'flood', 'lightning', 'earthquake', 'fire'] as const;
const SEVERITIES: DatasetSeverity[] = ['high', 'medium', 'low'];

/**
 * Moderation and operations. The role check here only decides what to show: with the backend,
 * the database rules are what actually allow or refuse each change.
 */
export default function AdminPanel() {
  const { lang, dict } = useI18n();
  const toast = useToast();
  const { user, reports, alerts, auditLogs, members } = useStore();
  const labels = useReportLabels();
  const [tab, setTab] = useState<Tab>('overview');

  if (!user || (user.role !== 'Administrator' && user.role !== 'Moderator')) {
    return (
      <div className="card auth-card" style={{ textAlign: 'center' }}>
                <p style={{ marginBottom: '1.25rem' }}>{dict.admin_only}</p>
        <Link href={`/${lang}/login`} className="btn btn-primary">
          {dict.nav_signin}
        </Link>
      </div>
    );
  }

  const isAdmin = user.role === 'Administrator';
  const tabs = TABS.filter((t) => t.id !== 'members' || (isAdmin && store.backendEnabled));

  const move = async (id: string, to: IncidentStatus) => {
    if (await store.moderateReport(id, to)) toast(dict.admin_moved, 'success');
  };

  const changeRole = async (id: string, role: Role) => {
    if (await store.setRole(id, role)) toast(dict.admin_role_saved, 'success');
  };

  const publish = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const list = (k: string) =>
      String(f.get(k))
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    const titleEn = String(f.get('title_en')).trim();
    const ok = await store.publishAlert(
      {
      title_en: titleEn,
      title_bn: String(f.get('title_bn')).trim() || titleEn,
      category: String(f.get('category')),
      severity: String(f.get('severity')) as DatasetSeverity,
      areas_en: list('areas_en'),
      areas_bn: list('areas_bn').length ? list('areas_bn') : list('areas_en'),
      instructions_en: String(f.get('inst_en')).trim(),
      instructions_bn: String(f.get('inst_bn')).trim() || String(f.get('inst_en')).trim(),
      source: `PROHORI Admin (${user.name})`,
      },
      Number(f.get('hours')) || 48,
    );
    if (!ok) return;
    form.reset();
    toast(dict.admin_published, 'success');
  };

  const pending = reports.filter((r) => r.status === 'SUBMITTED' || r.status === 'UNDER_REVIEW').length;
  const stats = [
    { label: dict.admin_stat_pending, value: pending, color: 'var(--warning)' },
    { label: dict.admin_stat_alerts, value: alerts.length, color: 'var(--emergency)' },
    { label: dict.admin_stat_services, value: data.facilities.filter((f) => f.verified).length, color: 'var(--success)' },
    { label: dict.admin_stat_logs, value: auditLogs.length, color: 'var(--secondary)' },
  ];

  return (
    <>
      <div className="admin-tabs" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            className={`btn btn-outline btn-sm admin-tab-btn${tab === t.id ? ' active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {dict[t.key]}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
          <div className="stat-grid">
            {stats.map((s) => (
              <div key={s.label} className="card" style={{ borderTop: `4px solid ${s.color}` }}>
                <div className="stat-card-label">{s.label}</div>
                <div className="stat-card-value" style={{ color: s.color }}>{formatNumber(s.value, lang)}</div>
              </div>
            ))}
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{dict.admin_overview_text}</p>
        </>
      )}

      {tab === 'reports' && (
        <div className="card" style={{ overflowX: 'auto' }}>
          {reports.length === 0 ? (
            <p className="empty-state">{dict.admin_no_reports}</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>{dict.report_field_title}</th>
                  <th>{dict.report_field_category}</th>
                  <th>{dict.report_field_location}</th>
                  <th>{dict.alerts_filter_label}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {reports.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <strong>{pick(r, 'title', lang)}</strong>
                      <div style={{ color: 'var(--text-muted)', fontSize: 12, maxWidth: 320 }}>{pick(r, 'description', lang)}</div>
                      {r.photo_path && <ReportPhoto path={r.photo_path} alt={dict.report_photo_alt} />}
                    </td>
                    <td>{labels.category(r.category)}</td>
                    <td>
                      {r.location}, {labels.district(r.district)}
                      <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{r.timestamp}</div>
                    </td>
                    <td>
                      <span className={`badge ${STATUS_BADGE[r.status]}`}>{labels.status(r.status)}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {r.status === 'SUBMITTED' && (
                          <button className="btn btn-secondary btn-sm" onClick={() => move(r.id, 'UNDER_REVIEW')}>{dict.admin_start_review}</button>
                        )}
                        {r.status === 'UNDER_REVIEW' && (
                          <button className="btn btn-primary btn-sm" onClick={() => move(r.id, 'VERIFIED_PUBLISHED')}>{dict.admin_action_approve}</button>
                        )}
                        {(r.status === 'SUBMITTED' || r.status === 'UNDER_REVIEW') && (
                          <button className="btn btn-outline btn-sm" onClick={() => move(r.id, 'REJECTED')}>{dict.admin_action_reject}</button>
                        )}
                        {r.status === 'VERIFIED_PUBLISHED' && (
                          <button className="btn btn-outline btn-sm" onClick={() => move(r.id, 'RESOLVED')}>{dict.admin_resolve}</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === 'alerts' && (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {isAdmin && (
          <form className="card" onSubmit={publish}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '1rem' }}>{dict.admin_publish_title}</h2>
            <div className="form-row-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="aTitleEn">{dict.admin_title_en}</label>
                <input id="aTitleEn" name="title_en" className="form-control" required maxLength={150} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="aTitleBn">{dict.admin_title_bn}</label>
                <input id="aTitleBn" name="title_bn" className="form-control" maxLength={150} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="aCategory">{dict.admin_category}</label>
                <select id="aCategory" name="category" className="form-control">
                  {ALERT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{dict[`alert_cat_${c}`]}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="aSeverity">{dict.admin_severity}</label>
                <select id="aSeverity" name="severity" className="form-control">
                  {SEVERITIES.map((s) => (
                    <option key={s} value={s}>{dict[`severity_${s}`]}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="aHours">{dict.alert_valid_for}</label>
                <select id="aHours" name="hours" className="form-control" defaultValue={48}>
                  {VALID_HOURS.map((h) => (
                    <option key={h} value={h}>{dict[`alert_valid_${h}`]}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="aAreasEn">{dict.admin_areas_en}</label>
                <input id="aAreasEn" name="areas_en" className="form-control" required />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="aAreasBn">{dict.admin_areas_bn}</label>
                <input id="aAreasBn" name="areas_bn" className="form-control" />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="aInstEn">{dict.admin_inst_en}</label>
                <textarea id="aInstEn" name="inst_en" className="form-control" rows={3} required />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="aInstBn">{dict.admin_inst_bn}</label>
                <textarea id="aInstBn" name="inst_bn" className="form-control" rows={3} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">
              {dict.admin_publish_btn}
            </button>
          </form>
          )}

          <div className="card" style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <tbody>
                {alerts.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <strong>{pick(a, 'title', lang)}</strong>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {a.issued_at} — {a.source}
                        <br />
                        {dict.alert_expires}: {a.expires_at}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${a.severity === 'high' ? 'badge-emergency' : 'badge-warning'}`}>{dict[`severity_${a.severity}`]}</span>
                    </td>
                    <td>
                      {isAdmin && (
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => {
                            void store.removeAlert(a.id);
                            toast(dict.admin_alert_removed, 'info');
                          }}
                        >
                          {dict.admin_remove_alert}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'services' && (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>{dict.blood_org}</th>
                <th>{dict.filter_category}</th>
                <th>{dict.contact_phone}</th>
                <th>{dict.source}</th>
              </tr>
            </thead>
            <tbody>
              {data.facilities.map((f) => (
                <tr key={f.id}>
                  <td>
                    <strong>{pick(f, 'name', lang)}</strong>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{pick(f, 'address', lang)}</div>
                  </td>
                  <td>{dict[`type_${f.type}`]}</td>
                  <td>{f.phone}</td>
                  <td>
                    {f.source} {f.verified && <span className="badge badge-verified">{dict.verified_badge}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'members' && (
        <div className="card" style={{ overflowX: 'auto' }}>
          <p className="meta" style={{ marginBottom: '1rem' }}>{dict.admin_members_note}</p>
          <table className="data-table">
            <tbody>
              {members.map((m) => (
                <tr key={m.id}>
                  <td>
                    <strong>{m.name || '—'}</strong>
                    {m.id === user.id && <span className="meta"> ({dict.admin_you})</span>}
                  </td>
                  <td style={{ width: 220 }}>
                    <label className="sr-only" htmlFor={`role-${m.id}`}>{dict.role}</label>
                    <select
                      id={`role-${m.id}`}
                      className="form-control"
                      value={m.role}
                      disabled={m.id === user.id}
                      onChange={(e) => void changeRole(m.id, e.target.value as Role)}
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'audit' && (
        <div className="card">
          {auditLogs.length === 0 ? (
            <p className="empty-state">{dict.admin_no_logs}</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, fontSize: 13 }}>
              {auditLogs.map((l) => (
                <li key={l.id} style={{ padding: '0.6rem 0', borderBottom: '1px solid var(--border)' }}>
                  <code style={{ color: 'var(--secondary)', fontWeight: 700 }}>{l.action}</code> — {l.details}
                  <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                    {new Date(l.timestamp).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-GB')} • {l.user}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </>
  );
}
