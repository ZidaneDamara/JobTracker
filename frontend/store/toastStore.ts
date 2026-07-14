import { create } from 'zustand';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

interface ToastState {
  toasts: ToastMessage[];
  toast: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
  removeToast: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  toast: (type, title, description) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: ToastMessage = { id, type, title, description };
    
    set((state) => ({ toasts: [...state.toasts, newToast] }));
    
    // Auto dismiss
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 4000);
  },
  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

// Helper hooks
export const useToast = () => {
  const toast = useToastStore((state) => state.toast);
  return {
    toast: (title: string, options?: { type?: 'success' | 'error' | 'info'; description?: string }) => {
      toast(options?.type || 'info', title, options?.description);
    },
    success: (title: string, description?: string) => toast('success', title, description),
    error: (title: string, description?: string) => toast('error', title, description),
    info: (title: string, description?: string) => toast('info', title, description),
  };
};
