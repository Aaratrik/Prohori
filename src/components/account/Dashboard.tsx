'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { useI18n } from '@/components/providers/I18nProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { formatNumber } from '@/lib/data';
import { store, useStore } from '@/lib/store';

const RELATIONS = ['Parent', 'Sibling', 'Spouse', 'Guardian', 'Friend'] as const;
const CHANNEL_ICON = { copy: 'fa-copy', whatsapp: 'fa-whatsapp fa-brands', sms: 'fa-comment-sms' } as const;

/** Personal dashboard: account, trusted contacts, SOS history and privacy controls. */
export default function Dashboard() {
  const { lang, dict } = useI18n();
  const toast = useToast();
  const { user, contacts, sosHistory } = useStore();
  const [adding, setAdding] = useState(false);

  if (!user) {
    return (
      <div className="card auth-card" style={{ textAlign: 'center' }}>
        <i className="fa-solid fa-user-lock" style={{ fontSize: '2.5rem', color: 'var(--secondary)', marginBottom: '1rem' }}></i>
        <p style={{ marginBottom: '1.25rem' }}>{dict.auth_required}</p>
        <Link href={`/${lang}/login`} className="btn btn-primary">
          <i className="fa-solid fa-right-to-bracket"></i> {dict.nav_signin}
        </Link>
      </div>
    );
  }

  const addContact = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    store.addContact({
      name: String(f.get('name')).trim(),
      phone: String(f.get('phone')).trim(),
      relation: String(f.get('relation')),
    });
    toast(dict.contact_added, 'success');
    setAdding(false);
  };

  const exportData = () => {
    const blob = new Blob([store.exportMyData()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prohori-my-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast(dict.export_done, 'success');
  };

  const deleteData = () => {
    if (!window.confirm(dict.delete_confirm)) return;
    store.deleteMyData();
    toast(dict.delete_done, 'info');
  };

  const isStaff = user.role === 'Administrator' || user.role === 'Moderator';

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {/* Account */}
      <div className="card list-card" style={{ marginBottom: 0 }}>
        <div>
          <div className="stat-card-label">{dict.account}</div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)' }}>{user.name}</h2>
          <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
            {user.email} &nbsp;•&nbsp; {dict.role}: <strong>{user.role}</strong>
          </p>
        </div>
        <div className="list-card-actions">
          {isStaff && (
            <Link href={`/${lang}/admin`} className="btn btn-secondary btn-sm">
              <i className="fa-solid fa-shield-halved"></i> {dict.nav_admin}
            </Link>
          )}
          <button
            className="btn btn-outline btn-sm"
            onClick={() => {
              store.signOut();
              toast(dict.auth_signed_out, 'info');
            }}
          >
            <i className="fa-solid fa-right-from-bracket"></i> {dict.auth_sign_out}
          </button>
        </div>
      </div>

      {/* Trusted contacts */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary)' }}>{dict.dash_contacts_title}</h2>
            <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>{dict.dash_contacts_sub}</p>
          </div>
          {!adding && (
            <button className="btn btn-primary btn-sm" onClick={() => setAdding(true)}>
              <i className="fa-solid fa-user-plus"></i> {dict.btn_add_contact}
            </button>
          )}
        </div>

        {adding && (
          <form onSubmit={addContact} style={{ padding: '1rem', background: 'var(--surface-alt)', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
            <div className="form-row-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="cName">{dict.contact_name}</label>
                <input id="cName" name="name" className="form-control" required maxLength={80} autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="cPhone">{dict.contact_phone}</label>
                <input
                  id="cPhone"
                  name="phone"
                  type="tel"
                  className="form-control"
                  required
                  pattern="[+0-9 \-]{6,20}"
                  placeholder="+8801XXXXXXXXX"
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="cRelation">{dict.contact_relation}</label>
              <select id="cRelation" name="relation" className="form-control">
                {RELATIONS.map((r) => (
                  <option key={r} value={r}>{dict[`relation_${r}`]}</option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setAdding(false)}>{dict.cancel}</button>
              <button type="submit" className="btn btn-primary btn-sm">{dict.save}</button>
            </div>
          </form>
        )}

        {contacts.length === 0 ? (
          <p className="empty-state" style={{ padding: '1rem' }}>{dict.contact_none}</p>
        ) : (
          contacts.map((c) => (
            <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', padding: '0.75rem 0', borderBottom: '1px solid var(--border)' }}>
              <div>
                <strong>{c.name}</strong>{' '}
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  ({RELATIONS.includes(c.relation as (typeof RELATIONS)[number]) ? dict[`relation_${c.relation as (typeof RELATIONS)[number]}`] : c.relation})
                </span>
                <div style={{ fontSize: 14 }}>{c.phone}</div>
              </div>
              <div className="list-card-actions">
                <button className={`btn btn-sm ${c.enabled ? 'btn-accent' : 'btn-outline'}`} onClick={() => store.toggleContact(c.id)} aria-pressed={c.enabled}>
                  <i className={`fa-solid ${c.enabled ? 'fa-bell' : 'fa-bell-slash'}`}></i> {c.enabled ? dict.contact_in_sos : dict.contact_not_in_sos}
                </button>
                <button
                  className="btn btn-outline btn-sm"
                  aria-label={`${dict.admin_remove_alert} ${c.name}`}
                  onClick={() => {
                    if (!window.confirm(dict.contact_confirm_remove)) return;
                    store.removeContact(c.id);
                    toast(dict.contact_removed, 'info');
                  }}
                >
                  <i className="fa-solid fa-trash"></i>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* SOS history */}
      <div className="card">
        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '1rem' }}>{dict.dash_sharing_history}</h2>
        {sosHistory.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>{dict.sharing_none}</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {sosHistory.map((s) => (
              <li key={s.id} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)', fontSize: 14 }}>
                <i className={`fa-solid ${CHANNEL_ICON[s.channel]}`} style={{ width: 20 }}></i>{' '}
                {formatNumber(new Date(s.timestamp).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-GB'), lang)} — {s.channel} (
                {s.withLocation ? dict.sharing_with_location : dict.sharing_without_location})
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Privacy */}
      <div className="card">
        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '1rem' }}>{dict.dash_privacy_settings}</h2>
        <div className="list-card-actions">
          <button className="btn btn-outline btn-sm" onClick={exportData}>
            <i className="fa-solid fa-file-export"></i> {dict.btn_export_data}
          </button>
          <button className="btn btn-emergency btn-sm" onClick={deleteData}>
            <i className="fa-solid fa-trash-can"></i> {dict.btn_delete_account}
          </button>
        </div>
      </div>
    </div>
  );
}
