'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useI18n } from '@/components/providers/I18nProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { formatNumber } from '@/lib/data';
import { startSiren, stopSiren } from '@/lib/siren';
import { store, useStore } from '@/lib/store';
import { useOnline } from '@/lib/useOnline';

const COUNTDOWN = 5;

type LocationState =
  | { kind: 'idle' }
  | { kind: 'waiting' }
  | { kind: 'ok'; lat: number; lng: number }
  | { kind: 'denied' }
  | { kind: 'unsupported' };

/**
 * The SOS window. Order of events:
 * 1. 5-second countdown that can be cancelled (stops accidental taps).
 * 2. The user chooses whether to add their location (browser asks permission).
 * 3. A ready message the user can copy, send on WhatsApp or by SMS, plus Call 999 and a siren.
 */
export default function SosModal({ onClose }: { onClose: () => void }) {
  const { lang, dict } = useI18n();
  const toast = useToast();
  const { contacts } = useStore();
  const trusted = contacts.filter((c) => c.enabled);
  const online = useOnline();

  const [seconds, setSeconds] = useState(COUNTDOWN);
  const [readyAt, setReadyAt] = useState<Date | null>(null);
  const [location, setLocation] = useState<LocationState>({ kind: 'idle' });
  const [editedMessage, setEditedMessage] = useState<string | null>(null);
  const [siren, setSiren] = useState(false);

  const ready = readyAt !== null;

  // Countdown
  useEffect(() => {
    if (ready) return;
    let left = COUNTDOWN;
    const timer = setInterval(() => {
      left -= 1;
      setSeconds(left);
      if (left <= 0) {
        clearInterval(timer);
        setReadyAt(new Date());
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [ready]);

  // Close with Escape; always silence the siren when the window goes away.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      stopSiren();
    };
  }, [onClose]);

  const cancel = () => {
    toast(dict.sos_cancelled, 'info');
    onClose();
  };

  const askLocation = () => {
    if (!('geolocation' in navigator)) {
      setLocation({ kind: 'unsupported' });
      return;
    }
    setLocation({ kind: 'waiting' });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ kind: 'ok', lat: pos.coords.latitude, lng: pos.coords.longitude });
        setEditedMessage(null); // rebuild the message with the location
      },
      () => setLocation({ kind: 'denied' }),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const mapLink =
    location.kind === 'ok' ? `https://maps.google.com/?q=${location.lat.toFixed(5)},${location.lng.toFixed(5)}` : null;

  const generated = [
    dict.sos_msg_head,
    dict.sos_msg_body,
    `${dict.sos_msg_time}: ${(readyAt ?? new Date()).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-GB')}`,
    mapLink ? `${dict.sos_msg_location}:\n${mapLink}` : null,
    dict.sos_msg_footer,
  ]
    .filter(Boolean)
    .join('\n');
  const message = editedMessage ?? generated;
  const withLocation = location.kind === 'ok';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      toast(dict.sos_copied, 'success');
      store.recordSos('copy', withLocation);
    } catch {
      toast(dict.error_generic, 'error');
    }
  };

  const whatsapp = () => {
    store.recordSos('whatsapp', withLocation);
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  };

  const sms = () => {
    store.recordSos('sms', withLocation);
    const phones = trusted.map((c) => c.phone.replace(/\s+/g, '')).join(',');
    window.location.assign(`sms:${phones}?body=${encodeURIComponent(message)}`);
  };

  const toggleSiren = () => {
    if (siren) {
      stopSiren();
      setSiren(false);
    } else {
      setSiren(startSiren());
    }
  };

  return (
    <div
      className="modal-overlay open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sosModalTitle"
      onClick={(e) => e.target === e.currentTarget && (ready ? onClose() : cancel())}
    >
      <div className="modal-container">
        <div className="modal-header">
          <h2 id="sosModalTitle" className="modal-title" style={{ color: 'var(--emergency)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <i className="fa-solid fa-triangle-exclamation"></i>
            <span>{dict.sos_modal_title}</span>
          </h2>
          <button className="btn-icon-tool" onClick={ready ? onClose : cancel} aria-label={dict.close}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="modal-body">
          {!ready ? (
            <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
              <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>{dict.sos_countdown_text}</p>
              <div
                aria-live="assertive"
                style={{ fontSize: '4rem', fontWeight: 900, color: 'var(--emergency)', lineHeight: 1, marginBottom: '1.5rem' }}
              >
                {formatNumber(seconds, lang)}
              </div>
              <button className="btn btn-outline btn-lg" onClick={cancel} autoFocus>
                <i className="fa-solid fa-ban"></i> {dict.sos_cancel}
              </button>
            </div>
          ) : (
            <>
              <a href="tel:999" className="btn btn-emergency btn-lg" style={{ width: '100%', justifyContent: 'center', marginBottom: '1rem' }}>
                <i className="fa-solid fa-phone"></i> {dict.sos_call_999}
              </a>

              {!online && (
                <div className="offline-banner" style={{ borderRadius: 'var(--radius-md)', marginBottom: '1rem', border: '1px solid #F59E0B' }}>
                  <i className="fa-solid fa-wifi"></i> {dict.sos_offline_note}
                </div>
              )}

              {/* Location: only after the user asks for it */}
              <div style={{ padding: '0.75rem', background: 'var(--surface-alt)', borderRadius: 'var(--radius-md)', fontSize: 13, marginBottom: '1rem' }}>
                {location.kind === 'idle' && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <span>{dict.sos_location_ask}</span>
                    <button className="btn btn-secondary btn-sm" onClick={askLocation}>
                      <i className="fa-solid fa-location-crosshairs"></i> {dict.sos_location_btn}
                    </button>
                  </div>
                )}
                {location.kind === 'waiting' && (
                  <span>
                    <i className="fa-solid fa-spinner fa-spin"></i> {dict.sos_location_waiting}
                  </span>
                )}
                {location.kind === 'ok' && (
                  <span style={{ color: 'var(--success)', fontWeight: 700 }}>
                    <i className="fa-solid fa-check"></i> {dict.sos_location_ok}: {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
                  </span>
                )}
                {location.kind === 'denied' && (
                  <span style={{ color: 'var(--warning)' }}>
                    <i className="fa-solid fa-triangle-exclamation"></i> {dict.sos_location_denied}
                  </span>
                )}
                {location.kind === 'unsupported' && <span>{dict.sos_location_unsupported}</span>}
              </div>

              <label className="form-label" htmlFor="sosMessage" style={{ marginBottom: 4 }}>
                {dict.sos_message_label}
              </label>
              <textarea
                id="sosMessage"
                className="form-control"
                rows={6}
                style={{ fontSize: 13, marginBottom: '1rem' }}
                value={message}
                onChange={(e) => setEditedMessage(e.target.value)}
              />

              <div className="form-label" style={{ marginBottom: 4 }}>{dict.sos_contacts_label}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: '1.25rem' }}>
                {trusted.length === 0 ? (
                  <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                    {dict.sos_no_contacts}{' '}
                    <Link href={`/${lang}/dashboard`} onClick={onClose}>
                      {dict.sos_add_contacts}
                    </Link>
                  </span>
                ) : (
                  trusted.map((c) => (
                    <span key={c.id} className="badge badge-info" style={{ fontSize: 12 }}>
                      <i className="fa-solid fa-user-shield"></i> {c.name} ({c.phone})
                    </span>
                  ))
                )}
              </div>

              <div className="sos-actions-grid">
                <button className="btn btn-primary btn-sm" onClick={copy}>
                  <i className="fa-solid fa-copy"></i> {dict.sos_copy}
                </button>
                <button className="btn btn-accent btn-sm" onClick={whatsapp}>
                  <i className="fa-brands fa-whatsapp"></i> {dict.sos_whatsapp}
                </button>
                <button className="btn btn-secondary btn-sm" onClick={sms}>
                  <i className="fa-solid fa-comment-sms"></i> {dict.sos_sms}
                </button>
                <button className={`btn btn-sm ${siren ? 'btn-emergency' : 'btn-outline'}`} onClick={toggleSiren} aria-pressed={siren}>
                  <i className={`fa-solid ${siren ? 'fa-volume-xmark' : 'fa-bullhorn'}`}></i> {siren ? dict.sos_siren_stop : dict.sos_siren_start}
                </button>
              </div>

              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: '1rem' }}>
                <i className="fa-solid fa-lock"></i> {dict.sos_privacy_note}
              </p>
            </>
          )}
        </div>

        {ready && (
          <div className="modal-footer">
            <button className="btn btn-outline btn-sm" onClick={onClose}>
              {dict.close}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
