'use client';

import { useEffect, useRef } from 'react';
import { useI18n } from '@/components/providers/I18nProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { store } from '@/lib/store';
import { useOnline } from '@/lib/useOnline';

/** Strip under the header while offline. Coming back online also sends reports that were waiting. */
export default function OfflineBanner() {
  const { dict } = useI18n();
  const toast = useToast();
  const online = useOnline();
  const wasOffline = useRef(false);

  useEffect(() => {
    if (!online) {
      wasOffline.current = true;
      return;
    }
    store.sendQueuedReports();
    if (wasOffline.current) {
      wasOffline.current = false;
      toast(dict.back_online, 'success');
    }
  }, [online, dict.back_online, toast]);

  if (online) return null;
  return (
    <div className="offline-banner no-print" role="status">
      <i className="fa-solid fa-wifi"></i> {dict.offline_banner}
    </div>
  );
}
