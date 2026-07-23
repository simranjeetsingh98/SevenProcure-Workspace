'use client';

import { create } from 'zustand';
import type { ProjectFilters } from '@/types';

const EMPTY_FILTERS: ProjectFilters = { status: 'all', client: 'all', category: 'all', auctionType: 'all', search: '' };

interface UiState {
  filters: ProjectFilters;
  setFilter: (key: keyof ProjectFilters, value: string) => void;
  setClientFilter: (clientId: string) => void;
  resetFilters: () => void;

  selectedProjectIds: string[];
  toggleProjectSelect: (id: string) => void;
  clearProjectSelection: () => void;
}

// Pure client-side state that has no server-side source of truth: draft filter
// selections on the Projects list, and which project rows are checked for bulk
// actions. Everything else (projects, clients, ...) now lives in React Query.
export const useUiStore = create<UiState>()((set) => ({
  filters: EMPTY_FILTERS,
  setFilter: (key, value) => set((s) => ({ filters: { ...s.filters, [key]: value } })),
  setClientFilter: (clientId) => set({ filters: { ...EMPTY_FILTERS, client: clientId } }),
  resetFilters: () => set({ filters: EMPTY_FILTERS }),

  selectedProjectIds: [],
  toggleProjectSelect: (id) =>
    set((s) => ({
      selectedProjectIds: s.selectedProjectIds.includes(id) ? s.selectedProjectIds.filter((x) => x !== id) : [...s.selectedProjectIds, id],
    })),
  clearProjectSelection: () => set({ selectedProjectIds: [] }),
}));
