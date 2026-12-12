'use client';

import { useEffect, useRef } from 'react';
import { useI18n } from '@/components/providers/I18nProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { useStore } from '@/lib/store';

/** Shows a message when saving to the server fails, so nothing fails silently. */
export default function SyncErrors() {
  const { dict } = useI18n();
  const toast = useToast();
  const { syncError } = useStore();
  const shown = useRef(0);

  useEffect(() => {
    if (syncError && syncError.id !== shown.current) {
      shown.current = syncError.id;
      const network = /fetch|network/i.test(syncError.message);
      toast(network ? dict.error_network : `${dict.sync_failed}: ${syncError.message}`, 'error');
    }
  }, [syncError, toast, dict.sync_failed, dict.error_network]);

  return null;
}
