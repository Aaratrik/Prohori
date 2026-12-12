'use client';

/**
 * PROHORI (প্রহরী) — app data for the browser.
 *
 * Two modes, same functions for the pages:
 * - Backend mode (Supabase keys set): data lives in the database and the rules in
 *   supabase/migrations decide who sees what. This store keeps a copy in the browser so pages
 *   load instantly and still show the last data offline.
 * - Preview mode (no keys): everything stays in this browser only, as in Phases 1–2.
 */
import { useSyncExternalStore } from 'react';
import { data } from './data';
import { canChangeStatus, isPublicStatus } from './domain';
import { backendEnabled, getSupabase, PHOTO_BUCKET } from './supabase';
import type { HazardAlert, IncidentStatus } from './types';

export type Role = 'Citizen' | 'Moderator' | 'Administrator';
type DbRole = 'citizen' | 'moderator' | 'admin';
const ROLE_FROM_DB: Record<DbRole, Role> = { citizen: 'Citizen', moderator: 'Moderator', admin: 'Administrator' };
const ROLE_TO_DB: Record<Role, DbRole> = { Citizen: 'citizen', Moderator: 'moderator', Administrator: 'admin' };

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
  /** Path of the photo in storage (backend mode). */
  photo_path?: string | null;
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

export interface Member {
  id: string;
  name: string;
  role: Role;
}

export interface StoreState {
  user: User | null;
  contacts: Contact[];
  reports: Report[];
  alerts: HazardAlert[];
  checklist: Record<string, boolean>;
  auditLogs: AuditLog[];
  sosHistory: SosEvent[];
  /** People and roles, loaded for administrators only. */
  members: Member[];
  /** Last failed save, shown as a message by <SyncErrors>. */
  syncError: { id: number; message: string } | null;
}

export type ReportInput = Pick<Report, 'title_en' | 'description_en' | 'category' | 'division' | 'district' | 'location'>;
export type AlertInput = Omit<HazardAlert, 'id' | 'status' | 'issued_at' | 'expires_at'>;

const STORAGE_KEY = backendEnabled ? 'prohori_store_v2' : 'prohori_store_v1';
const MAX_LOGS = 200;

/**
 * Starting data. Preview mode shows the sample datasets; backend mode starts empty and loads
 * real data, so no sample alert or report is ever shown as if it were real.
 */
function initialState(): StoreState {
  return {
    user: null,
    contacts: [],
    reports: backendEnabled
      ? []
      : data.incidentReports.map((r) => ({
          ...r,
          status: r.status === 'verified' ? 'VERIFIED_PUBLISHED' : 'SUBMITTED',
        })),
    alerts: backendEnabled ? [] : data.alerts,
    checklist: {},
    auditLogs: [],
    sosHistory: [],
    members: [],
    syncError: null,
  };
}

const SERVER_STATE = initialState();
let state: StoreState | null = null;
const listeners = new Set<() => void>();

function load(): StoreState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return { ...initialState(), ...JSON.parse(saved), syncError: null };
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
  startBackend();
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
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, syncError: null }));
  } catch {
    /* storage full or blocked: keep working in memory */
  }
  listeners.forEach((l) => l());
}

/** Read the app data in a component. The server render uses the starting data. */
export function useStore(): StoreState {
  return useSyncExternalStore(subscribe, getSnapshot, () => SERVER_STATE);
}

const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const formatTime = (iso: string) => new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

/** Preview mode keeps its own activity log; in backend mode the database writes it. */
function withLog(s: StoreState, action: string, details: string): StoreState {
  if (backendEnabled) return s;
  const log: AuditLog = {
    id: newId('log'),
    timestamp: new Date().toISOString(),
    action,
    user: s.user?.name ?? 'Guest',
    details,
  };
  return { ...s, auditLogs: [log, ...s.auditLogs].slice(0, MAX_LOGS) };
}

let errorCount = 0;
function reportError(message: string) {
  setState((s) => ({ ...s, syncError: { id: ++errorCount, message } }));
}

/** Returns the data, or throws the Supabase error so callers can roll back and show it. */
function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e));

// ---------------------------------------------------------------------------------------------
// Backend: loading data
// ---------------------------------------------------------------------------------------------

interface ReportRow {
  id: string;
  reporter_id: string | null;
  title_en: string;
  title_bn: string;
  description_en: string;
  description_bn: string;
  category: string;
  division: string;
  district: string;
  location: string;
  photo_path: string | null;
  status: IncidentStatus;
  moderated_by: string;
  created_at: string;
}

interface AlertRow {
  id: string;
  title_en: string;
  title_bn: string;
  category: string;
  severity: HazardAlert['severity'];
  areas_en: string[];
  areas_bn: string[];
  source: string;
  instructions_en: string;
  instructions_bn: string;
  issued_at: string;
  expires_at: string;
}

const reportFromRow = (r: ReportRow): Report => ({
  ...r,
  reporter_id: r.reporter_id ?? undefined,
  timestamp: formatTime(r.created_at),
});

const alertFromRow = (a: AlertRow): HazardAlert => ({
  ...a,
  status: new Date(a.expires_at) > new Date() ? 'active' : 'expired',
  issued_at: formatTime(a.issued_at),
  expires_at: formatTime(a.expires_at),
});

let started = false;

/** Connects to Supabase once, on the first page that reads the store. */
function startBackend() {
  const sb = getSupabase();
  if (!sb || started) return;
  started = true;

  sb.auth.onAuthStateChange((event, session) => {
    // Supabase advises not to await other Supabase calls inside this callback.
    setTimeout(() => {
      if (session?.user) {
        if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'USER_UPDATED') {
          void loadSignedIn(session.user.id, session.user.email ?? '');
        }
      } else {
        clearPersonal();
        void loadPublic();
      }
    }, 0);
  });

  // New, changed or removed alerts appear without reloading the page.
  sb.channel('alerts')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'alerts' }, () => void loadAlerts())
    .subscribe();
}

function clearPersonal() {
  setState((s) => ({
    ...s,
    user: null,
    contacts: [],
    checklist: {},
    sosHistory: [],
    auditLogs: [],
    members: [],
    // Keep only what anyone may see; the next load refreshes it.
    reports: s.reports.filter((r) => !r.queued && isPublicStatus(r.status)),
  }));
}

async function loadAlerts() {
  const sb = getSupabase();
  if (!sb || !navigator.onLine) return;
  try {
    const rows = check(await sb.from('alerts').select('*').order('issued_at', { ascending: false }).limit(100)) as AlertRow[];
    setState((s) => ({ ...s, alerts: rows.map(alertFromRow) }));
  } catch (e) {
    console.warn('Could not load alerts', e);
  }
}

async function loadReports() {
  const sb = getSupabase();
  if (!sb || !navigator.onLine) return;
  try {
    // The database returns only what this person may see (published, own, or all for staff).
    const rows = check(await sb.from('reports').select('*').order('created_at', { ascending: false }).limit(300)) as ReportRow[];
    setState((s) => ({ ...s, reports: [...s.reports.filter((r) => r.queued), ...rows.map(reportFromRow)] }));
  } catch (e) {
    console.warn('Could not load reports', e);
  }
}

async function loadPublic() {
  await Promise.all([loadAlerts(), loadReports()]);
}

async function loadSignedIn(userId: string, email: string) {
  const sb = getSupabase();
  if (!sb || !navigator.onLine) return;
  try {
    const profile = check(await sb.from('profiles').select('id, name, role').eq('id', userId).single()) as {
      id: string;
      name: string;
      role: DbRole;
    };
    const user: User = { id: profile.id, name: profile.name, email, role: ROLE_FROM_DB[profile.role] };
    const previous = getSnapshot();
    setState((s) => ({ ...s, user }));

    if (previous.user?.id !== user.id) await moveBrowserDataToAccount(previous);

    const [contacts, sos, checklist] = await Promise.all([
      sb.from('trusted_contacts').select('id, name, phone, relation, enabled').order('created_at'),
      sb.from('sos_events').select('id, channel, with_location, created_at').order('created_at', { ascending: false }).limit(50),
      sb.from('checklist_progress').select('item_id, checked'),
    ]);
    setState((s) => ({
      ...s,
      contacts: check(contacts) as Contact[],
      sosHistory: (check(sos) as { id: string; channel: SosEvent['channel']; with_location: boolean; created_at: string }[]).map((e) => ({
        id: e.id,
        channel: e.channel,
        withLocation: e.with_location,
        timestamp: e.created_at,
      })),
      checklist: Object.fromEntries((check(checklist) as { item_id: string; checked: boolean }[]).map((c) => [c.item_id, c.checked])),
    }));

    await loadPublic();
    if (user.role !== 'Citizen') await loadStaffData(user.role);
    await store.sendQueuedReports();
  } catch (e) {
    console.warn('Could not load account', e);
    reportError(errorText(e));
  }
}

async function loadStaffData(role: Role) {
  const sb = getSupabase();
  if (!sb || role === 'Citizen') return;
  try {
    const logs = check(
      await sb.from('audit_log').select('id, actor_name, action, details, created_at').order('created_at', { ascending: false }).limit(MAX_LOGS),
    ) as { id: number; actor_name: string; action: string; details: string; created_at: string }[];
    let members: Member[] = [];
    if (role === 'Administrator') {
      const rows = check(await sb.from('profiles').select('id, name, role').order('created_at')) as { id: string; name: string; role: DbRole }[];
      members = rows.map((m) => ({ id: m.id, name: m.name, role: ROLE_FROM_DB[m.role] }));
    }
    setState((s) => ({
      ...s,
      members,
      auditLogs: logs.map((l) => ({ id: String(l.id), timestamp: l.created_at, action: l.action, user: l.actor_name, details: l.details })),
    }));
  } catch (e) {
    console.warn('Could not load staff data', e);
  }
}

/**
 * When someone signs in on a browser that has data from before (preview or guest use),
 * their contacts and checklist ticks are copied to the account so nothing is lost.
 */
async function moveBrowserDataToAccount(previous: StoreState) {
  const sb = getSupabase();
  if (!sb) return;
  const fromBrowser = previous.contacts.filter((c) => !/^[0-9a-f-]{36}$/.test(c.id));
  const ticked = Object.entries(previous.checklist).filter(([, v]) => v);
  if (fromBrowser.length) {
    const { error } = await sb
      .from('trusted_contacts')
      .insert(fromBrowser.map((c) => ({ name: c.name, phone: c.phone, relation: c.relation, enabled: c.enabled })));
    if (error) console.warn('Could not copy contacts', error.message);
  }
  if (ticked.length) {
    const { error } = await sb.from('checklist_progress').upsert(ticked.map(([item_id]) => ({ item_id, checked: true })));
    if (error) console.warn('Could not copy checklist', error.message);
  }
}

// ---------------------------------------------------------------------------------------------
// Photos
// ---------------------------------------------------------------------------------------------

/**
 * Shrinks a photo to at most 1600px and re-saves it as JPEG. Re-drawing it on a canvas also drops
 * the hidden data cameras add (including the GPS position), so a photo never reveals more than
 * the person chose to type.
 */
async function preparePhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82));
  if (!blob) throw new Error('Could not read the photo');
  return blob;
}

const signedUrls = new Map<string, Promise<string | null>>();

/** A temporary link to a report photo (the bucket is private). */
export function getPhotoUrl(path: string): Promise<string | null> {
  const sb = getSupabase();
  if (!sb) return Promise.resolve(null);
  if (!signedUrls.has(path)) {
    signedUrls.set(
      path,
      sb.storage
        .from(PHOTO_BUCKET)
        .createSignedUrl(path, 3600)
        .then((r) => r.data?.signedUrl ?? null),
    );
  }
  return signedUrls.get(path)!;
}

async function insertReport(r: ReportInput, photo?: Blob | null): Promise<Report> {
  const sb = getSupabase()!;
  const userId = getSnapshot().user!.id;
  let photo_path: string | null = null;
  if (photo) {
    photo_path = `${userId}/${crypto.randomUUID()}.jpg`;
    check(await sb.storage.from(PHOTO_BUCKET).upload(photo_path, photo, { contentType: 'image/jpeg' }));
  }
  const row = check(
    await sb
      .from('reports')
      // A citizen writes in one language: the same text is shown in both.
      .insert({ ...r, title_bn: r.title_en, description_bn: r.description_en, photo_path })
      .select('*')
      .single(),
  ) as ReportRow;
  return reportFromRow(row);
}

/** Photos taken offline wait in memory until the report is sent (lost if the page is closed). */
const queuedPhotos = new Map<string, Blob>();

// ---------------------------------------------------------------------------------------------
// Actions used by the pages
// ---------------------------------------------------------------------------------------------

function roleFor(email: string): Role {
  const e = email.toLowerCase();
  if (e.includes('admin')) return 'Administrator';
  if (e.includes('moderator')) return 'Moderator';
  return 'Citizen';
}

export const store = {
  backendEnabled,

  // --- Account ---

  /** Preview mode only: signs in without any check, kept in this browser. */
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

  /** Backend mode: emails a 6-digit sign-in code. A new account is made on first use. */
  async sendCode(email: string, name?: string): Promise<void> {
    const sb = getSupabase()!;
    const { error } = await sb.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: true, data: name?.trim() ? { name: name.trim() } : undefined },
    });
    if (error) throw new Error(error.message);
  },

  /** Backend mode: checks the code from the email and signs in. */
  async verifyCode(email: string, code: string): Promise<void> {
    const sb = getSupabase()!;
    const { error } = await sb.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' });
    if (error) throw new Error(error.message);
  },

  async signOut() {
    const sb = getSupabase();
    if (sb) {
      await sb.auth.signOut();
      clearPersonal();
      return;
    }
    setState((s) => ({ ...withLog(s, 'AUTH_LOGOUT', 'Signed out'), user: null }));
  },

  // --- Trusted contacts ---
  async addContact(c: Omit<Contact, 'id' | 'enabled'>) {
    const tempId = newId('cnt');
    setState((s) => withLog({ ...s, contacts: [...s.contacts, { ...c, id: tempId, enabled: true }] }, 'CONTACT_ADD', `Added contact ${c.name}`));
    const sb = getSupabase();
    if (!sb || !getSnapshot().user) return;
    try {
      const row = check(await sb.from('trusted_contacts').insert(c).select('id, name, phone, relation, enabled').single()) as Contact;
      setState((s) => ({ ...s, contacts: s.contacts.map((x) => (x.id === tempId ? row : x)) }));
    } catch (e) {
      setState((s) => ({ ...s, contacts: s.contacts.filter((x) => x.id !== tempId) }));
      reportError(errorText(e));
    }
  },

  async removeContact(id: string) {
    const before = getSnapshot().contacts;
    setState((s) => withLog({ ...s, contacts: s.contacts.filter((c) => c.id !== id) }, 'CONTACT_DELETE', `Removed contact ${id}`));
    const sb = getSupabase();
    if (!sb || !getSnapshot().user) return;
    const { error } = await sb.from('trusted_contacts').delete().eq('id', id);
    if (error) {
      setState((s) => ({ ...s, contacts: before }));
      reportError(error.message);
    }
  },

  async toggleContact(id: string) {
    const contact = getSnapshot().contacts.find((c) => c.id === id);
    if (!contact) return;
    const flip = (s: StoreState) => ({ ...s, contacts: s.contacts.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c)) });
    setState(flip);
    const sb = getSupabase();
    if (!sb || !getSnapshot().user) return;
    const { error } = await sb.from('trusted_contacts').update({ enabled: !contact.enabled }).eq('id', id);
    if (error) {
      setState(flip);
      reportError(error.message);
    }
  },

  // --- SOS history (never stores coordinates) ---
  recordSos(channel: SosEvent['channel'], withLocation: boolean) {
    const event: SosEvent = { id: newId('sos'), timestamp: new Date().toISOString(), channel, withLocation };
    setState((s) => withLog({ ...s, sosHistory: [event, ...s.sosHistory].slice(0, 50) }, 'SOS_SHARED', `SOS message shared via ${channel}`));
    const sb = getSupabase();
    if (sb && getSnapshot().user && navigator.onLine) {
      // Best effort: the SOS itself never waits for the server.
      void sb
        .from('sos_events')
        .insert({ channel, with_location: withLocation })
        .then(({ error }) => {
          if (error) console.warn('Could not save SOS history', error.message);
        });
    }
  },

  // --- Incident reports ---

  /**
   * Sends a report. In backend mode the person must be signed in; offline, the report waits
   * and is sent when the connection returns. Returns false if it could not be saved.
   */
  async submitReport(r: ReportInput, photo?: File | null): Promise<boolean> {
    const sb = getSupabase();
    const s0 = getSnapshot();
    const offline = !navigator.onLine;
    let blob: Blob | null = null;
    if (photo && sb) {
      try {
        blob = await preparePhoto(photo);
      } catch (e) {
        reportError(errorText(e));
        return false;
      }
    }

    const local: Report = {
      ...r,
      id: newId('rep'),
      title_bn: r.title_en,
      description_bn: r.description_en,
      status: 'SUBMITTED',
      timestamp: new Date().toLocaleString(),
      moderated_by: '',
      reporter_id: s0.user?.id ?? 'guest',
      queued: offline || undefined,
    };

    if (!sb || offline) {
      if (blob) queuedPhotos.set(local.id, blob);
      setState((s) => withLog({ ...s, reports: [local, ...s.reports] }, 'REPORT_SUBMIT', `Report submitted: ${r.title_en}`));
      return true;
    }

    try {
      const saved = await insertReport(r, blob);
      setState((s) => ({ ...s, reports: [saved, ...s.reports] }));
      return true;
    } catch (e) {
      reportError(errorText(e));
      return false;
    }
  },

  /** Sends reports that were made offline. */
  async sendQueuedReports() {
    const queued = getSnapshot().reports.filter((r) => r.queued);
    if (!queued.length || !navigator.onLine) return;
    const sb = getSupabase();
    if (!sb) {
      // Preview mode: the browser is the only place reports go.
      setState((s) =>
        withLog({ ...s, reports: s.reports.map((r) => (r.queued ? { ...r, queued: false } : r)) }, 'REPORT_SYNC', 'Reports made offline were sent'),
      );
      return;
    }
    if (!getSnapshot().user) return; // sent after the next sign-in
    for (const q of queued) {
      try {
        const saved = await insertReport(
          { title_en: q.title_en, description_en: q.description_en, category: q.category, division: q.division, district: q.district, location: q.location },
          queuedPhotos.get(q.id),
        );
        queuedPhotos.delete(q.id);
        setState((s) => ({ ...s, reports: s.reports.map((r) => (r.id === q.id ? saved : r)) }));
      } catch (e) {
        reportError(errorText(e));
        return;
      }
    }
  },

  /** Moves a report to a new status if the lifecycle allows it. Returns false otherwise. */
  async moderateReport(id: string, to: IncidentStatus): Promise<boolean> {
    const current = getSnapshot().reports.find((r) => r.id === id);
    if (!current || !canChangeStatus(current.status, to)) return false;
    const name = getSnapshot().user?.name ?? 'Moderator';
    setState((s) =>
      withLog(
        { ...s, reports: s.reports.map((r) => (r.id === id ? { ...r, status: to, moderated_by: name } : r)) },
        'REPORT_MODERATE',
        `Report ${id}: ${current.status} → ${to}`,
      ),
    );
    const sb = getSupabase();
    if (!sb) return true;
    const { error } = await sb.from('reports').update({ status: to }).eq('id', id);
    if (error) {
      setState((s) => ({ ...s, reports: s.reports.map((r) => (r.id === id ? current : r)) }));
      reportError(error.message);
      return false;
    }
    void loadStaffData(getSnapshot().user?.role ?? 'Citizen');
    return true;
  },

  // --- Alerts ---
  async publishAlert(a: AlertInput, hoursValid = 48): Promise<boolean> {
    const now = new Date();
    const expires = new Date(now.getTime() + hoursValid * 3600 * 1000);
    const sb = getSupabase();
    if (!sb) {
      const alert: HazardAlert = { ...a, id: newId('alert'), status: 'active', issued_at: now.toLocaleString(), expires_at: expires.toLocaleString() };
      setState((s) => withLog({ ...s, alerts: [alert, ...s.alerts] }, 'ALERT_PUBLISH', `Published alert: ${a.title_en}`));
      return true;
    }
    try {
      const row = check(
        await sb.from('alerts').insert({ ...a, issued_at: now.toISOString(), expires_at: expires.toISOString() }).select('*').single(),
      ) as AlertRow;
      setState((s) => ({ ...s, alerts: [alertFromRow(row), ...s.alerts.filter((x) => x.id !== row.id)] }));
      void loadStaffData(getSnapshot().user?.role ?? 'Citizen');
      return true;
    } catch (e) {
      reportError(errorText(e));
      return false;
    }
  },

  async removeAlert(id: string) {
    const before = getSnapshot().alerts;
    setState((s) => withLog({ ...s, alerts: s.alerts.filter((a) => a.id !== id) }, 'ALERT_REMOVE', `Removed alert ${id}`));
    const sb = getSupabase();
    if (!sb) return;
    const { error } = await sb.from('alerts').delete().eq('id', id);
    if (error) {
      setState((s) => ({ ...s, alerts: before }));
      reportError(error.message);
    } else void loadStaffData(getSnapshot().user?.role ?? 'Citizen');
  },

  // --- Roles (administrators) ---
  async setRole(memberId: string, role: Role): Promise<boolean> {
    const sb = getSupabase();
    if (!sb) return false;
    const { error } = await sb.from('profiles').update({ role: ROLE_TO_DB[role] }).eq('id', memberId);
    if (error) {
      reportError(error.message);
      return false;
    }
    await loadStaffData('Administrator');
    return true;
  },

  // --- Preparedness checklist ---
  async toggleChecklist(itemId: string) {
    const checked = !getSnapshot().checklist[itemId];
    setState((s) => ({ ...s, checklist: { ...s.checklist, [itemId]: checked } }));
    const sb = getSupabase();
    if (!sb || !getSnapshot().user) return;
    const { error } = checked
      ? await sb.from('checklist_progress').upsert({ item_id: itemId, checked: true })
      : await sb.from('checklist_progress').delete().eq('item_id', itemId);
    if (error) reportError(error.message);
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
        note: backendEnabled
          ? 'Copy of your PROHORI account data. Location coordinates are never stored.'
          : 'PROHORI keeps this data only in your browser. Location coordinates are never stored.',
      },
      null,
      2,
    );
  },

  /** Deletes the account and everything personal (backend), or the browser copy (preview). */
  async deleteMyData(): Promise<boolean> {
    const sb = getSupabase();
    const user = getSnapshot().user;
    if (sb && user) {
      try {
        // Photos first (storage API), then the account and its rows (one database function).
        const files = check(await sb.storage.from(PHOTO_BUCKET).list(user.id, { limit: 1000 })) as { name: string }[];
        if (files.length) check(await sb.storage.from(PHOTO_BUCKET).remove(files.map((f) => `${user.id}/${f.name}`)));
        check(await sb.rpc('delete_my_account'));
        await sb.auth.signOut({ scope: 'local' });
      } catch (e) {
        reportError(errorText(e));
        return false;
      }
    }
    setState((s) => ({
      ...s,
      user: null,
      contacts: [],
      checklist: {},
      sosHistory: [],
      auditLogs: backendEnabled ? [] : s.auditLogs,
      members: [],
      reports: backendEnabled ? s.reports.filter((r) => r.reporter_id !== user?.id) : s.reports,
    }));
    return true;
  },
};
