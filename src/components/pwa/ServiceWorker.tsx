'use client';

import { useEffect, useState } from 'react';
import { useI18n } from '@/components/providers/I18nProvider';
import { useToast } from '@/components/providers/ToastProvider';

/**
 * Registers the offline service worker (production builds only: in development
 * it would keep serving stale code) and offers a refresh when a new version is ready.
 */
export default function ServiceWorker() {
  const { dict } = useI18n();
  const toast = useToast();
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    let refreshing = false;
    const firstInstall = !navigator.serviceWorker.controller;

    const onControllerChange = () => {
      // First install: nothing to reload. Update: the user asked for it.
      if (firstInstall || refreshing) return;
      refreshing = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

    navigator.serviceWorker
      .register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .then((reg) => {
        if (reg.waiting && navigator.serviceWorker.controller) setWaiting(reg.waiting);
        reg.addEventListener('updatefound', () => {
          const worker = reg.installing;
          worker?.addEventListener('statechange', () => {
            if (worker.state !== 'installed') return;
            if (navigator.serviceWorker.controller) setWaiting(worker);
            else toast(dict.offline_ready, 'success');
          });
        });
        // Check for a new version when the app comes back to the front.
        const onVisible = () => document.visibilityState === 'visible' && reg.update().catch(() => {});
        document.addEventListener('visibilitychange', onVisible);
      })
      .catch(() => {
        /* the site still works, just not offline */
      });

    return () => navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
  }, [dict.offline_ready, toast]);

  if (!waiting) return null;
  return (
    <div className="update-bar no-print" role="status">
      <span>
        <i className="fa-solid fa-rotate"></i> {dict.update_ready}
      </span>
      <button className="btn btn-accent btn-sm" onClick={() => waiting.postMessage('SKIP_WAITING')}>
        {dict.update_btn}
      </button>
    </div>
  );
}
