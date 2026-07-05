import { create } from 'zustand';
import { fetchFeatures, type Features } from '../lib/api';

interface FeaturesState extends Features {
  loaded: boolean;
  load: () => Promise<void>;
}

/** Which live integrations the server has keys for. Defaults to all-off. */
export const useFeaturesStore = create<FeaturesState>((set, get) => ({
  agent: false,
  places: false,
  loaded: false,
  load: async () => {
    if (get().loaded) return;
    const features = await fetchFeatures();
    set({ ...features, loaded: true });
  },
}));
