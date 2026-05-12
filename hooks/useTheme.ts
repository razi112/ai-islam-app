import { useSettingsStore } from '../store/settingsStore';
import {
  premiumToLegacy,
  ThemePalette,
  PremiumTheme,
  PREMIUM_THEMES,
  DEFAULT_THEME_ID,
  Colors,
  Typography,
  Spacing,
  BorderRadius,
} from '../constants/theme';

/**
 * Returns the current premium theme + legacy palette + common design tokens.
 * isDark is driven by the store (which respects both the theme picker AND the
 * Dark Mode toggle), not hardcoded from the theme definition.
 */
export function useTheme() {
  // isDark is the single source of truth — set by settingsStore
  const isDark = useSettingsStore((s) => s.isDark);
  const themeId = useSettingsStore((s) => s.settings.themeId ?? DEFAULT_THEME_ID);
  const premiumTheme: PremiumTheme = PREMIUM_THEMES[themeId] ?? PREMIUM_THEMES[DEFAULT_THEME_ID];
  const theme: ThemePalette = premiumToLegacy(premiumTheme);

  return {
    theme,         // legacy ThemePalette (backward compat with all existing screens)
    premiumTheme,  // full PremiumTheme with all tokens
    Colors,
    Typography,
    Spacing,
    BorderRadius,
    isDark,        // from store — correctly reflects toggle state
  };
}
