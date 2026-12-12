/**
 * PROHORI (প্রহরী) — Administration & Moderation Engine
 * Calculates metrics directly from database records (never fabricated),
 * manages moderation pipelines, publishes verified disaster notices,
 * and maintains security audit trails.
 */

const PROHORI_ADMIN = {
  activeTab: 'overview',

  init() {
    this.renderOverview();
    this.renderModerationQueue();
    this.renderAlertsManagement();
    this.renderServicesManagement();
    this.renderAuditLogs();
    this.renderHealthStatus();
  },

  switchTab(tabName) {
    this.activeTab = tabName;
    document.querySelectorAll('.admin-tab-btn').forEach(btn => {
      if (btn.getAttribute('data-tab') === tabName) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    document.querySelectorAll('.admin-tab-pane').forEach(pane => {
      if (pane.id === `adminPane_${tabName}`) {
        pane.style.display = 'block';
      } else {
        pane.style.display = 'none';
      }
    });

    if (tabName === 'overview') this.renderOverview();
    if (tabName === 'reports') this.renderModerationQueue();
    if (tabName === 'alerts') this.renderAlertsManagement();
    if (tabName === 'services') this.renderServicesManagement();
    if (tabName === 'audit') this.renderAuditLogs();
    if (tabName === 'health') this.renderHealthStatus();
  },

  renderOverview() {
    const reports = PROHORI_DB.getReports(true);
    const alerts = PROHORI_DB.getAlerts();
    const facilities = PROHORI_DATA.facilities;
    const auditLogs = PROHORI_DB.getAuditLogs();
    const contacts = PROHORI_DB.getContacts();

    const pendingReports = reports.filter(r => r.status === 'submitted' || r.status === 'under_review').length;
    const activeAlerts = alerts.filter(a => a.status === 'active').length;
    const verifiedServices = facilities.filter(f => f.verified).length;

    const statPending = document.getElementById('adminStat_pendingReports');
    const statAlerts = document.getElementById('adminStat_activeAlerts');
    const statServices = document.getElementById('adminStat_verifiedServices');
    const statLogs = document.getElementById('adminStat_auditLogs');

    if (statPending) statPending.textContent = pendingReports;
    if (statAlerts) statAlerts.textContent = activeAlerts;
    if (statServices) statServices.textContent = verifiedServices;
    if (statLogs) statLogs.textContent = auditLogs.length;
  },

  renderModerationQueue() {
    const container = document.getElementById('adminReportsTableBody');
    if (!container) return;

    const reports = PROHORI_DB.getReports(true);
    container.innerHTML = '';

    if (reports.length === 0) {
      container.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--text-muted);">No reports in database.</td></tr>`;
      return;
    }

    reports.forEach(r => {
      const tr = document.createElement('tr');
      tr.style.borderBottom = '1px solid var(--border)';

      let badgeClass = 'badge-info';
      if (r.status === 'verified') badgeClass = 'badge-verified';
      if (r.status === 'submitted') badgeClass = 'badge-warning';
      if (r.status === 'rejected') badgeClass = 'badge-emergency';

      tr.innerHTML = `
        <td style="padding:12px;font-size:13px;font-weight:700;">#${r.id}</td>
        <td style="padding:12px;font-size:13px;">
          <strong>${r.title_en || r.title_bn}</strong>
          <div style="font-size:11px;color:var(--text-muted);">${r.location || 'N/A'}, ${r.district || ''}</div>
        </td>
        <td style="padding:12px;font-size:12px;"><span class="badge ${badgeClass}">${r.status.toUpperCase()}</span></td>
        <td style="padding:12px;font-size:12px;color:var(--text-muted);">${r.timestamp}</td>
        <td style="padding:12px;font-size:12px;">${r.moderated_by || 'Pending'}</td>
        <td style="padding:12px;font-size:12px;text-align:right;">
          <div style="display:inline-flex;gap:6px;">
            ${r.status !== 'verified' ? `
              <button class="btn btn-sm btn-primary" onclick="PROHORI_ADMIN.moderateReport('${r.id}', 'verified')">
                <i class="fa-solid fa-check"></i> Approve
              </button>
            ` : ''}
            ${r.status !== 'rejected' ? `
              <button class="btn btn-sm btn-outline text-danger" onclick="PROHORI_ADMIN.moderateReport('${r.id}', 'rejected')">
                <i class="fa-solid fa-xmark"></i> Reject
              </button>
            ` : ''}
          </div>
        </td>
      `;
      container.appendChild(tr);
    });
  },

  moderateReport(id, newStatus) {
    const success = PROHORI_DB.updateReportStatus(id, newStatus, 'Actioned via Admin Center');
    if (success) {
      PROHORI_APP.showToast(`Report ${id} marked as ${newStatus}`, 'success');
      this.renderModerationQueue();
      this.renderOverview();
      // Re-render user view reports
      PROHORI_APP.renderIncidentReports();
    }
  },

  renderAlertsManagement() {
    const container = document.getElementById('adminAlertsList');
    if (!container) return;

    const alerts = PROHORI_DB.getAlerts();
    container.innerHTML = '';

    alerts.forEach(a => {
      const card = document.createElement('div');
      card.className = `alert-item-card severity-${a.severity}`;
      card.style.marginBottom = '10px';
      card.innerHTML = `
        <div class="alert-icon-wrap"><i class="fa-solid fa-triangle-exclamation"></i></div>
        <div class="alert-body">
          <div class="alert-header-row">
            <h4 class="alert-title">${a.title_en} / ${a.title_bn}</h4>
            <span class="badge ${a.severity === 'high' ? 'badge-emergency' : 'badge-warning'}">${a.severity.toUpperCase()}</span>
          </div>
          <p class="alert-desc">${a.instructions_en || a.instructions_bn}</p>
          <div class="alert-footer-meta">
            <span><strong>Source:</strong> ${a.source}</span>
            <span><strong>Issued:</strong> ${a.issued_at}</span>
            <span><strong>Status:</strong> ${a.status}</span>
          </div>
        </div>
      `;
      container.appendChild(card);
    });
  },

  handleCreateAlertSubmit(e) {
    e.preventDefault();
    const title_en = document.getElementById('alertInput_title_en').value.trim();
    const title_bn = document.getElementById('alertInput_title_bn').value.trim();
    const category = document.getElementById('alertInput_category').value;
    const severity = document.getElementById('alertInput_severity').value;
    const source = document.getElementById('alertInput_source').value.trim();
    const instructions_en = document.getElementById('alertInput_inst_en').value.trim();
    const instructions_bn = document.getElementById('alertInput_inst_bn').value.trim();

    if (!title_en || !title_bn || !source) {
      PROHORI_APP.showToast('Please fill all required bilingual fields.', 'error');
      return;
    }

    PROHORI_DB.publishAlert({
      title_en,
      title_bn,
      category,
      severity,
      source,
      instructions_en,
      instructions_bn
    });

    PROHORI_APP.showToast('Official disaster alert published successfully.', 'success');
    e.target.reset();
    this.renderAlertsManagement();
    this.renderOverview();
    PROHORI_APP.renderAlerts();
  },

  renderServicesManagement() {
    const container = document.getElementById('adminServicesTableBody');
    if (!container) return;

    const facilities = PROHORI_DATA.facilities;
    container.innerHTML = '';

    facilities.forEach(f => {
      const tr = document.createElement('tr');
      tr.style.borderBottom = '1px solid var(--border)';
      tr.innerHTML = `
        <td style="padding:10px;font-size:12px;font-weight:700;">${f.id}</td>
        <td style="padding:10px;font-size:13px;"><strong>${f.name_en}</strong><br><span style="font-size:11px;color:var(--text-muted);">${f.name_bn}</span></td>
        <td style="padding:10px;font-size:12px;"><span class="badge badge-info">${f.type.toUpperCase()}</span></td>
        <td style="padding:10px;font-size:12px;">${f.division.toUpperCase()} / ${f.district.toUpperCase()}</td>
        <td style="padding:10px;font-size:12px;">${f.phone}</td>
        <td style="padding:10px;font-size:12px;"><span class="badge badge-verified">VERIFIED</span></td>
      `;
      container.appendChild(tr);
    });
  },

  renderAuditLogs() {
    const container = document.getElementById('adminAuditLogsList');
    if (!container) return;

    const logs = PROHORI_DB.getAuditLogs();
    container.innerHTML = '';

    logs.forEach(log => {
      const item = document.createElement('div');
      item.style.padding = '10px';
      item.style.borderBottom = '1px solid var(--border)';
      item.style.fontSize = '12px';
      item.style.display = 'flex';
      item.style.justifyContent = 'space-between';
      item.style.alignItems = 'center';
      item.innerHTML = `
        <div>
          <span style="font-weight:700;color:var(--primary);margin-right:8px;">[${log.action}]</span>
          <span>${log.details}</span>
          <span style="color:var(--text-muted);margin-left:8px;">by ${log.user}</span>
        </div>
        <div style="color:var(--text-light);font-size:11px;">${new Date(log.timestamp).toLocaleTimeString()}</div>
      `;
      container.appendChild(item);
    });
  },

  renderHealthStatus() {
    const list = document.getElementById('adminHealthList');
    if (!list) return;

    const hasGeo = 'geolocation' in navigator;
    const hasAudio = 'AudioContext' in window || 'webkitAudioContext' in window;
    const hasStorage = 'localStorage' in window;
    const isLeafletReady = typeof L !== 'undefined';

    list.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(240px, 1fr));gap:1rem;">
        <div class="card" style="padding:1rem;">
          <div style="font-size:12px;color:var(--text-muted);">Database & Persistence Engine</div>
          <div style="font-size:16px;font-weight:700;color:var(--success);margin-top:4px;"><i class="fa-solid fa-circle-check"></i> ${hasStorage ? 'Operational (Active)' : 'Unavailable'}</div>
          <div style="font-size:11px;color:var(--text-muted);margin-top:4px;">Client Schema: Relational Emulation</div>
        </div>
        <div class="card" style="padding:1rem;">
          <div style="font-size:12px;color:var(--text-muted);">Interactive Map Engine</div>
          <div style="font-size:16px;font-weight:700;color:var(--success);margin-top:4px;"><i class="fa-solid fa-circle-check"></i> ${isLeafletReady ? 'Online (Leaflet / OSM)' : 'Loading'}</div>
          <div style="font-size:11px;color:var(--text-muted);margin-top:4px;">Spatial Layer: 64 BD Districts</div>
        </div>
        <div class="card" style="padding:1rem;">
          <div style="font-size:12px;color:var(--text-muted);">Web Audio Siren Synthesizer</div>
          <div style="font-size:16px;font-weight:700;color:var(--success);margin-top:4px;"><i class="fa-solid fa-circle-check"></i> ${hasAudio ? 'Ready (Web Audio API)' : 'Unsupported'}</div>
          <div style="font-size:11px;color:var(--text-muted);margin-top:4px;">Synthesizer: 650Hz - 950Hz Modulated</div>
        </div>
        <div class="card" style="padding:1rem;">
          <div style="font-size:12px;color:var(--text-muted);">Browser Geolocation API</div>
          <div style="font-size:16px;font-weight:700;color:var(--success);margin-top:4px;"><i class="fa-solid fa-circle-check"></i> ${hasGeo ? 'Supported (Consent Required)' : 'Unavailable'}</div>
          <div style="font-size:11px;color:var(--text-muted);margin-top:4px;">Policy: Strict Explicit Permission</div>
        </div>
      </div>
    `;
  }
};

window.PROHORI_ADMIN = PROHORI_ADMIN;
