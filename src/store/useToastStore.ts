import { create } from 'zustand';
import { uid } from '../lib/utils';

export interface Toast {
  id: string;
  title: string;
  detail?: string;
  kind: 'success' | 'info' | 'error';
}

interface ToastState {
  toasts: Toast[];
  push: (t: Omit<Toast, 'id'>) => void;
  dismiss: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: (t) => {
    const toast: Toast = { ...t, id: uid('toast') };
    set((s) => ({ toasts: [...s.toasts, toast] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((x) => x.id !== toast.id) }));
    }, 4200);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
}));

export const toast = (title: string, detail?: string, kind: Toast['kind'] = 'success') =>
  useToastStore.getState().push({ title, detail, kind });
