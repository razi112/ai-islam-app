import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppSettings, ThemeMode, ThemeId } from '../types';
import { PREMIUM_THEMES, DEFAULT_THEME_ID } from '../constants/theme';

const SETTINGS_KEY = 'app_settings';

// The only light theme — used when Dark Mode is toggled off
const LIGHT_THEME_ID: ThemeId = 'desert_noor';
// Default dark theme — used when Dark Mode is toggled back on
const DARK_THEME_ID: ThemeId = DEFAULT_THEME_ID;

const defaultSettings: AppSettings = {
  theme: 'dark',
  themeId: DEFAULT_THEME_ID,
  language: 'en',
  notifications_enabled: true,
  azan_notifications: true,
  auto_azan: false,
  font_size: 'medium',
  arabic_font_size: 'medium',
  show_transliteration: true,
  calculation_method: 'MWL',
};

function resolveIsDark(settings: AppSettings): boolean {
  const premiumTheme = PREMIUM_THEMES[settings.themeId ?? DEFAULT_THEME_ID];
  return premiumTheme?.isDark ?? true;
}

interface SettingsState {
  settings: AppSettings;
  isDark: boolean;
  /** Last dark theme the user had — restored when toggling dark mode back on */
  lastDarkThemeId: ThemeId;
  loadSettings: () => Promise<void>;
  updateSettings: (partial: Partial<AppSettings>) => Promise<void>;
  /** Toggle between dark mode (last dark theme) and light mode (Desert Noor) */
  toggleTheme: () => Promise<void>;
  /** Explicitly pick a premium theme by id */
  setTheme: (id: ThemeId) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: defaultSettings,
  isDark: true,
  lastDarkThemeId: DARK_THEME_ID,

  loadSettings: async () => {
    try {
      const raw = await AsyncStorage.getItem(SETTINGS_KEY);
      const settings: AppSettings = raw
        ? { ...defaultSettings, ...JSON.parse(raw) }
        : defaultSettings;
      const isDark = resolveIsDark(settings);
      // Restore lastDarkThemeId from storage if present
      const lastDark = (settings as any).__lastDarkThemeId ?? DARK_THEME_ID;
      set({ settings, isDark, lastDarkThemeId: lastDark });
    } catch {
      set({ settings: defaultSettings, isDark: true, lastDarkThemeId: DARK_THEME_ID });
    }
  },

  updateSettings: async (partial) => {
    const settings = { ...get().settings, ...partial };
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    const isDark = resolveIsDark(settings);
    set({ settings, isDark });
  },

  toggleTheme: async () => {
    const { isDark, lastDarkThemeId } = get();

    if (isDark) {
      // Switch to light mode → Desert Noor
      await get().updateSettings({
        themeId: LIGHT_THEME_ID,
        theme: 'light',
      });
    } else {
      // Switch back to dark mode → restore last dark theme
      await get().updateSettings({
        themeId: lastDarkThemeId,
        theme: 'dark',
      });
    }
  },

  setTheme: async (id: ThemeId) => {
    const premiumTheme = PREMIUM_THEMES[id];
    const isDarkTheme = premiumTheme?.isDark ?? true;

    // Remember the last dark theme so toggle can restore it
    if (isDarkTheme) {
      set({ lastDarkThemeId: id });
      // Persist it alongside settings
      const settings = { ...get().settings, themeId: id, theme: 'dark' as ThemeMode, __lastDarkThemeId: id };
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      set({ settings: { ...get().settings, themeId: id, theme: 'dark' }, isDark: true });
    } else {
      await get().updateSettings({
        themeId: id,
        theme: 'light',
      });
    }
  },
}));
