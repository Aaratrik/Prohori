/**
 * PROHORI (প্রহরী) — Interactive Bangladesh Map Engine
 * Powered by Leaflet JS, custom high-contrast SVG markers,
 * division/district spatial navigation, and bilingual accessibility popups.
 */

const PROHORI_MAP = {
  map: null,
  markersLayer: null,
  userLocationMarker: null,
  activeFilter: 'all',
  activeDivision: 'all',

  // Center coordinate of Bangladesh
  BD_CENTER: [23.6850, 90.3563],
  DEFAULT_ZOOM: 7,

  // Custom SVG Marker Generator
  createMarkerIcon(type) {
    const configs = {
      hospital: { color: '#EF4444', icon: 'fa-truck-medical', label: 'H' },
      police: { color: '#1E40AF', icon: 'fa-shield-halved', label: 'P' },
      fire: { color: '#EA580C', icon: 'fa-fire-extinguisher', label: 'F' },
      shelter: { color: '#059669', icon: 'fa-house-chimney-crack', label: 'S' },
      blood: { color: '#B91C1C', icon: 'fa-droplet', label: 'B' },
      user: { color: '#0D9488', icon: 'fa-location-crosshairs', label: 'U' }
    };

    const cfg = configs[type] || configs.hospital;

    const html = `
      <div style="
        background: ${cfg.color};
        width: 32px;
        height: 32px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2px solid #FFFFFF;
        box-shadow: 0 3px 8px rgba(0,0,0,0.3);
      ">
        <i class="fa-solid ${cfg.icon}" style="
          transform: rotate(45deg);
          color: #FFFFFF;
          font-size: 13px;
        "></i>
      </div>
    `;

    return L.divIcon({
      className: 'prohori-custom-marker',
      html: html,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32]
    });
  },

  init(containerId = 'prohoriMap') {
    const el = document.getElementById(containerId);
    if (!el || typeof L === 'undefined') {
      console.warn('Map container or Leaflet not ready');
      return;
    }

    // Clean up if already initialized
    if (this.map) {
      this.map.remove();
    }

    // Initialize Leaflet Map
    this.map = L.map(containerId, {
      center: this.BD_CENTER,
      zoom: this.DEFAULT_ZOOM,
      zoomControl: true,
      minZoom: 6,
      maxZoom: 18
    });

    // High performance CartoDB Positron / OSM tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(this.map);

    this.markersLayer = L.layerGroup().addTo(this.map);

    // Initial render of facilities
    this.renderMarkers();

    // Setup sidebar toggle handlers
    this.setupSidebarToggle();

    // Attach map listeners
    window.addEventListener('prohori:languageChanged', () => {
      this.renderMarkers();
      this.updateSidebarToggleText();
    });
  },

  setupSidebarToggle() {
    const hideBtn = document.getElementById('hideMapSidebarBtn');
    const toggleBtn = document.getElementById('toggleMapSidebarBtn');
    const floatingBtn = document.getElementById('floatingShowSidebarBtn');

    if (hideBtn) {
      hideBtn.onclick = () => this.hideSidePanel();
    }
    if (toggleBtn) {
      toggleBtn.onclick = () => this.toggleSidePanel();
    }
    if (floatingBtn) {
      floatingBtn.onclick = () => this.showSidePanel();
    }
  },

  hideSidePanel() {
    const layout = document.getElementById('mapLayoutContainer');
    const floatingBtn = document.getElementById('floatingShowSidebarBtn');
    if (layout) {
      layout.classList.add('sidebar-hidden');
    }
    if (floatingBtn) {
      floatingBtn.style.display = 'inline-flex';
    }
    this.updateSidebarToggleText();
    setTimeout(() => {
      if (this.map) this.map.invalidateSize();
    }, 300);
  },

  showSidePanel() {
    const layout = document.getElementById('mapLayoutContainer');
    const floatingBtn = document.getElementById('floatingShowSidebarBtn');
    if (layout) {
      layout.classList.remove('sidebar-hidden');
    }
    if (floatingBtn) {
      floatingBtn.style.display = 'none';
    }
    this.updateSidebarToggleText();
    setTimeout(() => {
      if (this.map) this.map.invalidateSize();
    }, 300);
  },

  toggleSidePanel() {
    const layout = document.getElementById('mapLayoutContainer');
    if (layout && layout.classList.contains('sidebar-hidden')) {
      this.showSidePanel();
    } else {
      this.hideSidePanel();
    }
  },

  updateSidebarToggleText() {
    const textSpan = document.getElementById('toggleMapSidebarText');
    const layout = document.getElementById('mapLayoutContainer');
    const isBn = PROHORI_I18N && PROHORI_I18N.currentLang === 'bn';
    if (textSpan && layout) {
      const isHidden = layout.classList.contains('sidebar-hidden');
      if (isHidden) {
        textSpan.textContent = isBn ? 'সাইড প্যানেল দেখান' : 'Show Panel';
      } else {
        textSpan.textContent = isBn ? 'সাইড প্যানেল লুকান' : 'Hide Panel';
      }
    }
  },

  renderMarkers() {
    if (!this.markersLayer) return;
    this.markersLayer.clearLayers();

    const isBn = PROHORI_I18N.currentLang === 'bn';
    const facilities = PROHORI_DATA.facilities;

    const filtered = facilities.filter(fac => {
      const matchType = this.activeFilter === 'all' || fac.type === this.activeFilter;
      const matchDiv = this.activeDivision === 'all' || fac.division === this.activeDivision;
      return matchType && matchDiv;
    });

    // Populate sidebar facility directory items
    const listContainer = document.getElementById('mapFacilitiesList');
    if (listContainer) {
      listContainer.innerHTML = '';
      if (filtered.length === 0) {
        listContainer.innerHTML = `<p style="padding:1rem;color:var(--text-muted);">${PROHORI_I18N.t('no_results_found')}</p>`;
      }
    }

    filtered.forEach(fac => {
      const icon = this.createMarkerIcon(fac.type);
      const marker = L.marker([fac.lat, fac.lng], { icon: icon });

      const name = isBn ? fac.name_bn : fac.name_en;
      const address = isBn ? fac.address_bn : fac.address_en;
      const verifiedTag = fac.verified ? `<span class="badge badge-verified" style="margin-bottom:6px;">${PROHORI_I18N.t('verified_badge')}</span>` : '';

      const popupContent = `
        <div style="font-family: inherit; font-size: 13px; max-width: 250px; line-height: 1.4;">
          ${verifiedTag}
          <h4 style="margin: 0 0 6px; color: #102C3A; font-size: 14px; font-weight: 700;">${name}</h4>
          <p style="margin: 0 0 8px; color: #566E7F; font-size: 12px;"><i class="fa-solid fa-location-dot" style="color:#164E63; margin-right:4px;"></i>${address}</p>
          <div style="display:flex; gap:6px; flex-direction:column; margin-top:8px;">
            <a href="tel:${fac.phone}" style="background:#102C3A; color:#FFF; padding:5px 8px; border-radius:4px; text-decoration:none; display:flex; align-items:center; justify-content:center; gap:6px; font-weight:bold; font-size:12px;">
              <i class="fa-solid fa-phone"></i> ${fac.phone}
            </a>
            <a href="https://www.google.com/maps/dir/?api=1&destination=${fac.lat},${fac.lng}" target="_blank" rel="noopener noreferrer" style="background:#EDF3F7; color:#164E63; border:1px solid #D9E4EC; padding:5px 8px; border-radius:4px; text-decoration:none; display:flex; align-items:center; justify-content:center; gap:6px; font-weight:600; font-size:12px;">
              <i class="fa-solid fa-diamond-turn-right"></i> Directions
            </a>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);
      this.markersLayer.addLayer(marker);

      // Add to sidebar list
      if (listContainer) {
        const item = document.createElement('div');
        item.style.padding = '10px';
        item.style.borderBottom = '1px solid var(--border)';
        item.style.cursor = 'pointer';
        item.style.borderRadius = 'var(--radius-sm)';
        item.style.transition = 'background 0.2s';
        item.innerHTML = `
          <div style="font-weight:700; color:var(--primary); font-size:13px; margin-bottom:2px;">${name}</div>
          <div style="font-size:11px; color:var(--text-muted); margin-bottom:6px;">${address}</div>
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:11px; font-weight:600; color:var(--secondary);">${fac.phone}</span>
            <span class="badge badge-info" style="font-size:9px;">${fac.type.toUpperCase()}</span>
          </div>
        `;
        item.addEventListener('mouseenter', () => item.style.background = 'var(--surface-alt)');
        item.addEventListener('mouseleave', () => item.style.background = 'transparent');
        item.addEventListener('click', () => {
          this.map.setView([fac.lat, fac.lng], 14);
          marker.openPopup();
        });
        listContainer.appendChild(item);
      }
    });
  },

  setFilter(filterType) {
    this.activeFilter = filterType;
    document.querySelectorAll('.map-filter-btn').forEach(b => {
      if (b.getAttribute('data-filter') === filterType) {
        b.classList.add('active');
      } else {
        b.classList.remove('active');
      }
    });
    this.renderMarkers();
  },

  setDivision(divisionId) {
    this.activeDivision = divisionId;
    if (divisionId === 'all') {
      this.resetView();
    } else {
      const div = PROHORI_DATA.divisions.find(d => d.id === divisionId);
      if (div && this.map) {
        this.map.setView([div.lat, div.lng], 10);
      }
    }
    this.renderMarkers();
  },

  resetView() {
    if (this.map) {
      this.map.setView(this.BD_CENTER, this.DEFAULT_ZOOM);
    }
  },

  locateUser() {
    if (!navigator.geolocation) {
      PROHORI_APP.showToast('Geolocation is not supported by your browser.', 'error');
      return;
    }

    PROHORI_APP.showToast(PROHORI_I18N.t('loading'), 'info');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        if (this.userLocationMarker && this.map) {
          this.map.removeLayer(this.userLocationMarker);
        }

        const icon = this.createMarkerIcon('user');
        this.userLocationMarker = L.marker([latitude, longitude], { icon: icon }).addTo(this.map);

        const circle = L.circle([latitude, longitude], {
          radius: accuracy,
          color: '#0D9488',
          fillColor: '#65D6C0',
          fillOpacity: 0.15
        }).addTo(this.map);

        this.userLocationMarker.bindPopup(`
          <div style="font-size:13px; font-weight:700; color:#102C3A;">
            <i class="fa-solid fa-location-crosshairs" style="color:#0D9488; margin-right:5px;"></i>
            ${PROHORI_I18N.t('locate_me')}
            <p style="font-size:11px; color:#566E7F; font-weight:normal; margin-top:4px;">Accuracy: &plusmn;${Math.round(accuracy)}m</p>
          </div>
        `).openPopup();

        this.map.setView([latitude, longitude], 13);
        PROHORI_APP.showToast('Location identified with permission.', 'success');
      },
      (err) => {
        let msg = 'Location permission was denied or unavailable.';
        if (err.code === 1) msg = 'Location access permission was declined.';
        PROHORI_APP.showToast(msg, 'error');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  }
};

window.PROHORI_MAP = PROHORI_MAP;
