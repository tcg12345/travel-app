import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserProfile } from '../lib/types';

interface AppState {
  onboarded: boolean;
  user: UserProfile | null;
  theme: 'light' | 'dark';
  completeOnboarding: (user: UserProfile) => void;
  updateUser: (patch: Partial<UserProfile>) => void;
  setTheme: (t: 'light' | 'dark') => void;
  resetApp: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      onboarded: false,
      user: null,
      theme: 'light',
      completeOnboarding: (user) => set({ onboarded: true, user }),
      updateUser: (patch) =>
        set((s) => ({ user: s.user ? { ...s.user, ...patch } : s.user })),
      setTheme: (theme) => set({ theme }),
      resetApp: () => {
        // Clear every persisted atlas store, then reload for a clean boot.
        Object.keys(localStorage)
          .filter((k) => k.startsWith('atlas-'))
          .forEach((k) => localStorage.removeItem(k));
        window.location.href = '/';
      },
    }),
    { name: 'atlas-app' },
  ),
);
