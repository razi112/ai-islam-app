# AI Islam 🌙

Your Islamic AI Companion — built with Expo React Native

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Create `ai-islam/.env`:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://nphwipgpwpdxcozabhyy.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   EXPO_PUBLIC_OPENAI_API_KEY=sk-or-v1-your-openrouter-key
   ```

3. **Run the app:**
   ```bash
   npx expo start
   ```

## AI API Issue (OpenRouter Free Tier)

**Problem:** OpenRouter free tier has very strict rate limits and requires the `:free` suffix on model names.

**Current model:** `meta-llama/llama-3.3-70b-instruct:free`

**Rate limits on free tier:**
- Very limited requests per minute
- Shared queue with all free users
- May experience 429 errors frequently

**Solutions:**

### Option 1: Add credits to OpenRouter ($5 minimum)
- Go to https://openrouter.ai/credits
- Add $5+ credits
- Change model in `constants/index.ts` to: `meta-llama/llama-3.3-70b-instruct` (remove `:free`)

### Option 2: Use Groq (truly free, faster)
1. Get free API key from https://console.groq.com/keys
2. Update `constants/index.ts`:
   ```typescript
   export const OPENAI_BASE_URL = 'https://api.groq.com/openai/v1';
   export const AI_MODEL = 'llama-3.3-70b-versatile';
   ```
3. Update `.env`:
   ```env
   EXPO_PUBLIC_OPENAI_API_KEY=gsk_your-groq-key
   ```

### Option 3: Use OpenAI directly
1. Get API key from https://platform.openai.com/api-keys
2. Update `constants/index.ts`:
   ```typescript
   export const OPENAI_BASE_URL = 'https://api.openai.com/v1';
   export const AI_MODEL = 'gpt-4o-mini';
   ```
3. Update `.env`:
   ```env
   EXPO_PUBLIC_OPENAI_API_KEY=sk-your-openai-key
   ```

## Features

- ✅ AI Islamic Assistant (Noor)
- ✅ Full Quran with translations (via API)
- ✅ Accurate prayer times (adhan library)
- ✅ Qibla compass
- ✅ Digital Tasbih counter
- ✅ Chat history (AsyncStorage)
- ✅ Guest mode
- ✅ Supabase auth

## Tech Stack

- **Framework:** Expo SDK 54 + React Native
- **Routing:** expo-router (file-based)
- **State:** Zustand
- **Backend:** Supabase
- **AI:** OpenRouter / Groq / OpenAI
- **Prayer times:** adhan.js
- **Quran API:** api.alquran.cloud
- **Icons:** @expo/vector-icons (Ionicons)

## Project Structure

```
ai-islam/
├── app/
│   ├── (auth)/          # Auth screens
│   ├── (tabs)/          # Main tab navigation
│   ├── chat/[id].tsx    # Individual chat screen
│   ├── _layout.tsx      # Root layout
│   └── index.tsx        # Splash/redirect
├── components/
│   ├── chat/            # Chat UI components
│   ├── prayer/          # Prayer components
│   └── ui/              # Reusable UI components
├── constants/
│   ├── index.ts         # App constants & API config
│   └── theme.ts         # Design system
├── lib/
│   ├── openai.ts        # AI client
│   └── supabase.ts      # Supabase client
├── store/
│   ├── authStore.ts     # Auth state
│   ├── chatStore.ts     # Chat state
│   ├── settingsStore.ts # Settings state
│   └── tasbihStore.ts   # Tasbih state
└── types/
    └── index.ts         # TypeScript types
```

## Troubleshooting

### AI not responding
1. Check expo logs for errors: look at the terminal running `npx expo start`
2. Verify API key is correct in `.env`
3. Test API key manually (see above solutions)
4. Check rate limits (429 errors mean you're rate limited)

### Prayer times not accurate
- Grant location permission when prompted
- The app uses the Moonsighting Committee calculation method
- Change method in Settings if needed

### Quran not loading
- Requires internet connection
- Uses api.alquran.cloud (free, no auth needed)
- Check network connectivity

## License

MIT
