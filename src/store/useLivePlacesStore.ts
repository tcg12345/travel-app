import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Place } from '../lib/types';

interface LivePlacesState {
  byId: Record<string, Place>;
  cache: (places: Place[]) => void;
}

/**
 * Cache of places fetched from live search (Google Places). Persisted so that
 * saved items, itinerary stops and shared messages referencing a live place
 * still resolve after a reload.
 */
export const useLivePlacesStore = create<LivePlacesState>()(
  persist(
    (set) => ({
      byId: {},
      cache: (places) =>
        set((s) => {
          const byId = { ...s.byId };
          for (const p of places) byId[p.id] = p;
          return { byId };
        }),
    }),
    { name: 'atlas-live-places' },
  ),
);
