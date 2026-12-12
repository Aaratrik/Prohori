'use client';

import dynamic from 'next/dynamic';
import { useMemo, useState } from 'react';
import { useI18n } from '@/components/providers/I18nProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { data, pick } from '@/lib/data';
import type { FacilityType } from '@/lib/types';
import { BD_CENTER, BD_ZOOM, type MapView, type UserPosition } from './mapConfig';

// Leaflet only works in the browser.
const LeafletMap = dynamic(() => import('./LeafletMap'), {
  ssr: false,
  loading: () => <MapLoading />,
});

function MapLoading() {
  const { dict } = useI18n();
  return (
    <div style={{ display: 'grid', placeItems: 'center', height: '100%', color: 'var(--text-muted)' }}>
      <span>
        <i className="fa-solid fa-spinner fa-spin"></i> {dict.map_loading}
      </span>
    </div>
  );
}

const FILTERS: { value: 'all' | FacilityType; key: 'filter_all' | 'filter_hospitals' | 'filter_fire' | 'filter_police' | 'filter_shelters' | 'filter_blood'; icon: string; color?: string }[] = [
  { value: 'all', key: 'filter_all', icon: 'fa-layer-group' },
  { value: 'hospital', key: 'filter_hospitals', icon: 'fa-truck-medical', color: '#EF4444' },
  { value: 'fire', key: 'filter_fire', icon: 'fa-fire-extinguisher', color: '#EA580C' },
  { value: 'police', key: 'filter_police', icon: 'fa-shield-halved', color: '#1E40AF' },
  { value: 'shelter', key: 'filter_shelters', icon: 'fa-house-chimney-crack', color: '#059669' },
  { value: 'blood', key: 'filter_blood', icon: 'fa-droplet', color: '#B91C1C' },
];

/** Map of verified service points with filters, division picker, side list and "locate me". */
export default function MapExplorer({ height = 580, focusId = null }: { height?: number; focusId?: string | null }) {
  const { lang, dict } = useI18n();
  const toast = useToast();

  const focused = focusId ? data.facilities.find((f) => f.id === focusId) : undefined;
  const [filter, setFilter] = useState<'all' | FacilityType>('all');
  const [division, setDivision] = useState(focused?.division ?? 'all');
  const [panelOpen, setPanelOpen] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(focused?.id ?? null);
  const [user, setUser] = useState<UserPosition | null>(null);
  const [view, setView] = useState<MapView>(
    focused ? { center: [focused.lat, focused.lng], zoom: 14, key: 1 } : { center: BD_CENTER, zoom: BD_ZOOM, key: 0 },
  );

  const visible = useMemo(
    () => data.facilities.filter((f) => (filter === 'all' || f.type === filter) && (division === 'all' || f.division === division)),
    [filter, division],
  );

  const goTo = (center: [number, number], zoom: number) => setView((v) => ({ center, zoom, key: v.key + 1 }));

  const changeDivision = (id: string) => {
    setDivision(id);
    setSelectedId(null);
    const div = data.divisions.find((d) => d.id === id);
    if (div) goTo([div.lat, div.lng], 10);
    else goTo(BD_CENTER, BD_ZOOM);
  };

  const reset = () => {
    setFilter('all');
    setDivision('all');
    setSelectedId(null);
    goTo(BD_CENTER, BD_ZOOM);
  };

  const locate = () => {
    if (!('geolocation' in navigator)) {
      toast(dict.sos_location_unsupported, 'error');
      return;
    }
    toast(dict.loading, 'info');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setUser({ lat: latitude, lng: longitude, accuracy });
        goTo([latitude, longitude], 13);
        toast(dict.map_locate_ok, 'success');
      },
      () => toast(dict.map_locate_denied, 'error'),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 },
    );
  };

  return (
    <div className="map-card-wrapper">
      <div className="map-control-bar">
        <div className="map-filter-group" role="group" aria-label={dict.filter}>
          {FILTERS.map((f) => (
            <button
              key={f.value}
              className={`map-filter-btn${filter === f.value ? ' active' : ''}`}
              aria-pressed={filter === f.value}
              onClick={() => setFilter(f.value)}
            >
              <i className={`fa-solid ${f.icon}`} style={f.color && filter !== f.value ? { color: f.color } : undefined}></i> <span>{dict[f.key]}</span>
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <label className="sr-only" htmlFor="mapDivision">
            {dict.map_filter_division}
          </label>
          <select
            id="mapDivision"
            className="form-control"
            style={{ width: 'auto', padding: '0.35rem 0.7rem', fontSize: '0.8125rem' }}
            value={division}
            onChange={(e) => changeDivision(e.target.value)}
          >
            <option value="all">{dict.map_all_divisions}</option>
            {data.divisions.map((d) => (
              <option key={d.id} value={d.id}>
                {pick(d, 'name', lang)}
              </option>
            ))}
          </select>
          <button className="btn btn-outline btn-sm" onClick={() => setPanelOpen((o) => !o)} aria-expanded={panelOpen}>
            <i className="fa-solid fa-table-columns"></i> <span>{panelOpen ? dict.hide_side_panel : dict.show_side_panel}</span>
          </button>
          <button className="btn btn-outline btn-sm" onClick={locate}>
            <i className="fa-solid fa-crosshairs"></i> <span>{dict.locate_me}</span>
          </button>
          <button className="btn btn-outline btn-sm" onClick={reset}>
            <i className="fa-solid fa-rotate-left"></i> <span>{dict.reset_view}</span>
          </button>
        </div>
      </div>

      <div className={`map-layout-container${panelOpen ? '' : ' sidebar-hidden'}`} style={{ height }}>
        <div className="map-sidebar-drawer">
          <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{dict.verified_service_points}</span>
            <span className="badge badge-verified">{visible.length}</span>
          </div>
          <div style={{ overflowY: 'auto', flex: 1 }}>
            {visible.length === 0 ? (
              <p style={{ padding: '1rem', color: 'var(--text-muted)' }}>{dict.no_results_found}</p>
            ) : (
              visible.map((f) => (
                <button
                  key={f.id}
                  className="map-list-item"
                  style={selectedId === f.id ? { background: 'var(--surface-alt)' } : undefined}
                  onClick={() => {
                    setSelectedId(f.id);
                    goTo([f.lat, f.lng], 14);
                  }}
                >
                  <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: 13, marginBottom: 2 }}>{pick(f, 'name', lang)}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>{pick(f, 'address', lang)}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--secondary)' }}>{f.phone}</span>
                    <span className="badge badge-info" style={{ fontSize: 9 }}>{dict[`type_${f.type}`]}</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
        <div className="map-canvas-container">
          {!panelOpen && (
            <button className="floating-panel-toggle" onClick={() => setPanelOpen(true)}>
              <i className="fa-solid fa-chevron-right"></i> <span>{dict.show_side_panel}</span>
            </button>
          )}
          <LeafletMap
            facilities={visible}
            view={view}
            selectedId={selectedId}
            user={user}
            sizeKey={panelOpen}
            lang={lang}
            dict={dict}
          />
        </div>
      </div>
    </div>
  );
}
