'use client';

/**
 * PROHORI (প্রহরী) — data kept in this browser (localStorage).
 * Replaces the legacy js/db.js until the Supabase backend (Phase 3).
 * Nothing here is shared between users or devices.
 */
import { useSyncExternalStore } from 'react';
import { data } from './data';
import { canChangeStatus } from './domain';
import type { HazardAlert, IncidentStatus } from './types';

export type Role = 'Citizen' | 'Moderator' | 'Administrator';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  relation: string;
  enabled: boolean;
}

export interface Report {
  id: string;
  title_en: string;
  title_bn: string;
  description_en: string;
  description_bn: string;
  category: string;
  division: string;
  district: string;
  location: string;
  status: IncidentStatus;
  timestamp: string;
  moderated_by: string;
  reporter_id?: string;
  /** Made while offline and not sent yet (sent when the connection returns). */
  queued?: boolean;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  action: string;
  user: string;
  details: string;
}

export interface SosEvent {
  id: string;
  timestamp: string;
  channel: 'copy' | 'whatsapp' | 'sms';
  withLocation: boolean;
}

export interface StoreState {
  user: User | null;
  contacts: Contact[];
  reports: Report[];
  alerts: HazardAlert[];
  checklist: Record<string, boolean>;
  auditLogs: AuditLog[];
  sosHistory: SosEvent[];
}

const STORAGE_KEY = 'prohori_store_v1';
const MAX_LOGS = 200;

/** Starting data: the verified datasets. No made-up personal contacts. */
function initialState(): StoreState {
  return {
    user: null,
    contacts: [],
    reports: data.incidentReports.map((r) => ({
      ...r,
      status: r.status === 'verified' ? 'VERIFIED_PUBLISHED' : 'SUBMITTED',
    })),
    alerts: data.alerts,
    checklist: {},
    auditLogs: [],
    sosHistory: [],
  };
}

const SERVER_STATE = initialState();
let state: StoreState | null = null;
const listeners = new Set<() => void>();

function load(): StoreState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return { ...initialState(), ...JSON.parse(saved) };
  } catch {
    /* fall back to defaults */
  }
  return initialState();
}

function getSnapshot(): StoreState {
  if (!state) state = load();
  return state;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keep several open tabs in step.
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      state = load();
      listener();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function setState(update: (s: StoreState) => StoreState) {
  state = update(getSnapshot());
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: keep working in memory */
  }
  listeners.forEach((l) => l());
}

/** Read the browser data in a component. The server render uses the starting data. */
export function useStore(): StoreState {
  return useSyncExternalStore(subscribe, getSnapshot, () => SERVER_STATE);
}

const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function withLog(s: StoreState, action: string, details: string): StoreState {
  const log: AuditLog = {
    id: newId('log'),
    timestamp: new Date().toISOString(),
    action,
    user: s.user?.name ?? 'Guest',
    details,
  };
  return { ...s, auditLogs: [log, ...s.auditLogs].slice(0, MAX_LOGS) };
}

function roleFor(email: string): Role {
  const e = email.toLowerCase();
  if (e.includes('admin')) return 'Administrator';
  if (e.includes('moderator')) return 'Moderator';
  return 'Citizen';
}

export const store = {
  // --- Account (preview only: no password check, kept in this browser) ---
  signIn(email: string, name?: string): User {
    const user: User = {
      id: newId('usr'),
      name: name?.trim() || email.split('@')[0],
      email: email.trim(),
      role: roleFor(email),
    };
    setState((s) =>
      withLog(
        {
          ...s,
          user,
          // Reports sent from this browser before signing in now belong to this account.
          reports: s.reports.map((r) => (r.reporter_id === 'guest' ? { ...r, reporter_id: user.id } : r)),
        },
        'AUTH_LOGIN',
        `Signed in with role ${user.role}`,
      ),
    );
    return user;
  },

  signOut() {
    setState((s) => ({ ...withLog(s, 'AUTH_LOGOUT', 'Signed out'), user: null }));
  },

  // --- Trusted contacts ---
  addContact(c: Omit<Contact, 'id' | 'enabled'>) {
    setState((s) =>
      withLog({ ...s, contacts: [...s.contacts, { ...c, id: newId('cnt'), enabled: true }] }, 'CONTACT_ADD', `Added contact ${c.name}`),
    );
  },

  removeContact(id: string) {
    setState((s) => withLog({ ...s, contacts: s.contacts.filter((c) => c.id !== id) }, 'CONTACT_DELETE', `Removed contact ${id}`));
  },

  toggleContact(id: string) {
    setState((s) => ({ ...s, contacts: s.contacts.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c)) }));
  },

  // --- SOS history (never stores coordinates) ---
  recordSos(channel: SosEvent['channel'], withLocation: boolean) {
    const event: SosEvent = { id: newId('sos'), timestamp: new Date().toISOString(), channel, withLocation };
    setState((s) =>
      withLog({ ...s, sosHistory: [event, ...s.sosHistory].slice(0, 50) }, 'SOS_SHARED', `SOS message shared via ${channel}`),
    );
  },

  // --- Incident reports ---
  submitReport(r: Pick<Report, 'title_en' | 'description_en' | 'category' | 'division' | 'district' | 'location'>) {
    setState((s) => {
      const report: Report = {
        ...r,
        id: newId('rep'),
        // A citizen writes in one language: show the same text in both.
        title_bn: r.title_en,
        description_bn: r.description_en,
        status: 'SUBMITTED',
        timestamp: new Date().toLocaleString(),
        moderated_by: '',
        reporter_id: s.user?.id ?? 'guest',
        queued: !navigator.onLine,
      };
      return withLog({ ...s, reports: [report, ...s.reports] }, 'REPORT_SUBMIT', `Report submitted: ${r.title_en}`);
    });
  },

  /**
   * Sends reports that were made offline. Until the backend exists (Phase 3) the
   * browser is the only place they go, so "sending" just clears the waiting flag;
   * Phase 3 replaces this with an upload to the server.
   */
  sendQueuedReports() {
    if (!getSnapshot().reports.some((r) => r.queued)) return;
    setState((s) =>
      withLog(
        { ...s, reports: s.reports.map((r) => (r.queued ? { ...r, queued: false } : r)) },
        'REPORT_SYNC',
        'Reports made offline were sent',
      ),
    );
  },

  /** Moves a report to a new status if the lifecycle allows it. Returns false otherwise. */
  moderateReport(id: string, to: IncidentStatus): boolean {
    const current = getSnapshot().reports.find((r) => r.id === id);
    if (!current || !canChangeStatus(current.status, to)) return false;
    setState((s) =>
      withLog(
        {
          ...s,
          reports: s.reports.map((r) => (r.id === id ? { ...r, status: to, moderated_by: s.user?.name ?? 'Moderator' } : r)),
        },
        'REPORT_MODERATE',
        `Report ${id}: ${current.status} → ${to}`,
      ),
    );
    return true;
  },

  // --- Alerts ---
  publishAlert(a: Omit<HazardAlert, 'id' | 'status' | 'issued_at' | 'expires_at'>) {
    const now = new Date();
    const expires = new Date(now.getTime() + 48 * 3600 * 1000);
    const alert: HazardAlert = {
      ...a,
      id: newId('alert'),
      status: 'active',
      issued_at: now.toLocaleString(),
      expires_at: expires.toLocaleString(),
    };
    setState((s) => withLog({ ...s, alerts: [alert, ...s.alerts] }, 'ALERT_PUBLISH', `Published alert: ${a.title_en}`));
  },

  removeAlert(id: string) {
    setState((s) => withLog({ ...s, alerts: s.alerts.filter((a) => a.id !== id) }, 'ALERT_REMOVE', `Removed alert ${id}`));
  },

  // --- Preparedness checklist ---
  toggleChecklist(itemId: string) {
    setState((s) => ({ ...s, checklist: { ...s.checklist, [itemId]: !s.checklist[itemId] } }));
  },

  // --- Privacy ---
  exportMyData(): string {
    const s = getSnapshot();
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        user: s.user,
        contacts: s.contacts,
        checklist: s.checklist,
        sosHistory: s.sosHistory,
        myReports: s.reports.filter((r) => r.reporter_id && r.reporter_id === (s.user?.id ?? 'guest')),
        note: 'PROHORI keeps this data only in your browser. Location coordinates are never stored.',
      },
      null,
      2,
    );
  },

  deleteMyData() {
    setState((s) => ({ ...s, user: null, contacts: [], checklist: {}, sosHistory: [] }));
  },
};
