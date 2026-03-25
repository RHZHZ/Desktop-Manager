import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AutoRunInterval, SettingsState, StartupActionMode, ViewMode } from '../types/models';

type SettingsStore = SettingsState & {
  updateDefaultOrganizeDirectory: (value: string) => void;
  setAutoOrganizeEnabled: (value: boolean) => void;
  setStartupActionMode: (value: StartupActionMode) => void;
  setAutoRunInterval: (value: AutoRunInterval) => void;
  setLaunchAtStartup: (value: boolean) => void;
  setNotificationsEnabled: (value: boolean) => void;
  setViewMode: (value: ViewMode) => void;
};

const initialState: SettingsState = {
  defaultOrganizeDirectory: '已整理桌面',
  autoOrganizeEnabled: false,

  startupActionMode: 'scan-and-organize',
  autoRunInterval: 'off',
  launchAtStartup: false,
  notificationsEnabled: true,
  viewMode: 'list',
};



export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...initialState,
      updateDefaultOrganizeDirectory: (value) => {
        set({ defaultOrganizeDirectory: value });
      },
      setAutoOrganizeEnabled: (value) => {
        set({ autoOrganizeEnabled: value });
      },
      setStartupActionMode: (value) => {
        set({ startupActionMode: value });
      },
      setAutoRunInterval: (value: AutoRunInterval) => {
        set({ autoRunInterval: value });
      },

      setLaunchAtStartup: (value) => {
        set({ launchAtStartup: value });
      },


      setNotificationsEnabled: (value) => {
        set({ notificationsEnabled: value });
      },
      setViewMode: (value) => {
        set({ viewMode: value });
      },
    }),
    {
      name: 'desktop-manager-settings-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        defaultOrganizeDirectory: state.defaultOrganizeDirectory,
        autoOrganizeEnabled: state.autoOrganizeEnabled,
        startupActionMode: state.startupActionMode,
        autoRunInterval: state.autoRunInterval,
        launchAtStartup: state.launchAtStartup,

        notificationsEnabled: state.notificationsEnabled,
        viewMode: state.viewMode,
      }),

    },
  ),
);
