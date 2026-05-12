import { create } from 'zustand';
import { Audio } from 'expo-av';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Coordinates, CalculationMethod, PrayerTimes } from 'adhan';

export type AzanStyle = 'makkah' | 'madinah' | 'egypt' | 'turkey';

export interface AzanInfo {
  id: AzanStyle;
  label: string;
  muezzin: string;
  description: string;
  url: string;
  color: string;
}

export const AZAN_STYLES: AzanInfo[] = [
  {
    id: 'makkah',
    label: 'Makkah',
    muezzin: 'Masjid al-Haram',
    description: 'The sacred call from the Grand Mosque in Mecca',
    url: 'https://www.islamcan.com/audio/adhan/azan1.mp3',
    color: '#34d399',
  },
  {
    id: 'madinah',
    label: 'Madinah',
    muezzin: 'Masjid an-Nabawi',
    description: 'The blessed call from the Prophet\'s Mosque',
    url: 'https://www.islamcan.com/audio/adhan/azan2.mp3',
    color: '#fbbf24',
  },
  {
    id: 'egypt',
    label: 'Egypt',
    muezzin: 'Egyptian Style',
    description: 'Traditional Egyptian maqam adhan',
    url: 'https://www.islamcan.com/audio/adhan/azan3.mp3',
    color: '#60a5fa',
  },
  {
    id: 'turkey',
    label: 'Turkey',
    muezzin: 'Ottoman Style',
    description: 'Classical Ottoman Turkish adhan tradition',
    url: 'https://www.islamcan.com/audio/adhan/azan4.mp3',
    color: '#f472b6',
  },
];

const AZAN_PREFS_KEY = 'azan_preferences';

interface AzanState {
  // Playback
  sound: Audio.Sound | null;
  isPlaying: boolean;
  isLoading: boolean;
  currentStyle: AzanStyle;
  progress: number; // 0–1
  duration: number; // ms
  position: number; // ms
  error: string | null;

  // Preferences
  selectedStyle: AzanStyle;
  volume: number; // 0–1

  // Actions
  loadPreferences: () => Promise<void>;
  savePreferences: () => Promise<void>;
  setStyle: (style: AzanStyle) => void;
  setVolume: (v: number) => void;
  playAzan: (style?: AzanStyle) => Promise<void>;
  pauseAzan: () => Promise<void>;
  stopAzan: () => Promise<void>;
  seekTo: (positionMs: number) => Promise<void>;
  cleanup: () => Promise<void>;
  // Returns the next prayer name + ms until it fires (for auto-azan display)
  getNextPrayerCountdown: (lat: number, lng: number) => { name: string; msUntil: number } | null;
}

export const useAzanStore = create<AzanState>((set, get) => ({
  sound: null,
  isPlaying: false,
  isLoading: false,
  currentStyle: 'makkah',
  progress: 0,
  duration: 0,
  position: 0,
  error: null,
  selectedStyle: 'makkah',
  volume: 1.0,

  loadPreferences: async () => {
    try {
      const raw = await AsyncStorage.getItem(AZAN_PREFS_KEY);
      if (raw) {
        const prefs = JSON.parse(raw);
        set({ selectedStyle: prefs.selectedStyle ?? 'makkah', volume: prefs.volume ?? 1.0 });
      }
    } catch {}
  },

  savePreferences: async () => {
    const { selectedStyle, volume } = get();
    await AsyncStorage.setItem(AZAN_PREFS_KEY, JSON.stringify({ selectedStyle, volume }));
  },

  setStyle: (style) => {
    set({ selectedStyle: style });
    get().savePreferences();
  },

  setVolume: (v) => {
    set({ volume: v });
    const { sound } = get();
    if (sound) sound.setVolumeAsync(v).catch(() => {});
    get().savePreferences();
  },

  playAzan: async (style) => {
    const { sound: existingSound, selectedStyle, volume } = get();
    const targetStyle = style ?? selectedStyle;
    const info = AZAN_STYLES.find((a) => a.id === targetStyle)!;

    // Stop any existing playback
    if (existingSound) {
      await existingSound.stopAsync().catch(() => {});
      await existingSound.unloadAsync().catch(() => {});
      set({ sound: null, isPlaying: false, progress: 0, position: 0, duration: 0 });
    }

    set({ isLoading: true, error: null, currentStyle: targetStyle });

    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
        shouldDuckAndroid: false,
      });

      const { sound } = await Audio.Sound.createAsync(
        { uri: info.url },
        { shouldPlay: true, volume, progressUpdateIntervalMillis: 500 },
        (status) => {
          if (!status.isLoaded) return;
          const dur = status.durationMillis ?? 0;
          const pos = status.positionMillis ?? 0;
          set({
            isPlaying: status.isPlaying,
            progress: dur > 0 ? pos / dur : 0,
            position: pos,
            duration: dur,
          });
          if (status.didJustFinish) {
            set({ isPlaying: false, progress: 0, position: 0 });
          }
        },
      );

      set({ sound, isLoading: false, isPlaying: true });
    } catch (e: any) {
      set({ isLoading: false, error: 'Failed to load Azan audio. Check your connection.' });
    }
  },

  pauseAzan: async () => {
    const { sound, isPlaying } = get();
    if (!sound) return;
    if (isPlaying) {
      await sound.pauseAsync().catch(() => {});
      set({ isPlaying: false });
    } else {
      await sound.playAsync().catch(() => {});
      set({ isPlaying: true });
    }
  },

  stopAzan: async () => {
    const { sound } = get();
    if (sound) {
      await sound.stopAsync().catch(() => {});
      await sound.unloadAsync().catch(() => {});
    }
    set({ sound: null, isPlaying: false, progress: 0, position: 0, duration: 0, error: null });
  },

  seekTo: async (positionMs) => {
    const { sound } = get();
    if (sound) await sound.setPositionAsync(positionMs).catch(() => {});
  },

  cleanup: async () => {
    const { sound } = get();
    if (sound) {
      await sound.stopAsync().catch(() => {});
      await sound.unloadAsync().catch(() => {});
    }
    set({ sound: null, isPlaying: false, progress: 0, position: 0, duration: 0 });
  },

  getNextPrayerCountdown: (lat, lng) => {
    try {
      const coords = new Coordinates(lat, lng);
      const now = new Date();
      const pt = new PrayerTimes(coords, now, CalculationMethod.MoonsightingCommittee());
      const prayers = [
        { name: 'Fajr',    time: pt.fajr },
        { name: 'Dhuhr',   time: pt.dhuhr },
        { name: 'Asr',     time: pt.asr },
        { name: 'Maghrib', time: pt.maghrib },
        { name: 'Isha',    time: pt.isha },
      ];
      const next = prayers.find((p) => p.time > now);
      if (!next) return null;
      return { name: next.name, msUntil: next.time.getTime() - now.getTime() };
    } catch {
      return null;
    }
  },
}));
