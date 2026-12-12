'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { useI18n } from '@/components/providers/I18nProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { store } from '@/lib/store';

/** Sign in. With the backend: a 6-digit code by email. Without it: the preview sign-in kept in this browser. */
export default function AuthForm() {
  return store.backendEnabled ? <CodeSignIn /> : <PreviewSignIn />;
}

function CodeSignIn() {
  const { lang, dict } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const send = async (e?: FormEvent<HTMLFormElement>) => {
    e?.preventDefault();
    setBusy(true);
    setError('');
    try {
      await store.sendCode(email, name);
      setStep('code');
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      setError(/fetch|network/i.test(message) ? dict.error_network : message || dict.error_generic);
    } finally {
      setBusy(false);
    }
  };

  const verify = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await store.verifyCode(email, String(new FormData(e.currentTarget).get('code')));
      toast(dict.auth_welcome, 'success');
      router.push(`/${lang}/dashboard`);
    } catch {
      setError(dict.auth_code_wrong);
      setBusy(false);
    }
  };

  return (
    <div className="card auth-card">
      <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{dict.auth_signin_title}</h1>

      {step === 'email' ? (
        <form onSubmit={send}>
          <p className="meta" style={{ marginBottom: '1.25rem' }}>{dict.auth_backend_note}</p>
          <div className="form-group">
            <label className="form-label" htmlFor="authEmail">{dict.auth_email}</label>
            <input
              id="authEmail"
              type="email"
              className="form-control"
              required
              maxLength={120}
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="authName">{dict.auth_name_first_time}</label>
            <input id="authName" className="form-control" maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          {error && <p className="text-danger" role="alert" style={{ fontSize: 14, marginBottom: '0.75rem' }}>{error}</p>}
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={busy}>
            {busy ? dict.report_sending : dict.auth_send_code}
          </button>
        </form>
      ) : (
        <form onSubmit={verify}>
          <p className="meta" style={{ marginBottom: '1.25rem' }}>
            {dict.auth_code_sent} <strong style={{ color: 'var(--ink)' }}>{email}</strong>
          </p>
          <div className="form-group">
            <label className="form-label" htmlFor="authCode">{dict.auth_code_label}</label>
            <input
              id="authCode"
              name="code"
              className="form-control"
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6,10}"
              maxLength={10}
              autoFocus
              style={{ fontSize: '1.25rem', letterSpacing: '0.2em' }}
            />
          </div>
          {error && <p className="text-danger" role="alert" style={{ fontSize: 14, marginBottom: '0.75rem' }}>{error}</p>}
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={busy}>
            {dict.auth_verify}
          </button>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', marginTop: '1rem', fontSize: 14 }}>
            <button type="button" className="link-button" onClick={() => setStep('email')}>
              {dict.auth_change_email}
            </button>
            <button type="button" className="link-button" onClick={() => void send()} disabled={busy}>
              {dict.auth_resend}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

/** Preview sign-in / register. No password: the account lives only in this browser. */
function PreviewSignIn() {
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
      <h1 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>{mode === 'signin' ? dict.auth_signin_title : dict.auth_register_title}</h1>
      <p className="note" style={{ marginBottom: '1.25rem' }}>{dict.auth_demo_note}</p>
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
        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
          {mode === 'signin' ? dict.nav_signin : dict.auth_register_btn}
        </button>
      </form>
      <p style={{ fontSize: 14, textAlign: 'center', marginTop: '1rem' }}>
        {mode === 'signin' ? dict.auth_no_account : dict.auth_have_account}{' '}
        <button type="button" className="link-button" onClick={() => setMode(mode === 'signin' ? 'register' : 'signin')}>
          {mode === 'signin' ? dict.auth_register_btn : dict.nav_signin}
        </button>
      </p>
    </div>
  );
}
