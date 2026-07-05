import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SavedState {
  placeIds: string[];
  destIds: string[];
  togglePlace: (id: string) => void;
  toggleDest: (id: string) => void;
  isPlaceSaved: (id: string) => boolean;
  isDestSaved: (id: string) => boolean;
}

const toggle = (list: string[], id: string) =>
  list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

export const useSavedStore = create<SavedState>()(
  persist(
    (set, get) => ({
      placeIds: [],
      destIds: [],
      togglePlace: (id) => set((s) => ({ placeIds: toggle(s.placeIds, id) })),
      toggleDest: (id) => set((s) => ({ destIds: toggle(s.destIds, id) })),
      isPlaceSaved: (id) => get().placeIds.includes(id),
      isDestSaved: (id) => get().destIds.includes(id),
    }),
    { name: 'atlas-saved' },
  ),
);
