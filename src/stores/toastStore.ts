import { create } from 'zustand';
import { Toast, ToastType } from '@/components/ui/Toaster';

interface ToastStore {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],

  addToast: (toast) => {
    const id = Math.random().toString(36).substring(2, 9);
    set((state) => ({
      toasts: [...state.toasts, { ...toast, id }],
    }));
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }));
  },

  clearToasts: () => {
    set({ toasts: [] });
  },
}));

// Helper function to show toasts easily
export function toast(type: ToastType, title: string, message?: string, duration?: number) {
  useToastStore.getState().addToast({ type, title, message, duration });
}

export const showToast = {
  success: (title: string, message?: string) => toast('success', title, message),
  error: (title: string, message?: string) => toast('error', title, message),
  warning: (title: string, message?: string) => toast('warning', title, message),
  info: (title: string, message?: string) => toast('info', title, message),
};
