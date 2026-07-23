'use client';

import { create } from 'zustand';

interface SessionState {
  navCollapsed: boolean;
  toggleNav: () => void;
}

// Real auth (who's logged in, their role) now lives server-side behind an httpOnly
// cookie session — see src/hooks/useAuth.ts. This store only holds UI-only state
// that has nothing to do with the server.
export const useSessionStore = create<SessionState>()((set) => ({
  navCollapsed: false,
  toggleNav: () => set((s) => ({ navCollapsed: !s.navCollapsed })),
}));
