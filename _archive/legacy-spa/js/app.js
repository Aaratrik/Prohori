/**
 * PROHORI (প্রহরী) — Main Application Controller
 * Handles SPA navigation, dynamic rendering, global search,
 * high-contrast/font-size accessibility, forms, checklists, and toast alerts.
 */

const PROHORI_APP = {
  currentView: 'home',

  init() {
    PROHORI_I18N.init();

    // Setup event listeners
    this.setupNavigation();
    this.setupAccessibilityControls();
    this.setupGlobalSearch();

    // Render Initial Dynamic Data
    this.renderHelplines();
    this.renderAlerts();
    this.renderGuides();
    this.renderServicesDirectory();
    this.renderChecklist();
    this.renderIncidentReports();
    this.renderMissingPersons();
    this.renderBloodBanks();
    this.renderDashboard();

    // Handle hash routing if present
    const hash = window.location.hash.replace('#', '');
    if (hash && document.getElementById(`view_${hash}`)) {
      this.navigate(hash);
    } else {
      this.navigate('home');
    }

    // Re-render when language changes
    window.addEventListener('prohori:languageChanged', () => {
      this.renderHelplines();
      this.renderAlerts();
      this.renderGuides();
      this.renderServicesDirectory();
      this.renderChecklist();
      this.renderIncidentReports();
      this.renderMissingPersons();
      this.renderBloodBanks();
    });
  },

  // === SPA NAVIGATION ===
  setupNavigation() {
    // Top & drawer nav links
    document.querySelectorAll('[data-view-target]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        const targetView = el.getAttribute('data-view-target');
        this.navigate(targetView);
        this.closeMobileDrawer();
      });
    });

    // Mobile drawer toggle
    const menuBtn = document.getElementById('mobileMenuBtn');
    const drawer = document.getElementById('mobileDrawer');
    const closeDrawerBtn = document.getElementById('closeDrawerBtn');

    if (menuBtn && drawer) {
      menuBtn.addEventListener('click', () => drawer.classList.add('open'));
    }
    if (closeDrawerBtn && drawer) {
      closeDrawerBtn.addEventListener('click', () => drawer.classList.remove('open'));
    }
  },

  closeMobileDrawer() {
    const drawer = document.getElementById('mobileDrawer');
    if (drawer) drawer.classList.remove('open');
  },

  navigate(viewId) {
    const targetEl = document.getElementById(`view_${viewId}`);
    if (!targetEl) return;

    this.currentView = viewId;
    window.location.hash = viewId;

    // Hide all view containers
    document.querySelectorAll('.app-view-container').forEach(v => {
      v.style.display = 'none';
    });

    // Show selected view
    targetEl.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Update active state in navbars
    document.querySelectorAll('[data-view-target]').forEach(el => {
      if (el.getAttribute('data-view-target') === viewId) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    });

    // Initialize map if navigating to map view
    if (viewId === 'map' || viewId === 'home') {
      setTimeout(() => {
        if (typeof PROHORI_MAP !== 'undefined') {
          PROHORI_MAP.init('prohoriMap');
        }
      }, 100);
    }

    // Initialize admin if navigating to admin
    if (viewId === 'admin') {
      PROHORI_ADMIN.init();
    }
  },

  // === ACCESSIBILITY CONTROLS ===
  setupAccessibilityControls() {
    const contrastBtn = document.getElementById('toggleContrastBtn');
    if (contrastBtn) {
      contrastBtn.addEventListener('click', () => {
        document.body.classList.toggle('high-contrast');
        const isActive = document.body.classList.contains('high-contrast');
        this.showToast(`High Contrast ${isActive ? 'Enabled' : 'Disabled'}`, 'info');
      });
    }

    const textBtn = document.getElementById('toggleTextSizeBtn');
    if (textBtn) {
      textBtn.addEventListener('click', () => {
        document.body.classList.toggle('text-large');
        const isLarge = document.body.classList.contains('text-large');
        this.showToast(`Large Text ${isLarge ? 'Enabled' : 'Reset'}`, 'info');
      });
    }
  },

  // === TOAST NOTIFICATIONS ===
  showToast(message, type = 'info') {
    let container = document.getElementById('prohoriToastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'prohoriToastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'fa-circle-info';
    if (type === 'success') icon = 'fa-circle-check';
    if (type === 'error') icon = 'fa-triangle-exclamation';

    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, 3800);
  },

  // === RENDERING EMERGENCY HELPLINES ===
  renderHelplines() {
    const isBn = PROHORI_I18N.currentLang === 'bn';
    const helplines = PROHORI_DATA.nationalHelplines;

    // Render for Home quick access
    const homeGrid = document.getElementById('homeHelplinesGrid');
    if (homeGrid) {
      homeGrid.innerHTML = '';
      helplines.forEach(h => {
        const card = document.createElement('div');
        card.className = `emergency-service-card ${h.urgent ? 'urgent' : ''}`;
        card.innerHTML = `
          <div>
            <div class="service-card-top">
              <div class="service-icon-box"><i class="fa-solid ${h.icon}"></i></div>
              <span class="badge ${h.urgent ? 'badge-emergency' : 'badge-verified'}">
                ${PROHORI_I18N.t('verified_badge')}
              </span>
            </div>
            <h3 class="service-card-title">${isBn ? h.name_bn : h.name_en}</h3>
            <p class="service-card-desc">${isBn ? h.desc_bn : h.desc_en}</p>
          </div>
          <div>
            <div class="service-meta-info">
              <span><strong>${PROHORI_I18N.t('official_source')}:</strong> ${h.source}</span>
              <span><strong>${PROHORI_I18N.t('last_verified')}:</strong> ${h.verified_date} (${h.hours})</span>
            </div>
            <a href="tel:${h.number}" class="service-call-action">
              <span><i class="fa-solid fa-phone"></i> ${h.number}</span>
              <span style="font-size:12px;text-transform:uppercase;">${PROHORI_I18N.t('call_now')}</span>
            </a>
          </div>
        `;
        homeGrid.appendChild(card);
      });
    }

    // Render for Emergency Center view
    const ecGrid = document.getElementById('emergencyCenterGrid');
    if (ecGrid) {
      ecGrid.innerHTML = '';
      helplines.forEach(h => {
        const card = document.createElement('div');
        card.className = `emergency-service-card ${h.urgent ? 'urgent' : ''}`;
        card.innerHTML = `
          <div>
            <div class="service-card-top">
              <div class="service-icon-box"><i class="fa-solid ${h.icon}"></i></div>
              <span class="badge ${h.urgent ? 'badge-emergency' : 'badge-verified'}">
                ${PROHORI_I18N.t('verified_badge')}
              </span>
            </div>
            <h3 class="service-card-title">${isBn ? h.name_bn : h.name_en}</h3>
            <p class="service-card-desc">${isBn ? h.desc_bn : h.desc_en}</p>
          </div>
          <div>
            <div class="service-meta-info">
              <span><strong>${PROHORI_I18N.t('official_source')}:</strong> ${h.source}</span>
              <span><strong>Hours:</strong> ${h.hours}</span>
            </div>
            <a href="tel:${h.number}" class="service-call-action">
              <span><i class="fa-solid fa-phone"></i> ${h.number}</span>
              <span style="font-size:12px;text-transform:uppercase;">${PROHORI_I18N.t('call_now')}</span>
            </a>
          </div>
        `;
        ecGrid.appendChild(card);
      });
    }
  },

  // === RENDERING ALERTS ===
  renderAlerts() {
    const isBn = PROHORI_I18N.currentLang === 'bn';
    const alerts = PROHORI_DB.getAlerts();
    const container = document.getElementById('alertsListContainer');
    if (!container) return;

    container.innerHTML = '';
    if (alerts.length === 0) {
      container.innerHTML = `<div class="card" style="text-align:center;color:var(--text-muted);padding:2rem;">${PROHORI_I18N.t('no_active_alerts')}</div>`;
      return;
    }

    alerts.forEach(a => {
      const card = document.createElement('div');
      card.className = `alert-item-card severity-${a.severity}`;
      
      let icon = 'fa-triangle-exclamation';
      if (a.category === 'cyclone') icon = 'fa-tornado';
      if (a.category === 'flood') icon = 'fa-water';
      if (a.category === 'lightning') icon = 'fa-bolt';

      const areas = isBn ? a.areas_bn.join(', ') : a.areas_en.join(', ');
      const title = isBn ? a.title_bn : a.title_en;
      const inst = isBn ? a.instructions_bn : a.instructions_en;

      card.innerHTML = `
        <div class="alert-icon-wrap"><i class="fa-solid ${icon}"></i></div>
        <div class="alert-body">
          <div class="alert-header-row">
            <h3 class="alert-title">${title}</h3>
            <span class="badge ${a.severity === 'high' ? 'badge-emergency' : 'badge-warning'}">
              ${PROHORI_I18N.t(`severity_${a.severity}`)}
            </span>
          </div>
          <p class="alert-desc">${inst}</p>
          <div class="alert-footer-meta">
            <span><strong>${PROHORI_I18N.t('affected_areas')}:</strong> ${areas}</span>
            <span><strong>${PROHORI_I18N.t('official_source')}:</strong> ${a.source}</span>
            <span><strong>${PROHORI_I18N.t('issued_at')}:</strong> ${a.issued_at}</span>
          </div>
        </div>
      `;
      container.appendChild(card);
    });
  },

  // === RENDERING SAFETY GUIDES ===
  renderGuides() {
    const isBn = PROHORI_I18N.currentLang === 'bn';
    const guides = PROHORI_DATA.guides;
    const container = document.getElementById('guidesGridContainer');
    if (!container) return;

    container.innerHTML = '';
    guides.forEach(g => {
      const card = document.createElement('div');
      card.className = 'guide-card';
      const title = isBn ? g.title_bn : g.title_en;
      const summary = isBn ? g.summary_bn : g.summary_en;
      const cat = isBn ? g.category_bn : g.category_en;

      card.innerHTML = `
        <div class="guide-thumb-banner">
          <i class="fa-solid ${g.icon}"></i>
        </div>
        <div class="guide-card-content">
          <div>
            <div class="guide-meta">${cat} &bull; ${g.read_time} ${PROHORI_I18N.t('read_time_min')}</div>
            <h3 class="guide-title">${title}</h3>
            <p class="guide-summary">${summary}</p>
          </div>
          <button class="btn btn-outline btn-sm" onclick="PROHORI_APP.openGuideModal('${g.id}')">
            ${PROHORI_I18N.t('read_guide')} <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      `;
      container.appendChild(card);
    });
  },

  openGuideModal(guideId) {
    const guide = PROHORI_DATA.guides.find(g => g.id === guideId);
    if (!guide) return;

    const isBn = PROHORI_I18N.currentLang === 'bn';
    const title = isBn ? guide.title_bn : guide.title_en;
    const steps = isBn ? guide.steps_bn : guide.steps_en;

    const modal = document.getElementById('guideDetailModal');
    if (!modal) return;

    document.getElementById('guideModalTitle').textContent = title;
    
    const body = document.getElementById('guideModalBody');
    body.innerHTML = `
      <div style="margin-bottom:1.25rem;">
        <span class="badge badge-info">${isBn ? guide.category_bn : guide.category_en}</span>
        <span style="font-size:12px;color:var(--text-muted);margin-left:8px;">Source: ${guide.source}</span>
      </div>
      <h4 style="font-size:1rem;font-weight:700;color:var(--primary);margin-bottom:0.75rem;">Step-by-Step Action Steps:</h4>
      <ol style="padding-left:1.25rem;line-height:1.8;">
        ${steps.map(s => `<li>${s}</li>`).join('')}
      </ol>
      <div class="card" style="margin-top:1.5rem;background:var(--surface-alt);padding:1rem;font-size:13px;border-left:4px solid var(--secondary);">
        <strong>Important Advisory:</strong> Always comply with directives issued by Bangladesh Fire Service and local civil protection authorities.
      </div>
    `;

    modal.classList.add('open');
  },

  closeGuideModal() {
    const modal = document.getElementById('guideDetailModal');
    if (modal) modal.classList.remove('open');
  },

  // === RENDERING SERVICES DIRECTORY ===
  renderServicesDirectory() {
    const isBn = PROHORI_I18N.currentLang === 'bn';
    const facilities = PROHORI_DATA.facilities;
    const container = document.getElementById('servicesDirectoryList');
    if (!container) return;

    const filterType = document.getElementById('dirFilterType')?.value || 'all';
    const filterDiv = document.getElementById('dirFilterDiv')?.value || 'all';
    const query = document.getElementById('dirSearchInput')?.value.toLowerCase().trim() || '';

    const filtered = facilities.filter(f => {
      const matchType = filterType === 'all' || f.type === filterType;
      const matchDiv = filterDiv === 'all' || f.division === filterDiv;
      const matchQ = !query || f.name_en.toLowerCase().includes(query) || f.name_bn.includes(query) || f.address_en.toLowerCase().includes(query);
      return matchType && matchDiv && matchQ;
    });

    container.innerHTML = '';
    if (filtered.length === 0) {
      container.innerHTML = `<div class="card" style="text-align:center;padding:2rem;color:var(--text-muted);">${PROHORI_I18N.t('no_results_found')}</div>`;
      return;
    }

    filtered.forEach(f => {
      const card = document.createElement('div');
      card.className = 'card';
      card.style.display = 'flex';
      card.style.justifyContent = 'space-between';
      card.style.alignItems = 'center';
      card.style.flexWrap = 'wrap';
      card.style.gap = '1rem';
      card.style.marginBottom = '1rem';

      const name = isBn ? f.name_bn : f.name_en;
      const address = isBn ? f.address_bn : f.address_en;

      card.innerHTML = `
        <div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
            <span class="badge badge-info">${f.type.toUpperCase()}</span>
            <span class="badge badge-verified">VERIFIED</span>
          </div>
          <h3 style="font-size:1.15rem;font-weight:700;color:var(--primary);">${name}</h3>
          <p style="font-size:0.875rem;color:var(--text-muted);"><i class="fa-solid fa-location-dot" style="margin-right:4px;"></i>${address}</p>
          <div style="font-size:0.775rem;color:var(--text-light);margin-top:4px;">Hours: ${f.hours} &bull; Sourced via ${f.source}</div>
        </div>
        <div style="display:flex;gap:0.5rem;align-items:center;">
          <a href="tel:${f.phone}" class="btn btn-primary btn-sm">
            <i class="fa-solid fa-phone"></i> ${f.phone}
          </a>
          <a href="https://www.google.com/maps/dir/?api=1&destination=${f.lat},${f.lng}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
            <i class="fa-solid fa-diamond-turn-right"></i> Directions
          </a>
        </div>
      `;
      container.appendChild(card);
    });
  },

  // === RENDERING PREPAREDNESS CHECKLIST ===
  renderChecklist() {
    const isBn = PROHORI_I18N.currentLang === 'bn';
    const items = PROHORI_DATA.checklistItems;
    const progress = PROHORI_DB.getChecklistProgress();
    const container = document.getElementById('plannerChecklistContainer');
    if (!container) return;

    container.innerHTML = '';
    let completedCount = 0;

    items.forEach(item => {
      const isChecked = !!progress[item.id];
      if (isChecked) completedCount++;

      const div = document.createElement('div');
      div.style.cssText = 'display:flex;align-items:center;gap:12px;padding:10px;border-bottom:1px solid var(--border);';
      div.innerHTML = `
        <input type="checkbox" id="chk_${item.id}" ${isChecked ? 'checked' : ''} style="width:18px;height:18px;cursor:pointer;" onchange="PROHORI_APP.toggleChecklistItem('${item.id}')">
        <label for="chk_${item.id}" style="cursor:pointer;font-size:0.95rem;color:var(--text);flex:1;${isChecked ? 'text-decoration:line-through;color:var(--text-muted);' : ''}">
          ${isBn ? item.title_bn : item.title_en}
        </label>
      `;
      container.appendChild(div);
    });

    const statCount = document.getElementById('plannerCompletedCount');
    if (statCount) {
      statCount.textContent = `${completedCount} / ${items.length} ${PROHORI_I18N.t('checklist_completed')}`;
    }
  },

  toggleChecklistItem(itemId) {
    PROHORI_DB.toggleChecklistItem(itemId);
    this.renderChecklist();
  },

  printPlan() {
    window.print();
  },

  // === RENDERING INCIDENT REPORTS ===
  renderIncidentReports() {
    const isBn = PROHORI_I18N.currentLang === 'bn';
    const reports = PROHORI_DB.getReports(); // verified reports for public
    const container = document.getElementById('publicIncidentReportsList');
    if (!container) return;

    container.innerHTML = '';
    if (reports.length === 0) {
      container.innerHTML = `<div class="card" style="text-align:center;padding:2rem;color:var(--text-muted);">No public incidents reported for this area.</div>`;
      return;
    }

    reports.forEach(r => {
      const card = document.createElement('div');
      card.className = 'card';
      card.style.marginBottom = '1rem';
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:0.5rem;">
          <div>
            <span class="badge badge-warning" style="margin-right:6px;">${r.category.toUpperCase()}</span>
            <span class="badge badge-verified">${PROHORI_I18N.t('report_status_verified')}</span>
          </div>
          <span style="font-size:12px;color:var(--text-muted);">${r.timestamp}</span>
        </div>
        <h3 style="font-size:1.15rem;font-weight:700;color:var(--primary);margin-bottom:0.4rem;">${isBn ? r.title_bn : r.title_en}</h3>
        <p style="font-size:0.9rem;color:var(--text-muted);line-height:1.5;">${isBn ? r.description_bn : r.description_en}</p>
        <div style="margin-top:0.75rem;padding-top:0.5rem;border-top:1px dashed var(--border);font-size:12px;color:var(--text-light);display:flex;justify-content:space-between;">
          <span><i class="fa-solid fa-location-dot"></i> ${r.location}, ${r.district}</span>
          <span>Verified by: ${r.moderated_by}</span>
        </div>
      `;
      container.appendChild(card);
    });
  },

  handleIncidentSubmit(e) {
    e.preventDefault();
    const title = document.getElementById('reportInput_title').value.trim();
    const category = document.getElementById('reportInput_category').value;
    const division = document.getElementById('reportInput_division').value;
    const district = document.getElementById('reportInput_district').value;
    const location = document.getElementById('reportInput_location').value.trim();
    const description = document.getElementById('reportInput_desc').value.trim();
    const consent = document.getElementById('reportInput_consent').checked;

    if (!title || !location || !description || !consent) {
      this.showToast('Please fill all required fields and check the truthfulness confirmation.', 'error');
      return;
    }

    PROHORI_DB.addReport({
      title,
      category,
      division,
      district,
      location,
      description
    });

    this.showToast('Report submitted successfully! It is now in the moderation pipeline.', 'success');
    e.target.reset();
    this.closeReportModal();
  },

  openReportModal() {
    const modal = document.getElementById('incidentReportModal');
    if (modal) modal.classList.add('open');
  },

  closeReportModal() {
    const modal = document.getElementById('incidentReportModal');
    if (modal) modal.classList.remove('open');
  },

  // === RENDERING MISSING PERSONS ===
  renderMissingPersons() {
    const isBn = PROHORI_I18N.currentLang === 'bn';
    const list = PROHORI_DATA.missingPersons;
    const container = document.getElementById('missingPersonsGrid');
    if (!container) return;

    container.innerHTML = '';
    list.forEach(p => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;margin-bottom:0.75rem;">
          <span class="badge badge-warning">OFFICIAL GD CASE</span>
          <span class="badge badge-verified">VERIFIED NOTICE</span>
        </div>
        <h3 style="font-size:1.2rem;font-weight:700;color:var(--primary);margin-bottom:0.4rem;">${isBn ? p.name_bn : p.name}</h3>
        <p style="font-size:0.875rem;color:var(--text-muted);margin-bottom:0.75rem;">${isBn ? p.notes_bn : p.notes_en}</p>
        <div style="background:var(--surface-alt);padding:0.75rem;border-radius:var(--radius-md);font-size:0.8125rem;display:flex;flex-direction:column;gap:4px;">
          <div><strong>${PROHORI_I18N.t('missing_last_seen')}:</strong> ${isBn ? p.last_seen_location_bn : p.last_seen_location_en} (${p.last_seen_date})</div>
          <div><strong>${PROHORI_I18N.t('missing_case_no')}:</strong> ${p.gd_case_no}</div>
          <div><strong>${PROHORI_I18N.t('missing_contact_authority')}:</strong> ${p.reporting_authority}</div>
        </div>
        <div style="margin-top:1rem;">
          <a href="tel:${p.contact_phone.split(' ')[0]}" class="btn btn-outline btn-sm" style="width:100%;justify-content:center;">
            <i class="fa-solid fa-phone"></i> Contact Investigating Officer
          </a>
        </div>
      `;
      container.appendChild(card);
    });
  },

  // === RENDERING BLOOD DIRECTORY ===
  renderBloodBanks() {
    const isBn = PROHORI_I18N.currentLang === 'bn';
    const list = PROHORI_DATA.bloodBanks;
    const container = document.getElementById('bloodBanksList');
    if (!container) return;

    container.innerHTML = '';
    list.forEach(b => {
      const card = document.createElement('div');
      card.className = 'card';
      card.style.marginBottom = '1rem';
      card.style.display = 'flex';
      card.style.justifyContent = 'space-between';
      card.style.alignItems = 'center';
      card.style.flexWrap = 'wrap';
      card.style.gap = '1rem';

      const name = isBn ? b.name_bn : b.name_en;
      const address = isBn ? b.address_bn : b.address_en;

      card.innerHTML = `
        <div>
          <span class="badge badge-emergency" style="margin-bottom:4px;"><i class="fa-solid fa-droplet"></i> BLOOD BANK</span>
          <h3 style="font-size:1.15rem;font-weight:700;color:var(--primary);">${name}</h3>
          <p style="font-size:0.875rem;color:var(--text-muted);">${address}</p>
          <div style="font-size:0.75rem;color:var(--text-light);margin-top:4px;">Hours: ${b.hours}</div>
        </div>
        <div style="display:flex;gap:0.5rem;">
          <a href="tel:${b.mobile || b.phone}" class="btn btn-emergency btn-sm">
            <i class="fa-solid fa-phone"></i> Call Emergency Desk
          </a>
        </div>
      `;
      container.appendChild(card);
    });
  },

  // === RENDERING DASHBOARD & CONTACTS ===
  renderDashboard() {
    const user = PROHORI_DB.getCurrentUser();
    const emailEl = document.getElementById('dashUserEmail');
    const roleEl = document.getElementById('dashUserRole');
    if (emailEl) emailEl.textContent = user.email || 'Visitor Mode (Unregistered)';
    if (roleEl) roleEl.textContent = user.role;

    // Contacts
    const contacts = PROHORI_DB.getContacts();
    const container = document.getElementById('dashContactsList');
    if (!container) return;

    container.innerHTML = '';
    if (contacts.length === 0) {
      container.innerHTML = `<p style="padding:1rem;color:var(--text-muted);">No trusted contacts added yet.</p>`;
      return;
    }

    contacts.forEach(c => {
      const card = document.createElement('div');
      card.className = 'card';
      card.style.display = 'flex';
      card.style.justifyContent = 'space-between';
      card.style.alignItems = 'center';
      card.style.padding = '12px';
      card.style.marginBottom = '8px';

      card.innerHTML = `
        <div style="display:flex;align-items:center;gap:12px;">
          <div style="width:36px;height:36px;border-radius:50%;background:var(--surface-alt);display:flex;align-items:center;justify-content:center;color:var(--secondary);font-size:16px;">
            <i class="fa-solid fa-user"></i>
          </div>
          <div>
            <div style="font-weight:700;color:var(--primary);font-size:14px;">${c.name}</div>
            <div style="font-size:12px;color:var(--text-muted);">${c.relation} &bull; ${c.phone}</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button class="btn btn-outline btn-sm text-danger" onclick="PROHORI_APP.deleteContact('${c.id}')">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      `;
      container.appendChild(card);
    });
  },

  handleAddContactSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('contactInput_name').value.trim();
    const phone = document.getElementById('contactInput_phone').value.trim();
    const relation = document.getElementById('contactInput_relation').value;

    if (!name || !phone) {
      this.showToast('Please provide both contact name and phone number.', 'error');
      return;
    }

    PROHORI_DB.addContact({ name, phone, relation });
    this.showToast('Trusted emergency contact added.', 'success');
    e.target.reset();
    this.closeAddContactModal();
    this.renderDashboard();
  },

  deleteContact(id) {
    if (confirm('Are you sure you want to remove this emergency contact?')) {
      PROHORI_DB.deleteContact(id);
      this.showToast('Contact removed.', 'info');
      this.renderDashboard();
    }
  },

  openAddContactModal() {
    const modal = document.getElementById('addContactModal');
    if (modal) modal.classList.add('open');
  },

  closeAddContactModal() {
    const modal = document.getElementById('addContactModal');
    if (modal) modal.classList.remove('open');
  },

  exportMyData() {
    const jsonStr = PROHORI_DB.exportUserData();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prohori_user_data_${Date.now()}.json`;
    a.click();
    this.showToast('User telemetry data exported.', 'success');
  },

  deleteMyAccount() {
    if (confirm('This will wipe all your saved trusted contacts, location logs, and locally stored profile. Are you sure?')) {
      PROHORI_DB.deleteUserData();
      this.showToast('Account data deleted completely.', 'info');
      this.renderDashboard();
    }
  },

  // === GLOBAL SEARCH MODAL ===
  setupGlobalSearch() {
    const searchModal = document.getElementById('globalSearchModal');
    const searchTrigger = document.getElementById('globalSearchTrigger');
    const searchClose = document.getElementById('closeSearchModalBtn');
    const searchInput = document.getElementById('globalSearchInput');

    if (searchTrigger && searchModal) {
      searchTrigger.addEventListener('click', () => {
        searchModal.classList.add('open');
        if (searchInput) searchInput.focus();
      });
    }

    if (searchClose && searchModal) {
      searchClose.addEventListener('click', () => searchModal.classList.remove('open'));
    }

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.performGlobalSearch(e.target.value.toLowerCase().trim());
      });
    }
  },

  performGlobalSearch(q) {
    const resultsContainer = document.getElementById('globalSearchResults');
    if (!resultsContainer) return;

    if (!q) {
      resultsContainer.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:1rem;">Type to search helplines, hospitals, fire stations, or safety guides...</p>';
      return;
    }

    const matches = [];

    // Search helplines
    PROHORI_DATA.nationalHelplines.forEach(h => {
      if (h.number.includes(q) || h.name_en.toLowerCase().includes(q) || h.name_bn.includes(q)) {
        matches.push({ type: 'Helpline', title: `${h.name_en} (${h.number})`, link: `tel:${h.number}`, icon: 'fa-phone' });
      }
    });

    // Search facilities
    PROHORI_DATA.facilities.forEach(f => {
      if (f.name_en.toLowerCase().includes(q) || f.name_bn.includes(q) || f.district.toLowerCase().includes(q)) {
        matches.push({ type: f.type.toUpperCase(), title: f.name_en, link: `tel:${f.phone}`, icon: 'fa-location-dot' });
      }
    });

    // Search guides
    PROHORI_DATA.guides.forEach(g => {
      if (g.title_en.toLowerCase().includes(q) || g.title_bn.includes(q) || g.summary_en.toLowerCase().includes(q)) {
        matches.push({ type: 'Safety Guide', title: g.title_en, action: () => { PROHORI_APP.navigate('guides'); PROHORI_APP.openGuideModal(g.id); }, icon: 'fa-book-open' });
      }
    });

    resultsContainer.innerHTML = '';
    if (matches.length === 0) {
      resultsContainer.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:1rem;">No results found.</p>';
      return;
    }

    matches.slice(0, 10).forEach(m => {
      const item = document.createElement('div');
      item.style.padding = '10px';
      item.style.borderBottom = '1px solid var(--border)';
      item.style.cursor = 'pointer';
      item.style.borderRadius = 'var(--radius-sm)';
      item.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <span class="badge badge-info" style="font-size:10px;margin-bottom:2px;">${m.type}</span>
            <div style="font-weight:700;color:var(--primary);font-size:13px;">${m.title}</div>
          </div>
          <i class="fa-solid ${m.icon}" style="color:var(--secondary);"></i>
        </div>
      `;
      item.addEventListener('click', () => {
        document.getElementById('globalSearchModal').classList.remove('open');
        if (m.action) {
          m.action();
        } else if (m.link) {
          window.location.href = m.link;
        }
      });
      resultsContainer.appendChild(item);
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  PROHORI_APP.init();
});

window.PROHORI_APP = PROHORI_APP;
