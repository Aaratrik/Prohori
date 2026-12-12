'use client';

import { useEffect, useState } from 'react';
import { useI18n } from '@/components/providers/I18nProvider';

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/** "Install app" button: Chrome/Edge/Android give us a prompt; iPhone gets a short how-to. */
export default function InstallButton() {
  const { dict } = useI18n();
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [mode, setMode] = useState<'none' | 'ios' | 'installed'>('none');

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone;
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
    // Reading the device once after mount; nothing to subscribe to.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMode(standalone ? 'installed' : ios ? 'ios' : 'none');

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPromptEvent);
    };
    const onInstalled = () => {
      setPrompt(null);
      setMode('installed');
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (mode === 'installed') {
    return (
      <p style={{ fontSize: 13, opacity: 0.85 }}>
        <i className="fa-solid fa-circle-check"></i> {dict.install_done}
      </p>
    );
  }
  if (prompt) {
    return (
      <button
        className="btn btn-accent btn-sm"
        onClick={async () => {
          await prompt.prompt();
          await prompt.userChoice;
          setPrompt(null);
        }}
      >
        <i className="fa-solid fa-mobile-screen-button"></i> {dict.install_app}
      </button>
    );
  }
  if (mode === 'ios') {
    return (
      <p style={{ fontSize: 13, opacity: 0.85 }}>
        <i className="fa-solid fa-mobile-screen-button"></i> {dict.install_ios_hint}
      </p>
    );
  }
  return null;
}
