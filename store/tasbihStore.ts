import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TasbihPhrase, TasbihSession } from '../types';
import { TASBIH_PHRASES } from '../constants';

const TASBIH_KEY = 'tasbih_sessions';

interface TasbihState {
  currentPhrase: TasbihPhrase;
  count: number;
  target: number;
  sessions: TasbihSession[];
  isVibrationEnabled: boolean;

  setPhrase: (phrase: TasbihPhrase) => void;
  increment: () => void;
  reset: () => void;
  setTarget: (target: number) => void;
  saveSession: () => Promise<void>;
  loadSessions: () => Promise<void>;
  toggleVibration: () => void;
}

export const useTasbihStore = create<TasbihState>((set, get) => ({
  currentPhrase: TASBIH_PHRASES[0],
  count: 0,
  target: 33,
  sessions: [],
  isVibrationEnabled: true,

  setPhrase: (phrase) => set({ currentPhrase: phrase, count: 0, target: phrase.count }),

  increment: () => {
    const { count, target } = get();
    if (count < target) {
      set({ count: count + 1 });
    }
  },

  reset: () => set({ count: 0 }),

  setTarget: (target) => set({ target }),

  saveSession: async () => {
    const { currentPhrase, count, sessions } = get();
    const session: TasbihSession = {
      id: `${Date.now()}`,
      phrase: currentPhrase,
      count,
      target: get().target,
      date: new Date().toISOString(),
    };
    const updated = [session, ...sessions].slice(0, 50); // keep last 50
    await AsyncStorage.setItem(TASBIH_KEY, JSON.stringify(updated));
    set({ sessions: updated });
  },

  loadSessions: async () => {
    try {
      const raw = await AsyncStorage.getItem(TASBIH_KEY);
      set({ sessions: raw ? JSON.parse(raw) : [] });
    } catch {
      set({ sessions: [] });
    }
  },

  toggleVibration: () => set((s) => ({ isVibrationEnabled: !s.isVibrationEnabled })),
}));
