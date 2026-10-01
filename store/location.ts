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
  // Precise GPS - only ever called from a direct user action (a "Use my
  // current location" button), never automatically. The IP-based location
  // from LocationBootstrap is the non-blocking default every page can use
  // immediately; this is strictly an opt-in upgrade on top of it.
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
