/** Map settings shared by the server-safe wrapper and the browser-only Leaflet map. */
export const BD_CENTER: [number, number] = [23.685, 90.3563];
export const BD_ZOOM = 7;

export interface MapView {
  center: [number, number];
  zoom: number;
  /** Changes on every request, so the same view can be applied twice. */
  key: number;
}

export interface UserPosition {
  lat: number;
  lng: number;
  accuracy: number;
}
