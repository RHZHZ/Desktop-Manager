import { useSettingsStore } from '../stores/useSettingsStore';

export function useSettings() {
  const defaultOrganizeDirectory = useSettingsStore((state) => state.defaultOrganizeDirectory);
  const autoOrganizeEnabled = useSettingsStore((state) => state.autoOrganizeEnabled);
  const startupActionMode = useSettingsStore((state) => state.startupActionMode);
  const autoRunInterval = useSettingsStore((state) => state.autoRunInterval);
  const launchAtStartup = useSettingsStore((state) => state.launchAtStartup);

  const notificationsEnabled = useSettingsStore((state) => state.notificationsEnabled);
  const viewMode = useSettingsStore((state) => state.viewMode);
  const updateDefaultOrganizeDirectory = useSettingsStore((state) => state.updateDefaultOrganizeDirectory);
  const setAutoOrganizeEnabled = useSettingsStore((state) => state.setAutoOrganizeEnabled);
  const setStartupActionMode = useSettingsStore((state) => state.setStartupActionMode);
  const setAutoRunInterval = useSettingsStore((state) => state.setAutoRunInterval);
  const setLaunchAtStartup = useSettingsStore((state) => state.setLaunchAtStartup);

  const setNotificationsEnabled = useSettingsStore((state) => state.setNotificationsEnabled);
  const setViewMode = useSettingsStore((state) => state.setViewMode);


  return {
    defaultOrganizeDirectory,
    autoOrganizeEnabled,
    startupActionMode,
    autoRunInterval,
    launchAtStartup,

    notificationsEnabled,
    viewMode,
    updateDefaultOrganizeDirectory,
    setAutoOrganizeEnabled,
    setStartupActionMode,
    setAutoRunInterval,
    setLaunchAtStartup,

    setNotificationsEnabled,
    setViewMode,

  };
}
