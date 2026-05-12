// ═══════════════════════════════════════════════════════════════════════════
// Falak – Premium Design System v2
// 5 Themes · Glassmorphism · Motion · Haptics
// ═══════════════════════════════════════════════════════════════════════════

// ─── Base palette ────────────────────────────────────────────────────────────
export const Colors = {
  emerald: {
    50: '#ecfdf5', 100: '#d1fae5', 200: '#a7f3d0', 300: '#6ee7b7',
    400: '#34d399', 500: '#10b981', 600: '#059669', 700: '#047857',
    800: '#065f46', 900: '#064e3b',
  },
  gold: {
    50: '#fffbeb', 100: '#fef3c7', 200: '#fde68a', 300: '#fcd34d',
    400: '#fbbf24', 500: '#f59e0b', 600: '#d97706', 700: '#b45309',
    800: '#92400e', 900: '#78350f',
  },
  dark: {
    bg: '#060d1a', surface: '#0a1628', card: '#0f1f3d',
    elevated: '#162847', border: '#1e3a5f', borderLight: '#243d63',
  },
  light: {
    bg: '#f8fafc', surface: '#ffffff', card: '#f1f5f9',
    elevated: '#e2e8f0', border: '#cbd5e1', borderLight: '#e2e8f0',
  },
  text: {
    primary: '#f1f5f9', secondary: '#94a3b8', muted: '#64748b',
    inverse: '#0f172a', gold: '#fbbf24', emerald: '#34d399',
  },
  textLight: {
    primary: '#0f172a', secondary: '#475569', muted: '#94a3b8',
    inverse: '#f1f5f9', gold: '#d97706', emerald: '#059669',
  },
  success: '#10b981', warning: '#f59e0b', error: '#ef4444', info: '#3b82f6',
  glow: {
    emerald: 'rgba(16, 185, 129, 0.3)',
    gold: 'rgba(251, 191, 36, 0.3)',
    blue: 'rgba(59, 130, 246, 0.2)',
  },
  glass: {
    dark: 'rgba(15, 31, 61, 0.7)',
    light: 'rgba(255, 255, 255, 0.1)',
    border: 'rgba(255, 255, 255, 0.08)',
  },
};

export const Typography = {
  xs: 11, sm: 13, base: 15, md: 17, lg: 19, xl: 22,
  '2xl': 26, '3xl': 32, '4xl': 40,
  arabicSm: 18, arabicBase: 22, arabicLg: 28, arabicXl: 36,
  lineHeightTight: 1.2, lineHeightNormal: 1.5,
  lineHeightRelaxed: 1.75, lineHeightArabic: 2.0,
};

export const Spacing = {
  xs: 4, sm: 8, md: 12, base: 16, lg: 20, xl: 24,
  '2xl': 32, '3xl': 40, '4xl': 48, '5xl': 64,
};

export const BorderRadius = {
  sm: 6, md: 10, lg: 14, xl: 18, '2xl': 24, '3xl': 32, full: 9999,
};

export const Shadows = {
  sm: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.2, shadowRadius: 3, elevation: 2 },
  md: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  lg: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 10 },
  xl: { shadowColor: '#000', shadowOffset: { width: 0, height: 16 }, shadowOpacity: 0.5, shadowRadius: 32, elevation: 20 },
  emerald: { shadowColor: '#10b981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 },
  gold: { shadowColor: '#fbbf24', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 },
};

// ─── Ramadan "Moonlit Spaceship" palette ─────────────────────────────────────
export const RamadanColors = {
  void: '#020510', cosmos: '#050d1f', nebula: '#0a1535', deep: '#0d1c42',
  surface: '#111f4d', card: '#162558', elevated: '#1c2e6b', border: '#243580',
  moon: '#fef3c7', moonGlow: 'rgba(254, 243, 199, 0.15)', star: '#e0e7ff',
  gold: '#fbbf24', goldSoft: '#fcd34d', goldGlow: 'rgba(251, 191, 36, 0.25)',
  violet: '#7c3aed', violetSoft: '#a78bfa', violetGlow: 'rgba(124, 58, 237, 0.3)',
  teal: '#0d9488', tealSoft: '#2dd4bf', tealGlow: 'rgba(13, 148, 136, 0.3)',
  textPrimary: '#f0f4ff', textSecondary: '#94a3b8', textMuted: '#4a5a8a',
  glass: 'rgba(10, 21, 53, 0.75)', glassBorder: 'rgba(124, 58, 237, 0.2)',
};

// ═══════════════════════════════════════════════════════════════════════════
// PREMIUM THEMES
// ═══════════════════════════════════════════════════════════════════════════

export type ThemeId =
  | 'midnight_kaaba'
  | 'emerald_madinah'
  | 'ottoman_gold'
  | 'cosmic_crescent'
  | 'desert_noor';

export interface PremiumTheme {
  id: ThemeId;
  name: string;
  emoji: string;
  description: string;
  // Backgrounds
  bg: string;
  bgGradient: [string, string, string];
  surface: string;
  card: string;
  elevated: string;
  // Borders
  border: string;
  borderLight: string;
  borderGlow: string;
  // Text
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  // Accent
  accent: string;
  accentSoft: string;
  accentGlow: string;
  accentSecondary: string;
  accentSecondaryGlow: string;
  // Glass
  glass: string;
  glassBorder: string;
  // Tab bar
  tabBar: string;
  tabBarBorder: string;
  tabActive: string;
  tabInactive: string;
  tabActiveBg: string;
  // Glow orbs for backgrounds
  orb1: string;
  orb2: string;
  orb3: string;
  // Is dark?
  isDark: boolean;
}

export const PREMIUM_THEMES: Record<ThemeId, PremiumTheme> = {
  // ── 1. Midnight Kaaba ──────────────────────────────────────────────────────
  midnight_kaaba: {
    id: 'midnight_kaaba',
    name: 'Midnight Kaaba',
    emoji: '🕋',
    description: 'Deep obsidian with emerald light',
    bg: '#020810',
    bgGradient: ['#020810', '#050f1e', '#020810'],
    surface: '#080f1e',
    card: '#0c1628',
    elevated: '#111f38',
    border: '#1a2d4a',
    borderLight: '#1e3555',
    borderGlow: 'rgba(16, 185, 129, 0.25)',
    textPrimary: '#f0f6ff',
    textSecondary: '#8ba3c0',
    textMuted: '#4a6080',
    accent: '#10b981',
    accentSoft: '#34d399',
    accentGlow: 'rgba(16, 185, 129, 0.35)',
    accentSecondary: '#fbbf24',
    accentSecondaryGlow: 'rgba(251, 191, 36, 0.25)',
    glass: 'rgba(8, 15, 30, 0.80)',
    glassBorder: 'rgba(16, 185, 129, 0.15)',
    tabBar: 'rgba(5, 10, 20, 0.95)',
    tabBarBorder: 'rgba(16, 185, 129, 0.12)',
    tabActive: '#34d399',
    tabInactive: '#4a6080',
    tabActiveBg: 'rgba(16, 185, 129, 0.12)',
    orb1: 'rgba(16, 185, 129, 0.08)',
    orb2: 'rgba(251, 191, 36, 0.05)',
    orb3: 'rgba(16, 185, 129, 0.04)',
    isDark: true,
  },

  // ── 2. Emerald Madinah ─────────────────────────────────────────────────────
  emerald_madinah: {
    id: 'emerald_madinah',
    name: 'Emerald Madinah',
    emoji: '🕌',
    description: 'Lush green inspired by Al-Masjid an-Nabawi',
    bg: '#011a0e',
    bgGradient: ['#011a0e', '#022b16', '#011a0e'],
    surface: '#031f10',
    card: '#052a16',
    elevated: '#07381e',
    border: '#0a4a28',
    borderLight: '#0d5a32',
    borderGlow: 'rgba(52, 211, 153, 0.3)',
    textPrimary: '#e8fff4',
    textSecondary: '#6ee7b7',
    textMuted: '#2d7a50',
    accent: '#34d399',
    accentSoft: '#6ee7b7',
    accentGlow: 'rgba(52, 211, 153, 0.4)',
    accentSecondary: '#fcd34d',
    accentSecondaryGlow: 'rgba(252, 211, 77, 0.3)',
    glass: 'rgba(3, 31, 16, 0.82)',
    glassBorder: 'rgba(52, 211, 153, 0.18)',
    tabBar: 'rgba(2, 20, 10, 0.96)',
    tabBarBorder: 'rgba(52, 211, 153, 0.15)',
    tabActive: '#6ee7b7',
    tabInactive: '#2d7a50',
    tabActiveBg: 'rgba(52, 211, 153, 0.12)',
    orb1: 'rgba(52, 211, 153, 0.10)',
    orb2: 'rgba(252, 211, 77, 0.06)',
    orb3: 'rgba(16, 185, 129, 0.06)',
    isDark: true,
  },

  // ── 3. Ottoman Gold ────────────────────────────────────────────────────────
  ottoman_gold: {
    id: 'ottoman_gold',
    name: 'Ottoman Gold',
    emoji: '✨',
    description: 'Rich amber & deep burgundy royalty',
    bg: '#120800',
    bgGradient: ['#120800', '#1e0e00', '#120800'],
    surface: '#180b00',
    card: '#221200',
    elevated: '#2e1800',
    border: '#3d2200',
    borderLight: '#4a2a00',
    borderGlow: 'rgba(251, 191, 36, 0.3)',
    textPrimary: '#fff8e8',
    textSecondary: '#fcd34d',
    textMuted: '#7a5a20',
    accent: '#fbbf24',
    accentSoft: '#fcd34d',
    accentGlow: 'rgba(251, 191, 36, 0.45)',
    accentSecondary: '#f97316',
    accentSecondaryGlow: 'rgba(249, 115, 22, 0.3)',
    glass: 'rgba(18, 8, 0, 0.82)',
    glassBorder: 'rgba(251, 191, 36, 0.18)',
    tabBar: 'rgba(12, 5, 0, 0.96)',
    tabBarBorder: 'rgba(251, 191, 36, 0.15)',
    tabActive: '#fcd34d',
    tabInactive: '#7a5a20',
    tabActiveBg: 'rgba(251, 191, 36, 0.12)',
    orb1: 'rgba(251, 191, 36, 0.10)',
    orb2: 'rgba(249, 115, 22, 0.07)',
    orb3: 'rgba(251, 191, 36, 0.05)',
    isDark: true,
  },

  // ── 4. Cosmic Crescent ─────────────────────────────────────────────────────
  cosmic_crescent: {
    id: 'cosmic_crescent',
    name: 'Cosmic Crescent',
    emoji: '🌙',
    description: 'Deep space violet with silver starlight',
    bg: '#06020f',
    bgGradient: ['#06020f', '#0d0520', '#06020f'],
    surface: '#0a0418',
    card: '#110622',
    elevated: '#180a30',
    border: '#220f42',
    borderLight: '#2a1350',
    borderGlow: 'rgba(167, 139, 250, 0.3)',
    textPrimary: '#f0eeff',
    textSecondary: '#a78bfa',
    textMuted: '#5b4a8a',
    accent: '#a78bfa',
    accentSoft: '#c4b5fd',
    accentGlow: 'rgba(167, 139, 250, 0.4)',
    accentSecondary: '#38bdf8',
    accentSecondaryGlow: 'rgba(56, 189, 248, 0.3)',
    glass: 'rgba(6, 2, 15, 0.82)',
    glassBorder: 'rgba(167, 139, 250, 0.18)',
    tabBar: 'rgba(4, 1, 10, 0.96)',
    tabBarBorder: 'rgba(167, 139, 250, 0.15)',
    tabActive: '#c4b5fd',
    tabInactive: '#5b4a8a',
    tabActiveBg: 'rgba(167, 139, 250, 0.12)',
    orb1: 'rgba(167, 139, 250, 0.10)',
    orb2: 'rgba(56, 189, 248, 0.07)',
    orb3: 'rgba(124, 58, 237, 0.06)',
    isDark: true,
  },

  // ── 5. Desert Noor ─────────────────────────────────────────────────────────
  desert_noor: {
    id: 'desert_noor',
    name: 'Desert Noor',
    emoji: '☀️',
    description: 'Warm sand & ivory — clean light mode',
    bg: '#fdf8f0',
    bgGradient: ['#fdf8f0', '#fef3e2', '#fdf8f0'],
    surface: '#ffffff',
    card: '#fef9f0',
    elevated: '#fdf0d8',
    border: '#e8d5b0',
    borderLight: '#f0e0c0',
    borderGlow: 'rgba(180, 83, 9, 0.2)',
    textPrimary: '#1a0f00',
    textSecondary: '#6b4c1e',
    textMuted: '#a07840',
    accent: '#b45309',
    accentSoft: '#d97706',
    accentGlow: 'rgba(180, 83, 9, 0.25)',
    accentSecondary: '#059669',
    accentSecondaryGlow: 'rgba(5, 150, 105, 0.2)',
    glass: 'rgba(253, 248, 240, 0.88)',
    glassBorder: 'rgba(180, 83, 9, 0.15)',
    tabBar: 'rgba(255, 252, 245, 0.97)',
    tabBarBorder: 'rgba(180, 83, 9, 0.12)',
    tabActive: '#b45309',
    tabInactive: '#a07840',
    tabActiveBg: 'rgba(180, 83, 9, 0.08)',
    orb1: 'rgba(251, 191, 36, 0.12)',
    orb2: 'rgba(5, 150, 105, 0.08)',
    orb3: 'rgba(180, 83, 9, 0.06)',
    isDark: false,
  },
};

export const DEFAULT_THEME_ID: ThemeId = 'midnight_kaaba';

// ─── Legacy ThemePalette (kept for backward compat) ──────────────────────────
export interface ThemePalette {
  bg: string;
  surface: string;
  card: string;
  elevated: string;
  border: string;
  borderLight: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  isDark: boolean;
}

export function getThemePalette(isDark: boolean): ThemePalette {
  const surface = isDark ? Colors.dark : Colors.light;
  const text = isDark ? Colors.text : Colors.textLight;
  return {
    bg: surface.bg,
    surface: surface.surface,
    card: surface.card,
    elevated: surface.elevated,
    border: surface.border,
    borderLight: surface.borderLight,
    textPrimary: text.primary,
    textSecondary: text.secondary,
    textMuted: text.muted,
    isDark,
  };
}

/** Convert a PremiumTheme to the legacy ThemePalette shape */
export function premiumToLegacy(t: PremiumTheme): ThemePalette {
  return {
    bg: t.bg,
    surface: t.surface,
    card: t.card,
    elevated: t.elevated,
    border: t.border,
    borderLight: t.borderLight,
    textPrimary: t.textPrimary,
    textSecondary: t.textSecondary,
    textMuted: t.textMuted,
    isDark: t.isDark,
  };
}
