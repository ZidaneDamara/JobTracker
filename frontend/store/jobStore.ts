import { create } from 'zustand';
import { JobFilters } from '../types';

interface JobStoreState {
  filters: JobFilters;
  setFilter: (key: keyof JobFilters, value: string) => void;
  resetFilters: () => void;
}

export const useJobStore = create<JobStoreState>((set) => ({
  filters: {},
  setFilter: (key, value) => set((state) => ({
    filters: {
      ...state.filters,
      [key]: value || undefined,
    },
  })),
  resetFilters: () => set({ filters: {} }),
}));
