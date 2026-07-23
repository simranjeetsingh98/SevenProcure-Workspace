'use client';

import { create } from 'zustand';

interface SettingsState {
  section: string;
  setSection: (key: string) => void;
}

// Everything that used to live here (lists, strategies, notification/email
// rules, audit log) is now server-backed — see src/hooks/useSettingsLists.ts,
// useStrategies.ts, useNotificationRules.ts, useEmailRules.ts, useAuditLog.ts.
// This store is just "which settings section is open", pure client UI state.
export const useSettingsStore = create<SettingsState>()((set) => ({
  section: 'categories',
  setSection: (key) => set({ section: key }),
}));
