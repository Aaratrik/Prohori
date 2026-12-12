'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { useI18n } from '@/components/providers/I18nProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { store } from '@/lib/store';

/** Preview sign-in / register. No password: the account lives only in this browser until the backend exists. */
export default function AuthForm() {
  const { lang, dict } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [mode, setMode] = useState<'signin' | 'register'>('signin');

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const user = store.signIn(String(f.get('email')), mode === 'register' ? String(f.get('name')) : undefined);
    toast(`${dict.auth_welcome}, ${user.name}`, 'success');
    router.push(`/${lang}/dashboard`);
  };

  return (
    <div className="card auth-card">
      <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '1rem' }}>
        {mode === 'signin' ? dict.auth_signin_title : dict.auth_register_title}
      </h1>
      <div style={{ padding: '0.75rem', background: 'var(--surface-alt)', borderRadius: 'var(--radius-md)', fontSize: 13, marginBottom: '1.25rem' }}>
        <i className="fa-solid fa-circle-info"></i> {dict.auth_demo_note}
      </div>
      <form onSubmit={submit} key={mode}>
        {mode === 'register' && (
          <div className="form-group">
            <label className="form-label" htmlFor="authName">{dict.auth_name}</label>
            <input id="authName" name="name" className="form-control" required maxLength={80} autoComplete="name" />
          </div>
        )}
        <div className="form-group">
          <label className="form-label" htmlFor="authEmail">{dict.auth_email}</label>
          <input id="authEmail" name="email" type="email" className="form-control" required maxLength={120} autoComplete="email" />
        </div>
        <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
          {mode === 'signin' ? dict.nav_signin : dict.auth_register_btn}
        </button>
      </form>
      <p style={{ fontSize: 14, textAlign: 'center', marginTop: '1rem' }}>
        {mode === 'signin' ? dict.auth_no_account : dict.auth_have_account}{' '}
        <button
          type="button"
          onClick={() => setMode(mode === 'signin' ? 'register' : 'signin')}
          style={{ background: 'none', border: 'none', color: 'var(--secondary)', fontWeight: 700, cursor: 'pointer', font: 'inherit' }}
        >
          {mode === 'signin' ? dict.auth_register_btn : dict.nav_signin}
        </button>
      </p>
    </div>
  );
}
