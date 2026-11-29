import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastState {
  toasts: ToastItem[];
  showToast: (message: string, type?: ToastType, durationMs?: number) => string;
  dismissToast: (id: string) => void;
}

const timeoutHandles = new Map<string, ReturnType<typeof setTimeout>>();

function createToastId(): string {
  return `toast_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],

  showToast: (message, type = 'success', durationMs = 3500) => {
    const id = createToastId();
    const nextItem: ToastItem = { id, message, type };

    set((state) => {
      const combined = [...state.toasts, nextItem];
      if (combined.length > 5) {
        const evicted = combined.slice(0, combined.length - 5);
        for (const item of evicted) {
          const handle = timeoutHandles.get(item.id);
          if (handle) {
            clearTimeout(handle);
            timeoutHandles.delete(item.id);
          }
        }
        return { toasts: combined.slice(-5) };
      }
      return { toasts: combined };
    });

    if (durationMs > 0) {
      const handle = setTimeout(() => {
        timeoutHandles.delete(id);
        get().dismissToast(id);
      }, durationMs);
      timeoutHandles.set(id, handle);
    }

    return id;
  },

  dismissToast: (id) => {
    const handle = timeoutHandles.get(id);
    if (handle) {
      clearTimeout(handle);
      timeoutHandles.delete(id);
    }
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },
}));
