/**
 * PROHORI (প্রহরী) — Persistent Local Database & State Manager
 * Emulates a secure client-side relational model with role-based permissions,
 * audit logging, moderation states, and privacy-first storage policies.
 */

const PROHORI_DB = {
  KEYS: {
    AUTH_USER: 'prohori_auth_user',
    CONTACTS: 'prohori_contacts',
    REPORTS: 'prohori_incident_reports',
    ALERTS: 'prohori_hazard_alerts',
    CHECKLIST: 'prohori_checklist_progress',
    AUDIT_LOGS: 'prohori_audit_logs',
    LOCATION_SESSIONS: 'prohori_location_sessions',
    SETTINGS: 'prohori_user_settings'
  },

  init() {
    // Initialize default contacts if none exist
    if (!localStorage.getItem(this.KEYS.CONTACTS)) {
      const defaultContacts = [
        { id: 'cnt-1', name: 'Father / Abbu', phone: '+8801711000001', relation: 'Parent', priority: 1, enabled: true },
        { id: 'cnt-2', name: 'Sister / Apu', phone: '+8801819000002', relation: 'Sibling', priority: 2, enabled: true }
      ];
      localStorage.setItem(this.KEYS.CONTACTS, JSON.stringify(defaultContacts));
    }

    // Initialize incident reports if none exist
    if (!localStorage.getItem(this.KEYS.REPORTS)) {
      localStorage.setItem(this.KEYS.REPORTS, JSON.stringify(PROHORI_DATA.incidentReports));
    }

    // Initialize alerts if none exist
    if (!localStorage.getItem(this.KEYS.ALERTS)) {
      localStorage.setItem(this.KEYS.ALERTS, JSON.stringify(PROHORI_DATA.alerts));
    }

    // Initialize checklist progress
    if (!localStorage.getItem(this.KEYS.CHECKLIST)) {
      const initChecklist = {};
      PROHORI_DATA.checklistItems.forEach(item => {
        initChecklist[item.id] = false;
      });
      localStorage.setItem(this.KEYS.CHECKLIST, JSON.stringify(initChecklist));
    }

    // Initialize audit logs
    if (!localStorage.getItem(this.KEYS.AUDIT_LOGS)) {
      const initialLogs = [
        { id: 'log-1', timestamp: new Date().toISOString(), action: 'SYSTEM_BOOT', user: 'System', details: 'PROHORI database initialized with verified fixtures.' }
      ];
      localStorage.setItem(this.KEYS.AUDIT_LOGS, JSON.stringify(initialLogs));
    }
  },

  // === AUTHENTICATION & ROLE MANAGEMENT ===
  getCurrentUser() {
    const userJson = localStorage.getItem(this.KEYS.AUTH_USER);
    if (!userJson) {
      // Default to guest visitor
      return { id: 'guest', name: 'Guest Visitor', email: '', role: 'Visitor', loggedIn: false };
    }
    try {
      return JSON.parse(userJson);
    } catch (e) {
      return { id: 'guest', name: 'Guest Visitor', email: '', role: 'Visitor', loggedIn: false };
    }
  },

  login(email, password, role = 'Registered User') {
    if (!email || !password) return { success: false, message: 'Please provide email and password.' };
    
    // Check if logging in as mock admin
    let userRole = role;
    if (email.toLowerCase().includes('admin')) {
      userRole = 'Administrator';
    } else if (email.toLowerCase().includes('moderator')) {
      userRole = 'Report Moderator';
    }

    const user = {
      id: 'usr_' + Date.now(),
      name: email.split('@')[0],
      email: email,
      role: userRole,
      loggedIn: true,
      lastLogin: new Date().toISOString()
    };

    localStorage.setItem(this.KEYS.AUTH_USER, JSON.stringify(user));
    this.addAuditLog('AUTH_LOGIN', user.name, `User signed in with role: ${user.role}`);
    return { success: true, user };
  },

  logout() {
    const user = this.getCurrentUser();
    this.addAuditLog('AUTH_LOGOUT', user.name, 'User signed out');
    localStorage.removeItem(this.KEYS.AUTH_USER);
  },

  // === CONTACTS CRUD ===
  getContacts() {
    try {
      return JSON.parse(localStorage.getItem(this.KEYS.CONTACTS)) || [];
    } catch {
      return [];
    }
  },

  addContact(contact) {
    const contacts = this.getContacts();
    const newContact = {
      id: 'cnt-' + Date.now(),
      name: contact.name,
      phone: contact.phone,
      relation: contact.relation || 'Family',
      priority: contacts.length + 1,
      enabled: true
    };
    contacts.push(newContact);
    localStorage.setItem(this.KEYS.CONTACTS, JSON.stringify(contacts));
    this.addAuditLog('CONTACT_ADD', 'User', `Added emergency contact: ${contact.name}`);
    return newContact;
  },

  deleteContact(id) {
    let contacts = this.getContacts();
    contacts = contacts.filter(c => c.id !== id);
    localStorage.setItem(this.KEYS.CONTACTS, JSON.stringify(contacts));
    this.addAuditLog('CONTACT_DELETE', 'User', `Deleted contact id: ${id}`);
  },

  toggleContactStatus(id) {
    const contacts = this.getContacts();
    const target = contacts.find(c => c.id === id);
    if (target) {
      target.enabled = !target.enabled;
      localStorage.setItem(this.KEYS.CONTACTS, JSON.stringify(contacts));
    }
  },

  // === INCIDENT REPORTS ===
  getReports(includeUnderReview = false) {
    try {
      const reports = JSON.parse(localStorage.getItem(this.KEYS.REPORTS)) || [];
      if (includeUnderReview) {
        return reports;
      }
      // Public only sees verified & published reports
      return reports.filter(r => r.status === 'verified');
    } catch {
      return [];
    }
  },

  addReport(reportData) {
    const reports = this.getReports(true);
    const newReport = {
      id: 'rep-' + Date.now(),
      title_en: reportData.title,
      title_bn: reportData.title,
      category: reportData.category,
      division: reportData.division,
      district: reportData.district,
      location: reportData.location,
      description_en: reportData.description,
      description_bn: reportData.description,
      status: 'submitted', // submitted -> moderation queue
      timestamp: new Date().toLocaleString(),
      moderated_by: 'Pending Moderation',
      reporter_id: this.getCurrentUser().id
    };
    reports.unshift(newReport);
    localStorage.setItem(this.KEYS.REPORTS, JSON.stringify(reports));
    this.addAuditLog('REPORT_SUBMIT', this.getCurrentUser().name, `Incident report submitted: ${reportData.title}`);
    return newReport;
  },

  updateReportStatus(id, newStatus, moderatorNotes = '') {
    const reports = this.getReports(true);
    const target = reports.find(r => r.id === id);
    if (target) {
      target.status = newStatus;
      target.moderated_by = this.getCurrentUser().name + (moderatorNotes ? ` (${moderatorNotes})` : '');
      localStorage.setItem(this.KEYS.REPORTS, JSON.stringify(reports));
      this.addAuditLog('REPORT_MODERATE', this.getCurrentUser().name, `Report ${id} changed to ${newStatus}`);
      return true;
    }
    return false;
  },

  // === HAZARD ALERTS ===
  getAlerts() {
    try {
      return JSON.parse(localStorage.getItem(this.KEYS.ALERTS)) || [];
    } catch {
      return [];
    }
  },

  publishAlert(alertData) {
    const alerts = this.getAlerts();
    const newAlert = {
      id: 'alert-' + Date.now(),
      title_en: alertData.title_en,
      title_bn: alertData.title_bn,
      category: alertData.category,
      severity: alertData.severity,
      status: 'active',
      areas_en: alertData.areas_en || ['Bangladesh Coastal & Inland Areas'],
      areas_bn: alertData.areas_bn || ['উপকূল ও অভ্যন্তরীণ অঞ্চল'],
      issued_at: new Date().toLocaleString(),
      expires_at: alertData.expires_at || '48 Hours from issue',
      source: alertData.source || 'Official Department Notice',
      instructions_en: alertData.instructions_en,
      instructions_bn: alertData.instructions_bn
    };
    alerts.unshift(newAlert);
    localStorage.setItem(this.KEYS.ALERTS, JSON.stringify(alerts));
    this.addAuditLog('ALERT_PUBLISH', this.getCurrentUser().name, `Published alert: ${alertData.title_en}`);
    return newAlert;
  },

  // === PREPAREDNESS CHECKLIST ===
  getChecklistProgress() {
    try {
      return JSON.parse(localStorage.getItem(this.KEYS.CHECKLIST)) || {};
    } catch {
      return {};
    }
  },

  toggleChecklistItem(itemId) {
    const progress = this.getChecklistProgress();
    progress[itemId] = !progress[itemId];
    localStorage.setItem(this.KEYS.CHECKLIST, JSON.stringify(progress));
    return progress[itemId];
  },

  // === LOCATION SHARING LOGS & AUDIT ===
  addAuditLog(action, user, details) {
    try {
      const logs = JSON.parse(localStorage.getItem(this.KEYS.AUDIT_LOGS)) || [];
      logs.unshift({
        id: 'log-' + Date.now(),
        timestamp: new Date().toISOString(),
        action,
        user,
        details
      });
      // Cap at 200 logs to maintain lightweight performance
      if (logs.length > 200) logs.pop();
      localStorage.setItem(this.KEYS.AUDIT_LOGS, JSON.stringify(logs));
    } catch (e) {
      console.warn('Audit log write failure:', e);
    }
  },

  getAuditLogs() {
    try {
      return JSON.parse(localStorage.getItem(this.KEYS.AUDIT_LOGS)) || [];
    } catch {
      return [];
    }
  },

  // === PRIVACY CONTROLS ===
  exportUserData() {
    const data = {
      user: this.getCurrentUser(),
      contacts: this.getContacts(),
      checklist: this.getChecklistProgress(),
      exportTimestamp: new Date().toISOString(),
      disclaimer: "PROHORI strictly safeguards user telemetry. No coordinates are archived on public databases."
    };
    return JSON.stringify(data, null, 2);
  },

  deleteUserData() {
    localStorage.removeItem(this.KEYS.AUTH_USER);
    localStorage.removeItem(this.KEYS.CONTACTS);
    localStorage.removeItem(this.KEYS.CHECKLIST);
    localStorage.removeItem(this.KEYS.LOCATION_SESSIONS);
    this.init();
    return true;
  }
};

PROHORI_DB.init();
window.PROHORI_DB = PROHORI_DB;
