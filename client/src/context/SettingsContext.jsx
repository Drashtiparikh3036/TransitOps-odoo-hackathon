import { createContext, useState, useCallback } from 'react';

export const SettingsContext = createContext(null);

const DEFAULT_SETTINGS = {
  currency: 'USD', distanceUnit: 'km', dateFormat: 'MMM DD, YYYY', timezone: 'UTC', language: 'en',
  itemsPerPage: 10, sidebarCollapsed: false, companyName: 'FleetOps Corp', companyLogo: null,
  emailNotifications: true, smsNotifications: false, pushNotifications: true,
};

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => {
    try { const s = localStorage.getItem('fleetops_app_settings'); return s ? {...DEFAULT_SETTINGS, ...JSON.parse(s)} : DEFAULT_SETTINGS; } catch { return DEFAULT_SETTINGS; }
  });

  const updateSetting = useCallback((key, value) => {
    setSettings(prev => { const u = {...prev, [key]: value}; try { localStorage.setItem('fleetops_app_settings', JSON.stringify(u)); } catch {} return u; });
  }, []);

  const updateSettings = useCallback((updates) => {
    setSettings(prev => { const u = {...prev, ...updates}; try { localStorage.setItem('fleetops_app_settings', JSON.stringify(u)); } catch {} return u; });
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    try { localStorage.removeItem('fleetops_app_settings'); } catch {}
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, updateSetting, updateSettings, resetSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}
