import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'ramadan_store_v2';

// ─── Ramadan Duas ─────────────────────────────────────────────────────────────
export const RAMADAN_DUAS = [
  {
    title: 'Dua for Breaking Fast (Iftar)',
    arabic: 'اللَّهُمَّ لَكَ صُمْتُ وَبِكَ آمَنْتُ وَعَلَيْكَ تَوَكَّلْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ',
    transliteration: 'Allahumma laka sumtu wa bika aamantu wa alayka tawakkaltu wa ala rizqika aftartu',
    translation: 'O Allah! For You I fasted, in You I believe, upon You I rely, and with Your provision I break my fast.',
    source: 'Abu Dawud',
  },
  {
    title: 'Dua for Suhoor',
    arabic: 'وَبِصَوْمِ غَدٍ نَّوَيْتُ مِنْ شَهْرِ رَمَضَانَ',
    transliteration: "Wa bisawmi ghadin nawaytu min shahri Ramadan",
    translation: 'I intend to keep the fast tomorrow in the month of Ramadan.',
    source: 'Niyyah',
  },
  {
    title: 'Laylatul Qadr Dua',
    arabic: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
    transliteration: "Allahumma innaka 'afuwwun tuhibbul 'afwa fa'fu 'anni",
    translation: 'O Allah, You are Forgiving and love forgiveness, so forgive me.',
    source: 'Tirmidhi',
  },
  {
    title: 'Dua for Ramadan Entry',
    arabic: 'اللَّهُمَّ بَارِكْ لَنَا فِي رَجَبٍ وَشَعْبَانَ وَبَلِّغْنَا رَمَضَانَ',
    transliteration: "Allahumma barik lana fi Rajaba wa Sha'bana wa ballighna Ramadan",
    translation: 'O Allah, bless us in Rajab and Sha\'ban, and let us reach Ramadan.',
    source: 'Ahmad',
  },
  {
    title: 'Dua for Forgiveness',
    arabic: 'رَبَّنَا اغْفِرْ لَنَا ذُنُوبَنَا وَإِسْرَافَنَا فِي أَمْرِنَا وَثَبِّتْ أَقْدَامَنَا وَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ',
    transliteration: "Rabbana ighfir lana dhunubana wa israfana fi amrina wa thabbit aqdamana wansurna alal qawmil kafirin",
    translation: 'Our Lord! Forgive us our sins and our transgressions, establish our feet firmly, and give us victory over the disbelieving people.',
    source: 'Quran 3:147',
  },
  {
    title: 'Dua for Tarawih',
    arabic: 'سُبْحَانَ ذِي الْمُلْكِ وَالْمَلَكُوتِ سُبْحَانَ ذِي الْعِزَّةِ وَالْعَظَمَةِ وَالْهَيْبَةِ وَالْقُدْرَةِ',
    transliteration: "Subhana dhil mulki wal malakut, subhana dhil izzati wal azamati wal haybati wal qudrah",
    translation: 'Glory be to the Owner of dominion and sovereignty. Glory be to the Owner of might, greatness, awe, and power.',
    source: 'Tarawih tradition',
  },
];

// Laylatul Qadr candidate nights (odd nights of last 10 days)
export const LAYLATUL_QADR_NIGHTS = [21, 23, 25, 27, 29];

export interface RamadanState {
  // Mode
  isRamadanMode: boolean;

  // Fasting tracker — array of 30 booleans (index 0 = day 1)
  fastingLog: boolean[];

  // Quran khatam — pages read (Quran = 604 pages)
  quranPagesRead: number;

  // Suhoor / Iftar times (user-set or auto from prayer times)
  suhoorTime: string; // "HH:MM"
  iftarTime: string;  // "HH:MM"

  // Current Ramadan day (1-30), 0 = not set
  currentDay: number;

  // Laylatul Qadr reminder enabled
  laylatulQadrReminder: boolean;

  // Actions
  load: () => Promise<void>;
  setRamadanMode: (on: boolean) => Promise<void>;
  toggleFasting: (dayIndex: number) => Promise<void>;
  setQuranPages: (pages: number) => Promise<void>;
  incrementQuranPages: (by?: number) => Promise<void>;
  setSuhoorTime: (t: string) => Promise<void>;
  setIftarTime: (t: string) => Promise<void>;
  setCurrentDay: (d: number) => Promise<void>;
  setLaylatulQadrReminder: (on: boolean) => Promise<void>;
}

const defaults = {
  isRamadanMode: false,
  fastingLog: Array(30).fill(false) as boolean[],
  quranPagesRead: 0,
  suhoorTime: '04:30',
  iftarTime: '18:30',
  currentDay: 1,
  laylatulQadrReminder: true,
};

export const useRamadanStore = create<RamadanState>((set, get) => ({
  ...defaults,

  load: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) set({ ...defaults, ...JSON.parse(raw) });
    } catch {}
  },

  _save: async () => {
    const { load, _save, setRamadanMode, toggleFasting, setQuranPages, incrementQuranPages,
      setSuhoorTime, setIftarTime, setCurrentDay, setLaylatulQadrReminder, ...data } = get() as any;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },

  setRamadanMode: async (on) => {
    set({ isRamadanMode: on });
    await (get() as any)._save();
  },

  toggleFasting: async (dayIndex) => {
    const log = [...get().fastingLog];
    log[dayIndex] = !log[dayIndex];
    set({ fastingLog: log });
    await (get() as any)._save();
  },

  setQuranPages: async (pages) => {
    set({ quranPagesRead: Math.min(604, Math.max(0, pages)) });
    await (get() as any)._save();
  },

  incrementQuranPages: async (by = 20) => {
    const current = get().quranPagesRead;
    set({ quranPagesRead: Math.min(604, current + by) });
    await (get() as any)._save();
  },

  setSuhoorTime: async (t) => {
    set({ suhoorTime: t });
    await (get() as any)._save();
  },

  setIftarTime: async (t) => {
    set({ iftarTime: t });
    await (get() as any)._save();
  },

  setCurrentDay: async (d) => {
    set({ currentDay: Math.min(30, Math.max(1, d)) });
    await (get() as any)._save();
  },

  setLaylatulQadrReminder: async (on) => {
    set({ laylatulQadrReminder: on });
    await (get() as any)._save();
  },
}));
