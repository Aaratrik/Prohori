'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useRef } from 'react';
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import type { Dictionary } from '@/app/[lang]/dictionaries';
import { pick } from '@/lib/data';
import type { Facility, FacilityType, Locale } from '@/lib/types';
import { BD_CENTER, BD_ZOOM, type MapView, type UserPosition } from './mapConfig';

const MARKER_STYLE: Record<FacilityType | 'user', { color: string; icon: string }> = {
  hospital: { color: '#EF4444', icon: 'fa-truck-medical' },
  police: { color: '#1E40AF', icon: 'fa-shield-halved' },
  fire: { color: '#EA580C', icon: 'fa-fire-extinguisher' },
  shelter: { color: '#059669', icon: 'fa-house-chimney-crack' },
  blood: { color: '#B91C1C', icon: 'fa-droplet' },
  user: { color: '#0D9488', icon: 'fa-location-crosshairs' },
};

const iconCache = new Map<string, L.DivIcon>();
function markerIcon(type: FacilityType | 'user') {
  const cached = iconCache.get(type);
  if (cached) return cached;
  const { color, icon } = MARKER_STYLE[type];
  const divIcon = L.divIcon({
    className: 'prohori-custom-marker',
    html: `<div style="background:${color};width:32px;height:32px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,.3)"><i class="fa-solid ${icon}" style="transform:rotate(45deg);color:#fff;font-size:13px"></i></div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
  iconCache.set(type, divIcon);
  return divIcon;
}

/** Moves the map when the requested view changes. */
function ViewController({ view }: { view: MapView }) {
  const map = useMap();
  useEffect(() => {
    map.setView(view.center, view.zoom);
  }, [map, view]);
  return null;
}

/** Leaflet needs a size refresh when its box changes (side panel shown or hidden). */
function SizeWatcher({ trigger }: { trigger: unknown }) {
  const map = useMap();
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 320);
    return () => clearTimeout(t);
  }, [map, trigger]);
  return null;
}

export default function LeafletMap({
  facilities,
  view,
  selectedId,
  user,
  sizeKey,
  lang,
  dict,
}: {
  facilities: Facility[];
  view: MapView;
  selectedId: string | null;
  user: UserPosition | null;
  sizeKey: unknown;
  lang: Locale;
  dict: Dictionary;
}) {
  const markerRefs = useRef(new Map<string, L.Marker>());

  // Open the popup of the place picked in the side list.
  useEffect(() => {
    if (!selectedId) return;
    const t = setTimeout(() => markerRefs.current.get(selectedId)?.openPopup(), 350);
    return () => clearTimeout(t);
  }, [selectedId, view]);

  return (
    <MapContainer center={BD_CENTER} zoom={BD_ZOOM} minZoom={6} maxZoom={18} scrollWheelZoom={false} style={{ width: '100%', height: '100%' }}>
      <TileLayer
        // OpenStreetMap's own tiles: free, no key. (The legacy CARTO tiles now need an API key.)
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <ViewController view={view} />
      <SizeWatcher trigger={sizeKey} />

      {facilities.map((f) => (
        <Marker
          key={f.id}
          position={[f.lat, f.lng]}
          icon={markerIcon(f.type)}
          ref={(m) => {
            if (m) markerRefs.current.set(f.id, m);
            else markerRefs.current.delete(f.id);
          }}
        >
          <Popup>
            <div style={{ fontSize: 13, maxWidth: 250, lineHeight: 1.4 }}>
              {f.verified && (
                <span className="badge badge-verified" style={{ marginBottom: 6 }}>
                  {dict.verified_badge}
                </span>
              )}
              <h4 style={{ margin: '0 0 6px', color: '#102C3A', fontSize: 14, fontWeight: 700 }}>{pick(f, 'name', lang)}</h4>
              <p style={{ margin: '0 0 8px', color: '#566E7F', fontSize: 12 }}>
                <i className="fa-solid fa-location-dot" style={{ color: '#164E63', marginRight: 4 }}></i>
                {pick(f, 'address', lang)}
              </p>
              <div style={{ display: 'flex', gap: 6, flexDirection: 'column' }}>
                <a href={`tel:${f.phone}`} className="btn btn-primary btn-sm" style={{ color: '#fff', justifyContent: 'center' }}>
                  <i className="fa-solid fa-phone"></i> {f.phone}
                </a>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${f.lat},${f.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm"
                  style={{ justifyContent: 'center' }}
                >
                  <i className="fa-solid fa-diamond-turn-right"></i> {dict.directions}
                </a>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}

      {user && (
        <>
          <Circle center={[user.lat, user.lng]} radius={user.accuracy} pathOptions={{ color: '#0D9488', fillColor: '#65D6C0', fillOpacity: 0.15 }} />
          <Marker position={[user.lat, user.lng]} icon={markerIcon('user')}>
            <Popup>
              <strong>{dict.map_you_are_here}</strong>
              <div style={{ fontSize: 11, color: '#566E7F' }}>
                {dict.map_accuracy}: ±{Math.round(user.accuracy)} m
              </div>
            </Popup>
          </Marker>
        </>
      )}
    </MapContainer>
  );
}
