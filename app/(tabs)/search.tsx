import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Share,
  Clipboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Markdown from 'react-native-markdown-display';
import { useTheme } from '../../hooks/useTheme';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';
import { GROQ_API_KEY, GROQ_BASE_URL, AI_MODEL } from '../../constants';

// ─── Types ────────────────────────────────────────────────────────────────────

type ResultSection = 'quran' | 'tafsir' | 'hadith' | 'explanation' | 'duas';

interface SearchResult {
  query: string;
  quran: string;
  tafsir: string;
  hadith: string;
  explanation: string;
  duas: string;
  timestamp: string;
}

interface SectionTab {
  id: ResultSection;
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const SECTION_TABS: SectionTab[] = [
  { id: 'quran',       label: 'Quran',       icon: 'book-outline',           color: Colors.gold[400] },
  { id: 'tafsir',      label: 'Tafsir',      icon: 'library-outline',        color: Colors.emerald[400] },
  { id: 'hadith',      label: 'Hadith',      icon: 'document-text-outline',  color: '#a78bfa' },
  { id: 'explanation', label: 'Explain',     icon: 'bulb-outline',           color: '#38bdf8' },
  { id: 'duas',        label: 'Duas',        icon: 'hand-left-outline',      color: Colors.gold[300] },
];

const SUGGESTED_QUERIES = [
  'Patience in hardship',
  'Forgiveness in Islam',
  'Importance of prayer',
  'Gratitude to Allah',
  'Kindness to parents',
  'Trust in Allah (Tawakkul)',
  'Day of Judgement',
  'Seeking knowledge',
];

// ─── AI Search Prompt ─────────────────────────────────────────────────────────

function buildSearchPrompt(query: string): string {
  return `You are Noor, an Islamic AI scholar. The user searched: "${query}"

Respond with EXACTLY this structure (use these exact markdown headers):

## 📖 Quran Verses
List 2–3 relevant Quran ayahs. For each:
- Arabic text
- Surah name and ayah number (e.g., Al-Baqarah 2:286)
- English translation

## 🔍 Tafsir (Explanation of Verses)
Brief scholarly tafsir/commentary on the most relevant verse above. Mention classical scholars (Ibn Kathir, Al-Tabari, etc.) where appropriate. 3–5 sentences.

## 📜 Hadith
List 2–3 authentic hadiths related to the topic. For each:
- The hadith text
- Narrator/collection (e.g., Bukhari, Muslim, Tirmidhi) with hadith number if known
- Brief note on its relevance

## 💡 Short Explanation
A concise, practical explanation of this topic in Islam (4–6 sentences). Mention any scholarly differences if relevant. Keep it accessible and spiritually uplifting.

## 🤲 Related Duas
List 2–3 relevant duas. For each:
- Arabic text
- Transliteration
- Translation
- Source (Quran/Hadith reference)

Keep the tone warm, scholarly, and spiritually uplifting. Always remind the user to verify with a local scholar for personal matters.`;
}

// ─── Groq fetch (non-streaming, same pattern as lib/groq.ts) ─────────────────

async function fetchIslamicSearch(
  query: string,
  signal: AbortSignal,
): Promise<string> {
  const payload = {
    model: AI_MODEL,
    stream: false,
    messages: [
      {
        role: 'user',
        content: buildSearchPrompt(query),
      },
    ],
    max_tokens: 2048,
    temperature: 0.5,
  };

  const res = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify(payload),
    signal,
  });

  if (!res.ok) {
    const text = await res.text();
    if (res.status === 429) throw new Error('Rate limit reached. Please wait a moment.');
    if (res.status === 401) throw new Error('Invalid API key. Check your .env file.');
    throw new Error(`Search failed (${res.status}): ${text}`);
  }

  const json = await res.json();
  return json.choices?.[0]?.message?.content ?? '';
}

// ─── Parse sections from markdown response ────────────────────────────────────

function parseSections(raw: string): Record<ResultSection, string> {
  const headers: Record<ResultSection, string[]> = {
    quran:       ['## 📖 Quran Verses', '## Quran Verses'],
    tafsir:      ['## 🔍 Tafsir', '## Tafsir'],
    hadith:      ['## 📜 Hadith', '## Hadith'],
    explanation: ['## 💡 Short Explanation', '## Short Explanation', '## Explanation'],
    duas:        ['## 🤲 Related Duas', '## Related Duas', '## Duas'],
  };

  const allHeaders = Object.values(headers).flat();

  function extractSection(sectionHeaders: string[]): string {
    for (const header of sectionHeaders) {
      const idx = raw.indexOf(header);
      if (idx === -1) continue;
      const start = idx + header.length;
      // Find next section header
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
    quran:       extractSection(headers.quran),
    tafsir:      extractSection(headers.tafsir),
    hadith:      extractSection(headers.hadith),
    explanation: extractSection(headers.explanation),
    duas:        extractSection(headers.duas),
  };
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function SearchScreen() {
  const { theme, isDark } = useTheme();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<SearchResult | null>(null);
  const [activeSection, setActiveSection] = useState<ResultSection>('quran');
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<TextInput>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const handleSearch = useCallback(async (searchQuery?: string) => {
    const q = (searchQuery ?? query).trim();
    if (!q) return;

    // Cancel any in-flight request
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    setError('');
    setResult(null);
    fadeAnim.setValue(0);

    try {
      const raw = await fetchIslamicSearch(q, abortRef.current.signal);
      const sections = parseSections(raw);
      setResult({
        query: q,
        ...sections,
        timestamp: new Date().toISOString(),
      });
      setActiveSection('quran');
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    } catch (e: any) {
      if (e?.name !== 'AbortError') {
        setError(e?.message ?? 'Search failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [query, fadeAnim]);

  const handleSuggestion = (s: string) => {
    setQuery(s);
    handleSearch(s);
  };

  const handleClear = () => {
    setQuery('');
    setResult(null);
    setError('');
    inputRef.current?.focus();
  };

  const handleShare = async () => {
    if (!result) return;
    const section = result[activeSection];
    const label = SECTION_TABS.find((t) => t.id === activeSection)?.label ?? '';
    await Share.share({
      message: `🔍 Islamic Search: "${result.query}"\n\n${label}:\n${section}\n\n— Falak Islamic App`,
    });
  };

  const handleCopy = () => {
    if (!result) return;
    Clipboard.setString(result[activeSection]);
  };

  // Markdown styles
  const mdStyles = {
    body: { color: theme.textPrimary, fontSize: Typography.base, lineHeight: 24 },
    heading1: { color: Colors.gold[300], fontSize: Typography.lg, fontWeight: '700' as const, marginBottom: Spacing.sm },
    heading2: { color: isDark ? Colors.emerald[300] : Colors.emerald[700], fontSize: Typography.md, fontWeight: '600' as const, marginBottom: Spacing.xs },
    heading3: { color: theme.textPrimary, fontSize: Typography.base, fontWeight: '600' as const },
    strong: { color: theme.textPrimary, fontWeight: '700' as const },
    em: { color: isDark ? Colors.gold[200] : Colors.gold[600], fontStyle: 'italic' as const },
    blockquote: {
      backgroundColor: isDark ? 'rgba(16,185,129,0.08)' : 'rgba(16,185,129,0.06)',
      borderLeftColor: Colors.emerald[500],
      borderLeftWidth: 3,
      paddingLeft: Spacing.md,
      paddingVertical: Spacing.xs,
      marginVertical: Spacing.xs,
    },
    bullet_list: { marginVertical: Spacing.xs },
    list_item: { color: theme.textPrimary, marginBottom: 6 },
    code_inline: {
      backgroundColor: theme.elevated,
      color: isDark ? Colors.emerald[300] : Colors.emerald[700],
      borderRadius: 4,
      paddingHorizontal: 4,
      fontSize: Typography.sm,
    },
    hr: { backgroundColor: theme.border, height: 1, marginVertical: Spacing.md },
  };

  const activeSectionData = result ? result[activeSection] : '';
  const activeTab = SECTION_TABS.find((t) => t.id === activeSection)!;

  return (
    <SafeAreaView style={[s.container, { backgroundColor: theme.bg }]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        {/* ── Header ── */}
        <View style={s.header}>
          <View>
            <Text style={[s.title, { color: theme.textPrimary }]}>Islamic Search</Text>
            <Text style={[s.subtitle, { color: theme.textMuted }]}>Quran · Tafsir · Hadith · Duas</Text>
          </View>
          <View style={[s.badge, { backgroundColor: 'rgba(16,185,129,0.12)', borderColor: Colors.emerald[700] }]}>
            <Ionicons name="sparkles" size={13} color={Colors.emerald[400]} />
            <Text style={[s.badgeText, { color: Colors.emerald[400] }]}>AI Powered</Text>
          </View>
        </View>

        {/* ── Search Bar ── */}
        <View style={[s.searchRow, { backgroundColor: theme.card, borderColor: theme.borderLight }]}>
          <Ionicons name="search-outline" size={18} color={theme.textMuted} style={{ marginLeft: Spacing.sm }} />
          <TextInput
            ref={inputRef}
            style={[s.searchInput, { color: theme.textPrimary }]}
            value={query}
            onChangeText={setQuery}
            placeholder="Search Quran, Hadith, topics…"
            placeholderTextColor={theme.textMuted}
            returnKeyType="search"
            onSubmitEditing={() => handleSearch()}
            autoCorrect={false}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={handleClear} style={s.clearBtn}>
              <Ionicons name="close-circle" size={18} color={theme.textMuted} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => handleSearch()}
            disabled={!query.trim() || loading}
            style={[s.searchBtn, (!query.trim() || loading) && { backgroundColor: theme.elevated }]}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="arrow-forward" size={16} color="#fff" />
            )}
          </TouchableOpacity>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: Spacing['3xl'] }}
        >
          {/* ── Suggestions (shown when no result) ── */}
          {!result && !loading && !error && (
            <View style={s.suggestionsSection}>
              <Text style={[s.sectionLabel, { color: theme.textMuted }]}>✨ Try searching for</Text>
              <View style={s.suggestionsGrid}>
                {SUGGESTED_QUERIES.map((sq) => (
                  <TouchableOpacity
                    key={sq}
                    onPress={() => handleSuggestion(sq)}
                    style={[s.suggestionChip, { backgroundColor: theme.card, borderColor: theme.border }]}
                    activeOpacity={0.75}
                  >
                    <Text style={[s.suggestionText, { color: theme.textSecondary }]}>{sq}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Info card */}
              <View style={[s.infoCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <View style={s.infoRow}>
                  <Ionicons name="book-outline" size={16} color={Colors.gold[400]} />
                  <Text style={[s.infoText, { color: theme.textSecondary }]}>Relevant Quran ayahs with Arabic & translation</Text>
                </View>
                <View style={s.infoRow}>
                  <Ionicons name="library-outline" size={16} color={Colors.emerald[400]} />
                  <Text style={[s.infoText, { color: theme.textSecondary }]}>Classical tafsir from Ibn Kathir & scholars</Text>
                </View>
                <View style={s.infoRow}>
                  <Ionicons name="document-text-outline" size={16} color="#a78bfa" />
                  <Text style={[s.infoText, { color: theme.textSecondary }]}>Authentic hadiths from Bukhari, Muslim & more</Text>
                </View>
                <View style={s.infoRow}>
                  <Ionicons name="hand-left-outline" size={16} color={Colors.gold[300]} />
                  <Text style={[s.infoText, { color: theme.textSecondary }]}>Related duas to recite</Text>
                </View>
              </View>
            </View>
          )}

          {/* ── Loading state ── */}
          {loading && (
            <View style={s.loadingContainer}>
              <View style={[s.loadingCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <ActivityIndicator size="large" color={Colors.emerald[400]} />
                <Text style={[s.loadingTitle, { color: theme.textPrimary }]}>Searching Islamic sources…</Text>
                <Text style={[s.loadingSubtitle, { color: theme.textMuted }]}>
                  Checking Quran, Hadith & scholarly works
                </Text>
              </View>
            </View>
          )}

          {/* ── Error state ── */}
          {error && !loading && (
            <View style={s.errorContainer}>
              <View style={[s.errorCard, { backgroundColor: theme.card, borderColor: 'rgba(239,68,68,0.3)' }]}>
                <Ionicons name="alert-circle-outline" size={32} color={Colors.error} />
                <Text style={[s.errorText, { color: theme.textPrimary }]}>{error}</Text>
                <TouchableOpacity
                  onPress={() => handleSearch()}
                  style={[s.retryBtn, { backgroundColor: Colors.emerald[700] }]}
                >
                  <Text style={s.retryBtnText}>Try Again</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* ── Results ── */}
          {result && !loading && (
            <Animated.View style={{ opacity: fadeAnim }}>
              {/* Query label */}
              <View style={[s.queryLabel, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Ionicons name="search" size={14} color={Colors.emerald[400]} />
                <Text style={[s.queryText, { color: theme.textSecondary }]} numberOfLines={1}>
                  {result.query}
                </Text>
                <Text style={[s.queryTime, { color: theme.textMuted }]}>
                  {new Date(result.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>

              {/* Section tabs */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={s.sectionTabs}
              >
                {SECTION_TABS.map((tab) => {
                  const active = tab.id === activeSection;
                  const hasContent = !!result[tab.id];
                  return (
                    <TouchableOpacity
                      key={tab.id}
                      onPress={() => setActiveSection(tab.id)}
                      style={[
                        s.sectionTab,
                        {
                          backgroundColor: active
                            ? `${tab.color}22`
                            : theme.card,
                          borderColor: active ? tab.color : theme.border,
                        },
                      ]}
                      activeOpacity={0.75}
                    >
                      <Ionicons
                        name={tab.icon}
                        size={14}
                        color={active ? tab.color : theme.textMuted}
                      />
                      <Text style={[s.sectionTabText, { color: active ? tab.color : theme.textMuted }]}>
                        {tab.label}
                      </Text>
                      {!hasContent && (
                        <View style={[s.emptyDot, { backgroundColor: theme.textMuted }]} />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* Active section content */}
              <View style={[s.resultCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                {/* Section header */}
                <View style={[s.resultCardHeader, { borderBottomColor: theme.border }]}>
                  <View style={s.resultCardTitle}>
                    <Ionicons name={activeTab.icon} size={16} color={activeTab.color} />
                    <Text style={[s.resultCardTitleText, { color: activeTab.color }]}>
                      {activeTab.label}
                    </Text>
                  </View>
                  <View style={s.resultActions}>
                    <TouchableOpacity onPress={handleCopy} style={s.actionBtn}>
                      <Ionicons name="copy-outline" size={15} color={theme.textMuted} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleShare} style={s.actionBtn}>
                      <Ionicons name="share-outline" size={15} color={theme.textMuted} />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Markdown content */}
                <View style={s.resultContent}>
                  {activeSectionData ? (
                    <Markdown style={mdStyles}>{activeSectionData}</Markdown>
                  ) : (
                    <View style={s.noContent}>
                      <Ionicons name="information-circle-outline" size={24} color={theme.textMuted} />
                      <Text style={[s.noContentText, { color: theme.textMuted }]}>
                        No content found for this section
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              {/* Disclaimer */}
              <View style={[s.disclaimer, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Ionicons name="information-circle-outline" size={14} color={theme.textMuted} />
                <Text style={[s.disclaimerText, { color: theme.textMuted }]}>
                  AI-generated content. Always verify with a qualified Islamic scholar for personal matters.
                </Text>
              </View>
            </Animated.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  container: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.md,
  },
  title: { fontSize: Typography['2xl'], fontWeight: '700' },
  subtitle: { fontSize: Typography.xs, marginTop: 2 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  badgeText: { fontSize: Typography.xs, fontWeight: '600' },

  // Search bar
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.base,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    gap: Spacing.xs,
    paddingRight: Spacing.xs,
    paddingVertical: Spacing.xs,
  },
  searchInput: {
    flex: 1,
    fontSize: Typography.base,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
  },
  clearBtn: { padding: Spacing.xs },
  searchBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.emerald[600],
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Suggestions
  suggestionsSection: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
  },
  sectionLabel: {
    fontSize: Typography.sm,
    fontWeight: '600',
    marginBottom: Spacing.md,
    letterSpacing: 0.3,
  },
  suggestionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  suggestionChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  suggestionText: { fontSize: Typography.sm },

  // Info card
  infoCard: {
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  infoText: { fontSize: Typography.sm, flex: 1 },

  // Loading
  loadingContainer: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.xl },
  loadingCard: {
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    padding: Spacing['2xl'],
    alignItems: 'center',
    gap: Spacing.md,
  },
  loadingTitle: { fontSize: Typography.md, fontWeight: '600' },
  loadingSubtitle: { fontSize: Typography.sm, textAlign: 'center' },

  // Error
  errorContainer: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.xl },
  errorCard: {
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    padding: Spacing['2xl'],
    alignItems: 'center',
    gap: Spacing.md,
  },
  errorText: { fontSize: Typography.base, textAlign: 'center' },
  retryBtn: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.sm,
  },
  retryBtnText: { color: '#fff', fontWeight: '600', fontSize: Typography.base },

  // Results
  queryLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  queryText: { flex: 1, fontSize: Typography.sm, fontStyle: 'italic' },
  queryTime: { fontSize: Typography.xs },

  sectionTabs: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
  },
  sectionTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  sectionTabText: { fontSize: Typography.xs, fontWeight: '600' },
  emptyDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginLeft: 2,
    opacity: 0.5,
  },

  resultCard: {
    marginHorizontal: Spacing.xl,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  resultCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  resultCardTitle: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  resultCardTitleText: { fontSize: Typography.sm, fontWeight: '700' },
  resultActions: { flexDirection: 'row', gap: Spacing.sm },
  actionBtn: { padding: Spacing.xs },
  resultContent: { padding: Spacing.lg },

  noContent: { alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.xl },
  noContentText: { fontSize: Typography.sm, textAlign: 'center' },

  disclaimer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.xl,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  disclaimerText: { fontSize: Typography.xs, flex: 1, lineHeight: 18 },
});
