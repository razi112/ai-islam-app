import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, StyleSheet, Image, Dimensions, Modal, TextInput, ActivityIndicator, Animated, Share, Clipboard, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Markdown from 'react-native-markdown-display';
import { useAuthStore } from '../../store/authStore';
import { useChatStore } from '../../store/chatStore';
import { useTheme } from '../../hooks/useTheme';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';
import { GROQ_API_KEY, GROQ_BASE_URL, AI_MODEL } from '../../constants';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];
const { width } = Dimensions.get('window');

// ─── Smart Islamic Search ─────────────────────────────────────────────────────

type ResultSection = 'quran' | 'tafsir' | 'hadith' | 'explanation' | 'duas';
type LangCode = 'en' | 'ml';

interface SearchResult {
  query: string;
  quran: string;
  tafsir: string;
  hadith: string;
  explanation: string;
  duas: string;
  quranMl: string;
  tafsirMl: string;
  hadithMl: string;
  explanationMl: string;
  duasMl: string;
  timestamp: string;
}

interface SectionTab {
  id: ResultSection;
  label: string;
  icon: IoniconName;
  color: string;
}

const SECTION_TABS: SectionTab[] = [
  { id: 'quran',       label: 'Quran',   icon: 'book-outline',           color: Colors.gold[400] },
  { id: 'tafsir',      label: 'Tafsir',  icon: 'library-outline',        color: Colors.emerald[400] },
  { id: 'hadith',      label: 'Hadith',  icon: 'document-text-outline',  color: '#a78bfa' },
  { id: 'explanation', label: 'Explain', icon: 'bulb-outline',           color: '#38bdf8' },
  { id: 'duas',        label: 'Duas',    icon: 'hand-left-outline',      color: Colors.gold[300] },
];

const SUGGESTED_QUERIES = [
  'Patience in hardship', 'Forgiveness in Islam',
  'Importance of prayer', 'Gratitude to Allah',
  'Kindness to parents',  'Trust in Allah (Tawakkul)',
];

function buildSearchPrompt(query: string, lang: LangCode): string {
  const mlNote = lang === 'ml'
    ? '\n\nIMPORTANT: Write ALL explanatory text, translations, and commentary in Malayalam (മലയാളം). Keep Arabic text and hadith references in their original form.'
    : '';
  return `You are Noor, an Islamic AI scholar. The user searched: "${query}"${mlNote}

Respond with EXACTLY this structure (use these exact markdown headers):

## 📖 Quran Verses
List 2–3 relevant Quran ayahs. For each:
- Arabic text
- Surah name and ayah number (e.g., Al-Baqarah 2:286)
- Translation

## 🔍 Tafsir
Brief scholarly tafsir/commentary on the most relevant verse. Mention classical scholars (Ibn Kathir, Al-Tabari) where appropriate. 3–5 sentences.

## 📜 Hadith
List 2–3 authentic hadiths. For each:
- The hadith text
- Narrator/collection (e.g., Bukhari, Muslim) with number if known

## 💡 Short Explanation
A concise, practical explanation of this topic in Islam (4–6 sentences). Keep it accessible and spiritually uplifting.

## 🤲 Related Duas
List 2–3 relevant duas. For each:
- Arabic text
- Transliteration
- Translation
- Source`;
}

function parseSections(raw: string): Record<ResultSection, string> {
  const headers: Record<ResultSection, string[]> = {
    quran:       ['## 📖 Quran Verses', '## Quran Verses'],
    tafsir:      ['## 🔍 Tafsir', '## Tafsir'],
    hadith:      ['## 📜 Hadith', '## Hadith'],
    explanation: ['## 💡 Short Explanation', '## Short Explanation', '## Explanation'],
    duas:        ['## 🤲 Related Duas', '## Related Duas', '## Duas'],
  };
  const allHeaders = Object.values(headers).flat();

  function extract(sectionHeaders: string[]): string {
    for (const header of sectionHeaders) {
      const idx = raw.indexOf(header);
      if (idx === -1) continue;
      const start = idx + header.length;
      let end = raw.length;
      for (const h of allHeaders) {
        if (sectionHeaders.includes(h)) continue;
        const nextIdx = raw.indexOf(h, start);
        if (nextIdx !== -1 && nextIdx < end) end = nextIdx;
      }
      return raw.slice(start, end).trim();
    }
    return '';
  }

  return {
    quran:       extract(headers.quran),
    tafsir:      extract(headers.tafsir),
    hadith:      extract(headers.hadith),
    explanation: extract(headers.explanation),
    duas:        extract(headers.duas),
  };
}

async function fetchIslamicSearch(query: string, lang: LangCode, signal: AbortSignal): Promise<string> {
  const res = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${GROQ_API_KEY}` },
    body: JSON.stringify({
      model: AI_MODEL,
      stream: false,
      messages: [{ role: 'user', content: buildSearchPrompt(query, lang) }],
      max_tokens: 2048,
      temperature: 0.5,
    }),
    signal,
  });
  if (!res.ok) {
    if (res.status === 429) throw new Error('Rate limit reached. Please wait a moment.');
    if (res.status === 401) throw new Error('Invalid API key. Check your .env file.');
    throw new Error(`Search failed (${res.status})`);
  }
  const json = await res.json();
  return json.choices?.[0]?.message?.content ?? '';
}

// ─── Daily Duas ───────────────────────────────────────────────────────────────

const DAILY_DUAS = [
  { arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', translation: 'Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.', source: 'Quran 2:201' },
  { arabic: 'رَبِّ زِدْنِي عِلْمًا', translation: 'My Lord, increase me in knowledge.', source: 'Quran 20:114' },
  { arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ', translation: 'O Allah, I ask You for well-being.', source: 'Hadith – Abu Dawud' },
];

const QUICK_ACTIONS: { icon: IoniconName; label: string; color: string; bg: string; route: string; primary?: boolean; isSearch?: boolean; comingSoon?: boolean }[] = [
  { icon: 'sparkles',      label: 'Ask AI',    color: Colors.emerald[300], bg: 'rgba(16,185,129,0.15)',  route: 'ai',              primary: true },
  { icon: 'search',        label: 'Search',    color: '#38bdf8',           bg: 'rgba(56,189,248,0.12)', route: 'search',          isSearch: true },
  { icon: 'business',      label: 'Mosques',   color: Colors.emerald[400], bg: 'rgba(16,185,129,0.12)', route: '/(tabs)/mosque',  comingSoon: true },
  { icon: 'book',          label: 'Quran',     color: Colors.gold[400],    bg: 'rgba(251,191,36,0.1)',   route: '/(tabs)/quran' },
  { icon: 'location',      label: 'Prayer',    color: Colors.emerald[400], bg: 'rgba(16,185,129,0.1)',   route: '/(tabs)/prayer' },
  { icon: 'notifications', label: 'Azan Alert',color: '#a78bfa',           bg: 'rgba(167,139,250,0.12)', route: '/(tabs)/azan' },
  { icon: 'hand-left',     label: 'Duas',      color: Colors.gold[300],    bg: 'rgba(252,211,77,0.1)',   route: '/(tabs)/dua' },
  { icon: 'library',       label: 'Hadith',    color: '#f97316',           bg: 'rgba(249,115,22,0.1)',   route: '/(tabs)/hadith' },
  { icon: 'ellipse',       label: 'Counter',   color: Colors.emerald[300], bg: 'rgba(110,231,183,0.1)',  route: '/(tabs)/tasbih' },
];

const EXPLORE: { icon: IoniconName; color: string; bg: string; label: string; query: string }[] = [
  { icon: 'book-outline',          color: Colors.gold[400],    bg: 'rgba(251,191,36,0.1)',   label: 'Quran Tafsir',  query: 'Explain Surah Al-Fatiha' },
  { icon: 'hand-left-outline',     color: Colors.emerald[400], bg: 'rgba(16,185,129,0.1)',   label: 'Daily Duas',    query: 'What are the best morning duas?' },
  { icon: 'location-outline',      color: Colors.emerald[300], bg: 'rgba(110,231,183,0.1)',  label: 'Prayer Guide',  query: 'How to perform Salah correctly?' },
  { icon: 'cash-outline',          color: Colors.gold[300],    bg: 'rgba(252,211,77,0.1)',   label: 'Zakat',         query: 'How is Zakat calculated?' },
  { icon: 'moon-outline',          color: Colors.gold[400],    bg: 'rgba(251,191,36,0.1)',   label: 'Ramadan',       query: 'What are the virtues of Ramadan?' },
  { icon: 'document-text-outline', color: Colors.emerald[400], bg: 'rgba(16,185,129,0.1)',   label: 'Hadith',        query: 'Share a hadith about kindness' },
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 5)  return 'Tahajjud time';
  if (h < 12) return 'Sabah al-Khayr';
  if (h < 17) return 'As-salamu alaykum';
  if (h < 20) return 'Masa al-Khayr';
  return 'As-salamu alaykum';
}

export default function HomeScreen() {
  const { user } = useAuthStore();
  const { createSession } = useChatStore();
  const { theme, isDark } = useTheme();
  const [duaIndex] = useState(() => Math.floor(Math.random() * DAILY_DUAS.length));
  const [refreshing, setRefreshing] = useState(false);
  const dua = DAILY_DUAS[duaIndex];

  // ── Smart Search state ──────────────────────────────────────────────────
  const [searchVisible, setSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLang, setSearchLang] = useState<LangCode>('en');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);
  const [activeSection, setActiveSection] = useState<ResultSection>('quran');
  const abortRef = React.useRef<AbortController | null>(null);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  const runSearch = React.useCallback(async (q?: string, lang?: LangCode) => {
    const query = (q ?? searchQuery).trim();
    const language = lang ?? searchLang;
    if (!query) return;
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    setSearchLoading(true);
    setSearchError('');
    setSearchResult(null);
    fadeAnim.setValue(0);
    try {
      const raw = await fetchIslamicSearch(query, language, abortRef.current.signal);
      const sections = parseSections(raw);
      const result: SearchResult = {
        query,
        ...sections,
        quranMl: '', tafsirMl: '', hadithMl: '', explanationMl: '', duasMl: '',
        timestamp: new Date().toISOString(),
      };
      // If ML was requested, store in ML fields
      if (language === 'ml') {
        result.quranMl = sections.quran;
        result.tafsirMl = sections.tafsir;
        result.hadithMl = sections.hadith;
        result.explanationMl = sections.explanation;
        result.duasMl = sections.duas;
        result.quran = ''; result.tafsir = ''; result.hadith = ''; result.explanation = ''; result.duas = '';
      }
      setSearchResult(result);
      setActiveSection('quran');
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
    } catch (e: any) {
      if (e?.name !== 'AbortError') setSearchError(e?.message ?? 'Search failed. Please try again.');
    } finally {
      setSearchLoading(false);
    }
  }, [searchQuery, searchLang, fadeAnim]);

  const handleLangSwitch = async (lang: LangCode) => {
    setSearchLang(lang);
    if (!searchResult) return;
    const q = searchResult.query;
    // Check if we already have content for this lang
    const hasEn = !!searchResult.quran;
    const hasMl = !!searchResult.quranMl;
    if (lang === 'en' && hasEn) return;
    if (lang === 'ml' && hasMl) return;
    // Fetch for the new language
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    setSearchLoading(true);
    setSearchError('');
    try {
      const raw = await fetchIslamicSearch(q, lang, abortRef.current.signal);
      const sections = parseSections(raw);
      setSearchResult((prev) => {
        if (!prev) return prev;
        if (lang === 'ml') {
          return { ...prev, quranMl: sections.quran, tafsirMl: sections.tafsir, hadithMl: sections.hadith, explanationMl: sections.explanation, duasMl: sections.duas };
        }
        return { ...prev, quran: sections.quran, tafsir: sections.tafsir, hadith: sections.hadith, explanation: sections.explanation, duas: sections.duas };
      });
    } catch (e: any) {
      if (e?.name !== 'AbortError') setSearchError(e?.message ?? 'Failed to load translation.');
    } finally {
      setSearchLoading(false);
    }
  };

  const getActiveSectionContent = () => {
    if (!searchResult) return '';
    if (searchLang === 'ml') return searchResult[`${activeSection}Ml` as keyof SearchResult] as string;
    return searchResult[activeSection] as string;
  };

  const handleShare = async () => {
    if (!searchResult) return;
    const content = getActiveSectionContent();
    const label = SECTION_TABS.find((t) => t.id === activeSection)?.label ?? '';
    await Share.share({ message: `🔍 "${searchResult.query}"\n\n${label}:\n${content}\n\n— Falak Islamic App` });
  };

  const handleCopy = () => {
    if (!searchResult) return;
    Clipboard.setString(getActiveSectionContent());
  };

  const openSearch = () => {
    setSearchVisible(true);
    setSearchQuery('');
    setSearchResult(null);
    setSearchError('');
    setSearchLang('en');
  };

  // ── Markdown styles ─────────────────────────────────────────────────────
  const mdStyles = {
    body: { color: theme.textPrimary, fontSize: Typography.base, lineHeight: 24 },
    heading2: { color: isDark ? Colors.emerald[300] : Colors.emerald[700], fontSize: Typography.md, fontWeight: '600' as const, marginBottom: Spacing.xs },
    heading3: { color: theme.textPrimary, fontSize: Typography.base, fontWeight: '600' as const },
    strong: { color: theme.textPrimary, fontWeight: '700' as const },
    em: { color: isDark ? Colors.gold[200] : Colors.gold[600], fontStyle: 'italic' as const },
    blockquote: { backgroundColor: isDark ? 'rgba(16,185,129,0.08)' : 'rgba(16,185,129,0.06)', borderLeftColor: Colors.emerald[500], borderLeftWidth: 3, paddingLeft: Spacing.md, paddingVertical: Spacing.xs, marginVertical: Spacing.xs },
    bullet_list: { marginVertical: Spacing.xs },
    list_item: { color: theme.textPrimary, marginBottom: 6 },
    hr: { backgroundColor: theme.border, height: 1, marginVertical: Spacing.md },
  };

  const handleQuickTopic = async (query: string) => {
    const session = await createSession(query.slice(0, 40));
    router.push(`/chat/${session.id}?initialMessage=${encodeURIComponent(query)}`);
  };

  const handleAction = async (item: typeof QUICK_ACTIONS[0]) => {
    if (item.comingSoon) {
      Alert.alert('Coming Soon', 'Mosque finder is coming in the next update! 🕌');
      return;
    }
    if (item.isSearch) { openSearch(); return; }
    if (item.route === 'ai') {
      const sess = await createSession();
      router.push(`/chat/${sess.id}`);
    } else {
      router.push(item.route as any);
    }
  };

  return (
    <SafeAreaView style={[s.container, { backgroundColor: theme.bg }]}>
      {/* Ambient glow */}
      <View style={[s.ambientGlow, isDark && s.ambientGlowDark]} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 800); }} tintColor={Colors.emerald[400]} />}
      >
        {/* ── Header ─────────────────────────────────────────────────────── */}
        <View style={s.header}>
          <View>
            <Text style={[s.greeting, { color: theme.textMuted }]}>{getGreeting()} 👋</Text>
            <Text style={[s.userName, { color: theme.textPrimary }]}>{user?.name ?? 'Guest'}</Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/(tabs)/settings')} style={[s.avatarBtn, { borderColor: Colors.emerald[700] }]}>
            {user?.avatar_url ? (
              <Image source={{ uri: user.avatar_url }} style={s.avatarImage} />
            ) : (
              <View style={[s.avatarFallback, { backgroundColor: Colors.emerald[700] }]}>
                <Text style={s.avatarInitial}>{user?.name?.charAt(0).toUpperCase() ?? 'G'}</Text>
              </View>
            )}
            <View style={s.avatarOnline} />
          </TouchableOpacity>
        </View>

        {/* ── Dua of the Day ─────────────────────────────────────────────── */}
        <View style={s.duaOuter}>
          <View style={s.duaCard}>
            <View style={s.duaTopRow}>
              <View style={s.duaBadge}>
                <Ionicons name="hand-left" size={12} color={Colors.emerald[400]} />
                <Text style={s.duaBadgeText}>Dua of the Day</Text>
              </View>
              <View style={[s.sourcePill, { backgroundColor: theme.elevated }]}>
                <Text style={[s.sourceText, { color: theme.textMuted }]}>{dua.source}</Text>
              </View>
            </View>
            <Text style={s.duaArabic}>{dua.arabic}</Text>
            <View style={s.duaDivider} />
            <Text style={[s.duaTranslation, { color: theme.textSecondary }]}>{dua.translation}</Text>
          </View>
        </View>

        {/* ── Quick Actions ───────────────────────────────────────────────── */}
        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={[s.sectionTitle, { color: theme.textPrimary }]}>Quick Actions</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.actionsRow}>
            {QUICK_ACTIONS.map((item) => (
              <TouchableOpacity
                key={item.label}
                style={[s.actionCard, { backgroundColor: item.bg, borderColor: item.color + '44' }]}
                onPress={() => handleAction(item)}
                activeOpacity={0.8}
              >
                {item.comingSoon && (
                  <View style={s.comingSoonBadge}>
                    <Text style={s.comingSoonText}>Soon</Text>
                  </View>
                )}
                <View style={[s.actionIconBox, { backgroundColor: item.color + '22' }, item.comingSoon && s.actionIconDimmed]}>
                  <Ionicons name={item.icon} size={22} color={item.comingSoon ? item.color + '88' : item.color} />
                </View>
                <Text style={[s.actionLabel, { color: item.comingSoon ? theme.textMuted : theme.textPrimary }]}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* ── Explore with AI ─────────────────────────────────────────────── */}
        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={[s.sectionTitle, { color: theme.textPrimary }]}>Explore with AI</Text>
            <View style={s.aiBadge}>
              <Ionicons name="sparkles" size={10} color={Colors.emerald[400]} />
              <Text style={s.aiBadgeText}>Powered by AI</Text>
            </View>
          </View>
          <View style={s.exploreGrid}>
            {EXPLORE.map((topic) => (
              <TouchableOpacity
                key={topic.label}
                style={[s.exploreCard, { backgroundColor: topic.bg, borderColor: topic.color + '33' }]}
                onPress={() => handleQuickTopic(topic.query)}
                activeOpacity={0.8}
              >
                <View style={[s.exploreIconBox, { backgroundColor: topic.color + '22' }]}>
                  <Ionicons name={topic.icon} size={20} color={topic.color} />
                </View>
                <Text style={[s.exploreLabel, { color: theme.textSecondary }]}>{topic.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Verse of the Day ────────────────────────────────────────────── */}
        <View style={s.verseOuter}>
          <View style={s.verseCard}>
            <View style={s.verseTopRow}>
              <Ionicons name="book" size={14} color={Colors.gold[400]} />
              <Text style={s.verseLabel}>Verse of the Day</Text>
            </View>
            <Text style={s.verseArabic}>وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا</Text>
            <View style={s.verseDivider} />
            <Text style={[s.verseTranslation, { color: theme.textMuted }]}>
              "And whoever fears Allah – He will make for him a way out."
            </Text>
            <Text style={s.verseRef}>— Quran 65:2</Text>
          </View>
        </View>

        <View style={{ height: Spacing['3xl'] }} />
      </ScrollView>

      {/* ── Smart Islamic Search Modal ──────────────────────────────────── */}
      <Modal
        visible={searchVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => { abortRef.current?.abort(); setSearchVisible(false); }}
      >
        <SafeAreaView style={[sm.container, { backgroundColor: theme.bg }]}>
          <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

            {/* Modal header */}
            <View style={[sm.header, { borderBottomColor: theme.border }]}>
              <View>
                <Text style={[sm.title, { color: theme.textPrimary }]}>Islamic Search</Text>
                <Text style={[sm.subtitle, { color: theme.textMuted }]}>Quran · Tafsir · Hadith · Duas</Text>
              </View>
              <View style={sm.headerRight}>
                <View style={[sm.aiBadge, { backgroundColor: 'rgba(16,185,129,0.12)', borderColor: Colors.emerald[700] }]}>
                  <Ionicons name="sparkles" size={11} color={Colors.emerald[400]} />
                  <Text style={[sm.aiBadgeText, { color: Colors.emerald[400] }]}>AI</Text>
                </View>
                <TouchableOpacity
                  onPress={() => { abortRef.current?.abort(); setSearchVisible(false); }}
                  style={[sm.closeBtn, { backgroundColor: theme.card }]}
                >
                  <Ionicons name="close" size={18} color={theme.textMuted} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Search bar */}
            <View style={[sm.searchRow, { backgroundColor: theme.card, borderColor: theme.borderLight }]}>
              <Ionicons name="search-outline" size={17} color={theme.textMuted} style={{ marginLeft: Spacing.sm }} />
              <TextInput
                style={[sm.searchInput, { color: theme.textPrimary }]}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search Quran, Hadith, topics…"
                placeholderTextColor={theme.textMuted}
                returnKeyType="search"
                onSubmitEditing={() => runSearch()}
                autoFocus
                autoCorrect={false}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => { setSearchQuery(''); setSearchResult(null); setSearchError(''); }}>
                  <Ionicons name="close-circle" size={17} color={theme.textMuted} />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={() => runSearch()}
                disabled={!searchQuery.trim() || searchLoading}
                style={[sm.searchBtn, (!searchQuery.trim() || searchLoading) && { backgroundColor: theme.elevated }]}
              >
                {searchLoading
                  ? <ActivityIndicator size="small" color="#fff" />
                  : <Ionicons name="arrow-forward" size={15} color="#fff" />}
              </TouchableOpacity>
            </View>

            <ScrollView
              style={{ flex: 1 }}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingBottom: Spacing['3xl'] }}
            >
              {/* Suggestions */}
              {!searchResult && !searchLoading && !searchError && (
                <View style={sm.suggestions}>
                  <Text style={[sm.suggestLabel, { color: theme.textMuted }]}>✨ Try searching for</Text>
                  <View style={sm.suggestGrid}>
                    {SUGGESTED_QUERIES.map((sq) => (
                      <TouchableOpacity
                        key={sq}
                        onPress={() => { setSearchQuery(sq); runSearch(sq, searchLang); }}
                        style={[sm.chip, { backgroundColor: theme.card, borderColor: theme.border }]}
                        activeOpacity={0.75}
                      >
                        <Text style={[sm.chipText, { color: theme.textSecondary }]}>{sq}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {/* Loading */}
              {searchLoading && (
                <View style={sm.centerBox}>
                  <ActivityIndicator size="large" color={Colors.emerald[400]} />
                  <Text style={[sm.loadingText, { color: theme.textPrimary }]}>Searching Islamic sources…</Text>
                  <Text style={[sm.loadingSubText, { color: theme.textMuted }]}>Checking Quran, Hadith & scholarly works</Text>
                </View>
              )}

              {/* Error */}
              {searchError && !searchLoading && (
                <View style={sm.centerBox}>
                  <Ionicons name="alert-circle-outline" size={32} color={Colors.error} />
                  <Text style={[sm.errorText, { color: theme.textPrimary }]}>{searchError}</Text>
                  <TouchableOpacity onPress={() => runSearch()} style={[sm.retryBtn, { backgroundColor: Colors.emerald[700] }]}>
                    <Text style={sm.retryText}>Try Again</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Results */}
              {searchResult && !searchLoading && (
                <Animated.View style={{ opacity: fadeAnim }}>
                  {/* Query + lang toggle row */}
                  <View style={sm.resultMeta}>
                    <View style={[sm.queryPill, { backgroundColor: theme.card, borderColor: theme.border }]}>
                      <Ionicons name="search" size={12} color={Colors.emerald[400]} />
                      <Text style={[sm.queryText, { color: theme.textSecondary }]} numberOfLines={1}>{searchResult.query}</Text>
                    </View>
                    {/* Language toggle */}
                    <View style={[sm.langToggle, { backgroundColor: theme.card, borderColor: theme.border }]}>
                      {(['en', 'ml'] as LangCode[]).map((code) => (
                        <TouchableOpacity
                          key={code}
                          onPress={() => handleLangSwitch(code)}
                          style={[sm.langBtn, searchLang === code && { backgroundColor: Colors.emerald[700] }]}
                        >
                          <Text style={[sm.langBtnText, { color: searchLang === code ? Colors.emerald[300] : theme.textMuted }]}>
                            {code === 'en' ? 'English' : 'മലയാളം'}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  {/* Section tabs */}
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={sm.sectionTabs}>
                    {SECTION_TABS.map((tab) => {
                      const active = tab.id === activeSection;
                      return (
                        <TouchableOpacity
                          key={tab.id}
                          onPress={() => setActiveSection(tab.id)}
                          style={[sm.sectionTab, { backgroundColor: active ? `${tab.color}22` : theme.card, borderColor: active ? tab.color : theme.border }]}
                          activeOpacity={0.75}
                        >
                          <Ionicons name={tab.icon} size={13} color={active ? tab.color : theme.textMuted} />
                          <Text style={[sm.sectionTabText, { color: active ? tab.color : theme.textMuted }]}>{tab.label}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>

                  {/* Content card */}
                  <View style={[sm.resultCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <View style={[sm.resultCardHeader, { borderBottomColor: theme.border }]}>
                      {(() => {
                        const tab = SECTION_TABS.find((t) => t.id === activeSection)!;
                        return (
                          <>
                            <View style={sm.resultCardTitle}>
                              <Ionicons name={tab.icon} size={15} color={tab.color} />
                              <Text style={[sm.resultCardTitleText, { color: tab.color }]}>{tab.label}</Text>
                            </View>
                            <View style={sm.resultActions}>
                              <TouchableOpacity onPress={handleCopy} style={sm.actionBtn}>
                                <Ionicons name="copy-outline" size={15} color={theme.textMuted} />
                              </TouchableOpacity>
                              <TouchableOpacity onPress={handleShare} style={sm.actionBtn}>
                                <Ionicons name="share-outline" size={15} color={theme.textMuted} />
                              </TouchableOpacity>
                            </View>
                          </>
                        );
                      })()}
                    </View>
                    <View style={sm.resultContent}>
                      {getActiveSectionContent() ? (
                        <Markdown style={mdStyles}>{getActiveSectionContent()}</Markdown>
                      ) : (
                        <View style={sm.noContent}>
                          <Ionicons name="information-circle-outline" size={22} color={theme.textMuted} />
                          <Text style={[sm.noContentText, { color: theme.textMuted }]}>No content for this section</Text>
                        </View>
                      )}
                    </View>
                  </View>

                  {/* Disclaimer */}
                  <View style={[sm.disclaimer, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <Ionicons name="information-circle-outline" size={13} color={theme.textMuted} />
                    <Text style={[sm.disclaimerText, { color: theme.textMuted }]}>
                      AI-generated content. Always verify with a qualified Islamic scholar for personal matters.
                    </Text>
                  </View>
                </Animated.View>
              )}
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const CARD_W = 90;

const s = StyleSheet.create({
  container: { flex: 1 },
  ambientGlow: { position: 'absolute', top: 0, left: 0, right: 0, height: 300, backgroundColor: 'transparent' },
  ambientGlowDark: { backgroundColor: 'rgba(16,185,129,0.03)' },
  // Header
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.xl, paddingTop: Spacing.base, paddingBottom: Spacing.lg },
  greeting: { fontSize: Typography.sm, marginBottom: 2 },
  userName: { fontSize: Typography.xl, fontWeight: '800', letterSpacing: 0.3 },
  avatarBtn: { width: 46, height: 46, borderRadius: 23, borderWidth: 2, overflow: 'hidden', position: 'relative' },
  avatarImage: { width: 46, height: 46, borderRadius: 23 },
  avatarFallback: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  avatarInitial: { fontSize: 18, color: '#fff', fontWeight: '800' },
  avatarOnline: { position: 'absolute', bottom: 1, right: 1, width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.emerald[400], borderWidth: 2, borderColor: Colors.dark.bg },
  // Dua card
  duaOuter: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.xl },
  duaCard: { backgroundColor: 'rgba(16,185,129,0.07)', borderRadius: BorderRadius['2xl'], padding: Spacing.xl, borderWidth: 1, borderColor: 'rgba(16,185,129,0.18)' },
  duaTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  duaBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(16,185,129,0.15)', borderRadius: BorderRadius.full, paddingHorizontal: Spacing.sm, paddingVertical: 4 },
  duaBadgeText: { fontSize: Typography.xs, color: Colors.emerald[400], fontWeight: '700' },
  sourcePill: { borderRadius: BorderRadius.full, paddingHorizontal: Spacing.sm, paddingVertical: 3 },
  sourceText: { fontSize: Typography.xs },
  duaArabic: { fontSize: 20, color: Colors.gold[300], textAlign: 'right', lineHeight: 38, marginBottom: Spacing.md },
  duaDivider: { height: 1, backgroundColor: 'rgba(16,185,129,0.15)', marginBottom: Spacing.md },
  duaTranslation: { fontSize: Typography.sm, lineHeight: 20, fontStyle: 'italic' },
  // Sections
  section: { marginBottom: Spacing.xl },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.xl, marginBottom: Spacing.md },
  sectionTitle: { fontSize: Typography.md, fontWeight: '800', letterSpacing: 0.2 },
  aiBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(16,185,129,0.1)', borderRadius: BorderRadius.full, paddingHorizontal: Spacing.sm, paddingVertical: 3 },
  aiBadgeText: { fontSize: 10, color: Colors.emerald[400], fontWeight: '700' },
  // Quick actions
  actionsRow: { paddingHorizontal: Spacing.xl, gap: Spacing.sm },
  actionCard: { width: CARD_W, borderRadius: BorderRadius.xl, padding: Spacing.md, alignItems: 'center', gap: Spacing.sm, borderWidth: 1, position: 'relative', overflow: 'hidden' },
  actionIconBox: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  actionIconDimmed: { opacity: 0.6 },
  actionLabel: { fontSize: Typography.xs, fontWeight: '700', textAlign: 'center' },
  comingSoonBadge: { position: 'absolute', top: 6, right: 6, backgroundColor: 'rgba(251,191,36,0.18)', borderRadius: BorderRadius.full, paddingHorizontal: 6, paddingVertical: 2, borderWidth: 1, borderColor: 'rgba(251,191,36,0.4)' },
  comingSoonText: { fontSize: 9, fontWeight: '800', color: '#fbbf24', letterSpacing: 0.4 },
  // Explore grid
  exploreGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: Spacing.xl, gap: Spacing.sm },
  exploreCard: { width: (width - Spacing.xl * 2 - Spacing.sm * 2) / 3, borderRadius: BorderRadius.xl, padding: Spacing.md, alignItems: 'center', gap: Spacing.sm, borderWidth: 1 },
  exploreIconBox: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  exploreLabel: { fontSize: Typography.xs, textAlign: 'center', fontWeight: '600' },
  // Verse
  verseOuter: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.xl },
  verseCard: { backgroundColor: 'rgba(251,191,36,0.05)', borderRadius: BorderRadius['2xl'], padding: Spacing.xl, borderWidth: 1, borderColor: 'rgba(251,191,36,0.15)', alignItems: 'center', gap: Spacing.sm },
  verseTopRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  verseLabel: { fontSize: Typography.xs, color: Colors.gold[400], fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
  verseArabic: { fontSize: 20, color: Colors.gold[300], textAlign: 'center', lineHeight: 36 },
  verseDivider: { width: 40, height: 1, backgroundColor: 'rgba(251,191,36,0.3)' },
  verseTranslation: { fontSize: Typography.sm, textAlign: 'center', fontStyle: 'italic', lineHeight: 20 },
  verseRef: { fontSize: Typography.xs, color: Colors.gold[500], fontWeight: '600' },
});

// ─── Search Modal Styles ──────────────────────────────────────────────────────
const sm = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.xl, paddingTop: Spacing.base, paddingBottom: Spacing.md,
    borderBottomWidth: 1,
  },
  title: { fontSize: Typography.xl, fontWeight: '700' },
  subtitle: { fontSize: Typography.xs, marginTop: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  aiBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: Spacing.sm, paddingVertical: 4,
    borderRadius: BorderRadius.full, borderWidth: 1,
  },
  aiBadgeText: { fontSize: Typography.xs, fontWeight: '700' },
  closeBtn: {
    width: 34, height: 34, borderRadius: 17,
    alignItems: 'center', justifyContent: 'center',
  },
  // Search bar
  searchRow: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: Spacing.xl, marginVertical: Spacing.md,
    borderRadius: BorderRadius.xl, borderWidth: 1,
    gap: Spacing.xs, paddingRight: Spacing.xs, paddingVertical: Spacing.xs,
  },
  searchInput: { flex: 1, fontSize: Typography.base, paddingVertical: Spacing.sm, paddingHorizontal: Spacing.sm },
  searchBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.emerald[600],
    alignItems: 'center', justifyContent: 'center',
  },
  // Suggestions
  suggestions: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.sm },
  suggestLabel: { fontSize: Typography.sm, fontWeight: '600', marginBottom: Spacing.md },
  suggestGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, borderWidth: 1 },
  chipText: { fontSize: Typography.sm },
  // States
  centerBox: { alignItems: 'center', gap: Spacing.md, paddingTop: Spacing['3xl'], paddingHorizontal: Spacing.xl },
  loadingText: { fontSize: Typography.md, fontWeight: '600' },
  loadingSubText: { fontSize: Typography.sm, textAlign: 'center' },
  errorText: { fontSize: Typography.base, textAlign: 'center' },
  retryBtn: { paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, borderRadius: BorderRadius.lg },
  retryText: { color: '#fff', fontWeight: '600', fontSize: Typography.base },
  // Results
  resultMeta: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, marginBottom: Spacing.md, gap: Spacing.sm,
  },
  queryPill: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.xs,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg, borderWidth: 1,
  },
  queryText: { flex: 1, fontSize: Typography.xs, fontStyle: 'italic' },
  langToggle: { flexDirection: 'row', borderRadius: BorderRadius.lg, borderWidth: 1, overflow: 'hidden' },
  langBtn: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, minWidth: 72, alignItems: 'center' },
  langBtnText: { fontSize: Typography.xs, fontWeight: '600' },
  sectionTabs: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing.md, gap: Spacing.sm },
  sectionTab: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full, borderWidth: 1,
  },
  sectionTabText: { fontSize: Typography.xs, fontWeight: '600' },
  resultCard: {
    marginHorizontal: Spacing.xl, borderRadius: BorderRadius.xl,
    borderWidth: 1, overflow: 'hidden', marginBottom: Spacing.md,
  },
  resultCardHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, borderBottomWidth: 1,
  },
  resultCardTitle: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  resultCardTitleText: { fontSize: Typography.sm, fontWeight: '700' },
  resultActions: { flexDirection: 'row', gap: Spacing.sm },
  actionBtn: { padding: Spacing.xs },
  resultContent: { padding: Spacing.lg },
  noContent: { alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.xl },
  noContentText: { fontSize: Typography.sm, textAlign: 'center' },
  disclaimer: {
    flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm,
    marginHorizontal: Spacing.xl, marginBottom: Spacing.xl,
    padding: Spacing.md, borderRadius: BorderRadius.lg, borderWidth: 1,
  },
  disclaimerText: { fontSize: Typography.xs, flex: 1, lineHeight: 18 },
});
