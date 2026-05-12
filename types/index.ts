// ─── Auth ────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email?: string;
  name?: string;
  avatar_url?: string;
  is_guest?: boolean;
  created_at?: string;
}

// ─── Chat ────────────────────────────────────────────────────────────────────

export type MessageRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  created_at: string;
  is_streaming?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  user_id: string;
  created_at: string;
  updated_at: string;
  is_pinned?: boolean;
  message_count?: number;
  last_message?: string;
}

// ─── Quran ───────────────────────────────────────────────────────────────────

export interface Surah {
  number: number;
  name: string;
  arabicName: string;
  verses: number;
  meaning: string;
}

export interface Ayah {
  number: number;
  surah: number;
  arabic: string;
  translation: string;
  transliteration?: string;
}

export interface QuranBookmark {
  id: string;
  user_id: string;
  surah: number;
  ayah: number;
  note?: string;
  created_at: string;
}

// ─── Prayer ──────────────────────────────────────────────────────────────────

export interface PrayerTime {
  name: string;
  time: string;
  isNext?: boolean;
  isPassed?: boolean;
}

export interface PrayerTimesData {
  date: string;
  location: string;
  times: PrayerTime[];
}

// ─── Tasbih ──────────────────────────────────────────────────────────────────

export interface TasbihPhrase {
  arabic: string;
  transliteration: string;
  translation: string;
  count: number;
}

export interface TasbihSession {
  id: string;
  phrase: TasbihPhrase;
  count: number;
  target: number;
  date: string;
}

// ─── Settings ────────────────────────────────────────────────────────────────

export type ThemeMode = 'dark' | 'light' | 'system';
export type Language = 'en' | 'ar' | 'ur' | 'fr' | 'tr';
export type ThemeId =
  | 'midnight_kaaba'
  | 'emerald_madinah'
  | 'ottoman_gold'
  | 'cosmic_crescent'
  | 'desert_noor';

export interface AppSettings {
  theme: ThemeMode;
  themeId: ThemeId;
  language: Language;
  notifications_enabled: boolean;
  azan_notifications: boolean;
  auto_azan: boolean;
  font_size: 'small' | 'medium' | 'large';
  arabic_font_size: 'small' | 'medium' | 'large';
  show_transliteration: boolean;
  calculation_method: string;
}
