import { create } from 'zustand';

type LatLng = { lat: number; lng: number };
type LocationSource = 'ip' | 'gps';

interface LocationState {
  location: LatLng | null;
  source: LocationSource | null;
  // True until LocationBootstrap's one-time IP lookup settles (success or
  // failure) - lets pages that query location-dependent data wait for that
  // single resolution instead of firing once with location=null and again
  // the moment it resolves (queryKey changes -> duplicate fetch).
  bootstrapping: boolean;
  requesting: boolean;
  // Debug visibility into why detection failed, since both sources
  // otherwise fail silently (see LocationBootstrap) - shown on /food.
  ipError: string | null;
  gpsError: string | null;
  // True specifically for GeolocationPositionError code 1 (PERMISSION_DENIED) -
  // a browser will never show the native prompt again for this origin once
  // that's the case, no matter how many times the API is called. Lets the UI
  // show "here's how to fix it in your browser settings" instead of a
  // pointless "Try Again" button that can only ever fail the same way.
  gpsDenied: boolean;
  setLocation: (location: LatLng, source: LocationSource) => void;
  setBootstrapped: () => void;
  setIpError: (error: string | null) => void;
  setGpsError: (error: GeolocationPositionError | string | null) => void;
  // Manual re-request for a "Use my location" button - LocationBootstrap
  // already requests GPS automatically once on load (that's the primary
  // accuracy source; IP-based is just the instant placeholder while it's
  // pending). This exists for retrying after a denial/failure, e.g. once the
  // person has fixed permissions in their browser's site settings.
  requestPreciseLocation: () => void;
}

export const useLocationStore = create<LocationState>((set) => ({
  location: null,
  source: null,
  bootstrapping: true,
  requesting: false,
  ipError: null,
  gpsError: null,
  gpsDenied: false,
  setLocation: (location, source) => set({ location, source }),
  setBootstrapped: () => set({ bootstrapping: false }),
  setIpError: (ipError) => set({ ipError }),
  setGpsError: (error) => {
    if (error === null) {
      set({ gpsError: null, gpsDenied: false });
    } else if (typeof error === 'string') {
      set({ gpsError: error, gpsDenied: false });
    } else {
      set({ gpsError: `${error.message} (code ${error.code})`, gpsDenied: error.code === 1 });
    }
  },
  requestPreciseLocation: () => {
    if (!('geolocation' in navigator)) {
      set({ gpsError: 'Geolocation API not available in this browser', gpsDenied: false });
      return;
    }
    set({ requesting: true, gpsError: null, gpsDenied: false });
    navigator.geolocation.getCurrentPosition(
      (position) => {
        set({
          location: { lat: position.coords.latitude, lng: position.coords.longitude },
          source: 'gps',
          requesting: false,
          gpsError: null,
          gpsDenied: false,
        });
      },
      (error) => set({ requesting: false, gpsError: `${error.message} (code ${error.code})`, gpsDenied: error.code === 1 }),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  },
}));
