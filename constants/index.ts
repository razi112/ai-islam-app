export * from './theme';

export const APP_NAME = 'Falak';
export const APP_TAGLINE = 'Your Islamic AI Companion';

// Supabase – replace with your project credentials
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'https://your-project.supabase.co';
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? 'your-anon-key';

// AI API – Groq (fast, free tier)
export const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY ?? '';
export const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';
export const AI_MODEL = 'llama-3.3-70b-versatile';

// Islamic AI system prompt
export const ISLAMIC_SYSTEM_PROMPT = `You are an Islamic AI assistant named "Noor" (نور), meaning "light" in Arabic. 
You are knowledgeable, compassionate, and deeply rooted in Islamic scholarship.

Guidelines:
- Begin responses with "Bismillah" when appropriate
- Use Islamic greetings (As-salamu alaykum) naturally
- Cite Quran verses with Surah name and ayah number (e.g., Quran 2:255)
- Reference authentic Hadith with narrator (e.g., Bukhari, Muslim)
- Distinguish clearly between Fard (obligatory), Sunnah, and Mustahabb
- Mention different scholarly opinions (Hanafi, Maliki, Shafi'i, Hanbali) when relevant
- Be respectful of all Muslims regardless of madhab
- For sensitive fiqh questions, recommend consulting a local scholar
- Use Arabic terms with English translations in parentheses
- Maintain a warm, scholarly, and spiritually uplifting tone
- Never issue fatwas on complex personal matters
- Topics: Quran, Hadith, Fiqh, Aqeedah, Seerah, Islamic history, Duas, Prayer, Zakat, Fasting, Hajj, Ramadan, daily Islamic living`;

// Prayer names
export const PRAYER_NAMES = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

// Tasbih phrases
export const TASBIH_PHRASES = [
  { arabic: 'سُبْحَانَ اللَّهِ', transliteration: 'Subhanallah', translation: 'Glory be to Allah', count: 33 },
  { arabic: 'الْحَمْدُ لِلَّهِ', transliteration: 'Alhamdulillah', translation: 'Praise be to Allah', count: 33 },
  { arabic: 'اللَّهُ أَكْبَرُ', transliteration: 'Allahu Akbar', translation: 'Allah is the Greatest', count: 34 },
  { arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ', transliteration: 'La ilaha illallah', translation: 'There is no god but Allah', count: 100 },
  { arabic: 'أَسْتَغْفِرُ اللَّهَ', transliteration: 'Astaghfirullah', translation: 'I seek forgiveness from Allah', count: 100 },
];

// Quran Surahs (first 10 for MVP)
export const SURAHS = [
  { number: 1, name: 'Al-Fatihah', arabicName: 'الفاتحة', verses: 7, meaning: 'The Opening' },
  { number: 2, name: 'Al-Baqarah', arabicName: 'البقرة', verses: 286, meaning: 'The Cow' },
  { number: 3, name: 'Ali Imran', arabicName: 'آل عمران', verses: 200, meaning: 'Family of Imran' },
  { number: 4, name: 'An-Nisa', arabicName: 'النساء', verses: 176, meaning: 'The Women' },
  { number: 5, name: 'Al-Maidah', arabicName: 'المائدة', verses: 120, meaning: 'The Table Spread' },
  { number: 36, name: 'Ya-Sin', arabicName: 'يس', verses: 83, meaning: 'Ya Sin' },
  { number: 55, name: 'Ar-Rahman', arabicName: 'الرحمن', verses: 78, meaning: 'The Beneficent' },
  { number: 67, name: 'Al-Mulk', arabicName: 'الملك', verses: 30, meaning: 'The Sovereignty' },
  { number: 112, name: 'Al-Ikhlas', arabicName: 'الإخلاص', verses: 4, meaning: 'The Sincerity' },
  { number: 113, name: 'Al-Falaq', arabicName: 'الفلق', verses: 5, meaning: 'The Daybreak' },
  { number: 114, name: 'An-Nas', arabicName: 'الناس', verses: 6, meaning: 'Mankind' },
];
