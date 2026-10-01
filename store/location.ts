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
  setLocation: (location: LatLng, source: LocationSource) => void;
  setBootstrapped: () => void;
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
  setLocation: (location, source) => set({ location, source }),
  setBootstrapped: () => set({ bootstrapping: false }),
  requestPreciseLocation: () => {
    if (!('geolocation' in navigator)) return;
    set({ requesting: true });
    navigator.geolocation.getCurrentPosition(
      (position) => {
        set({
          location: { lat: position.coords.latitude, lng: position.coords.longitude },
          source: 'gps',
          requesting: false,
        });
      },
      () => set({ requesting: false }),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  },
}));
