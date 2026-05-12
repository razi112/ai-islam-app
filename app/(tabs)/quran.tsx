import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal, ScrollView, ActivityIndicator, GestureResponderEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Audio, AVPlaybackStatus } from 'expo-av';
import { useChatStore } from '../../store/chatStore';
import { useTheme } from '../../hooks/useTheme';
import { Surah } from '../../types';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';

interface Ayah { number: number; numberInSurah: number; text: string; translation: string; }

const QURAN_API = 'https://api.alquran.cloud/v1';

type LangOption = { code: string; label: string; edition: string; flag: string };

const LANG_OPTIONS: LangOption[] = [
  { code: 'en', label: 'English', edition: 'en.asad', flag: '🇬🇧' },
  { code: 'ml', label: 'മലയാളം', edition: 'ml.abdulhameed', flag: '🇮🇳' },
];

// ── Reciters ──────────────────────────────────────────────────────────────────
// everyayah.com: reliable CDN with consistent URL pattern
// mp3quran.net: fallback CDN
interface Reciter { id: string; name: string; arabicName: string; urlTemplate: string; }
const RECITERS: Reciter[] = [
  {
    id: 'husary',
    name: 'Mahmoud Khalil Al-Husary',
    arabicName: 'محمود خليل الحصري',
    urlTemplate: 'https://everyayah.com/data/Husary_128kbps/{surah}001.mp3',
  },
  {
    id: 'mishary',
    name: 'Mishary Rashid Alafasy',
    arabicName: 'مشاري راشد العفاسي',
    urlTemplate: 'https://everyayah.com/data/Alafasy_128kbps/{surah}001.mp3',
  },
  {
    id: 'sudais',
    name: 'Abdul Rahman Al-Sudais',
    arabicName: 'عبد الرحمن السديس',
    urlTemplate: 'https://everyayah.com/data/Abdul_Basit_Murattal_192kbps/{surah}001.mp3',
  },
  {
    id: 'minshawi',
    name: 'Mohamed Siddiq Al-Minshawi',
    arabicName: 'محمد صديق المنشاوي',
    urlTemplate: 'https://everyayah.com/data/Minshawy_Murattal_128kbps/{surah}001.mp3',
  },
];

function surahAudioUrl(reciter: Reciter, surahNumber: number): string {
  const padded = String(surahNumber).padStart(3, '0');
  return reciter.urlTemplate.replace('{surah}', padded);
}

function formatTime(ms: number): string {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

async function fetchSurahList(): Promise<Surah[]> {
  const res = await fetch(`${QURAN_API}/surah`);
  const json = await res.json();
  if (json.code !== 200) throw new Error('Failed');
  return json.data.map((s: any) => ({
    number: s.number,
    name: s.englishName,
    arabicName: s.name,
    verses: s.numberOfAyahs,
    meaning: s.englishNameTranslation,
  }));
}

async function fetchSurahAyahs(n: number, edition: string): Promise<Ayah[]> {
  const [ar, tr] = await Promise.all([
    fetch(`${QURAN_API}/surah/${n}`),
    fetch(`${QURAN_API}/surah/${n}/${edition}`),
  ]);
  const [arJ, trJ] = await Promise.all([ar.json(), tr.json()]);
  if (arJ.code !== 200) throw new Error('Failed');
  return arJ.data.ayahs.map((a: any, i: number) => ({
    number: a.number,
    numberInSurah: a.numberInSurah,
    text: a.text,
    translation: trJ.data?.ayahs?.[i]?.text ?? '',
  }));
}

function SeekBar({ progress, onSeek, trackColor }: { progress: number; onSeek: (v: number) => void; trackColor: string }) {
  const barRef = useRef<View>(null);
  const clamp = (v: number) => Math.min(1, Math.max(0, v));

  const handleTouch = (e: GestureResponderEvent) => {
    barRef.current?.measure((_x, _y, width, _h, pageX) => {
      const pos = clamp((e.nativeEvent.pageX - pageX) / width);
      onSeek(pos);
    });
  };

  return (
    <TouchableOpacity
      ref={barRef as any}
      activeOpacity={1}
      style={[seekS.track, { backgroundColor: trackColor }]}
      onLayout={() => {}}
      onPress={handleTouch}
    >
      <View style={[seekS.fill, { width: `${clamp(progress) * 100}%` }]} />
      <View style={[seekS.thumb, { left: `${clamp(progress) * 100}%` as any }]} />
    </TouchableOpacity>
  );
}

const seekS = StyleSheet.create({
  track: { flex: 1, height: 4, borderRadius: 2, justifyContent: 'center' },
  fill: { height: 4, borderRadius: 2, backgroundColor: Colors.emerald[400] },
  thumb: { position: 'absolute', width: 14, height: 14, borderRadius: 7, backgroundColor: Colors.emerald[400], marginLeft: -7, top: -5 },
});

export default function QuranScreen() {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedSurah, setSelectedSurah] = useState<Surah | null>(null);
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [ayahsLoading, setAyahsLoading] = useState(false);
  const [ayahsError, setAyahsError] = useState('');
  const [lang, setLang] = useState<LangOption>(LANG_OPTIONS[0]);
  const [langPickerVisible, setLangPickerVisible] = useState(false);
  const { createSession } = useChatStore();
  const { theme } = useTheme();

  // ── Audio state ──────────────────────────────────────────────────────────
  const soundRef = useRef<Audio.Sound | null>(null);
  const [reciter, setReciter] = useState<Reciter>(RECITERS[0]);
  const [reciterPickerVisible, setReciterPickerVisible] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [positionMs, setPositionMs] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const [audioError, setAudioError] = useState('');

  useEffect(() => {
    loadSurahs();
    // Set audio mode once on mount
    Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      allowsRecordingIOS: false,
      staysActiveInBackground: true,
      interruptionModeIOS: 1, // DoNotMix
      shouldDuckAndroid: true,
      interruptionModeAndroid: 1, // DoNotMix
      playThroughEarpieceAndroid: false,
    }).catch(() => {});
  }, []);

  // Cleanup audio when component unmounts
  useEffect(() => {
    return () => { stopAndUnload(); };
  }, []);

  const stopAndUnload = async () => {
    const sound = soundRef.current;
    soundRef.current = null; // clear ref first to prevent double-unload
    if (sound) {
      try {
        await sound.stopAsync();
      } catch {}
      try {
        await sound.unloadAsync();
      } catch {}
    }
    setIsPlaying(false);
    setPositionMs(0);
    setDurationMs(0);
    setAudioError('');
  };

  const handlePlayPause = async () => {
    if (!selectedSurah) return;

    // First load
    if (!soundRef.current) {
      setAudioLoading(true);
      setAudioError('');
      try {
        const url = surahAudioUrl(reciter, selectedSurah.number);
        const { sound } = await Audio.Sound.createAsync(
          { uri: url },
          { shouldPlay: true, progressUpdateIntervalMillis: 500 },
          (status: AVPlaybackStatus) => {
            if (!status.isLoaded) {
              if (status.error) {
                setAudioError(`Playback error: ${status.error}`);
                setIsPlaying(false);
              }
              return;
            }
            setIsPlaying(status.isPlaying);
            setPositionMs(status.positionMillis);
            if (status.durationMillis) setDurationMs(status.durationMillis);
            if (status.didJustFinish) {
              setIsPlaying(false);
              setPositionMs(0);
            }
          },
        );
        soundRef.current = sound;
        setIsPlaying(true);
      } catch (e: any) {
        setAudioError('Could not load audio. Check your connection.');
        soundRef.current = null;
      } finally {
        setAudioLoading(false);
      }
      return;
    }

    // Toggle play/pause
    try {
      if (isPlaying) {
        await soundRef.current.pauseAsync();
      } else {
        await soundRef.current.playAsync();
      }
    } catch {
      // Sound may have been unloaded; reset so next tap reloads
      soundRef.current = null;
      setIsPlaying(false);
    }
  };

  const handleSeek = async (value: number) => {
    if (soundRef.current && durationMs > 0) {
      await soundRef.current.setPositionAsync(value * durationMs);
    }
  };

  const handleReciterChange = async (r: Reciter) => {
    setReciter(r);
    setReciterPickerVisible(false);
    await stopAndUnload();
  };

  const handleCloseModal = async () => {
    await stopAndUnload();
    setSelectedSurah(null);
  };

  const loadSurahs = async () => {
    setLoading(true); setError('');
    try { setSurahs(await fetchSurahList()); }
    catch { setError('Could not load Quran. Check your connection.'); }
    finally { setLoading(false); }
  };

  const openSurah = useCallback(async (surah: Surah, edition?: string) => {
    const ed = edition ?? lang.edition;
    setSelectedSurah(surah); setAyahs([]); setAyahsError(''); setAyahsLoading(true);
    try { setAyahs(await fetchSurahAyahs(surah.number, ed)); }
    catch { setAyahsError('Could not load ayahs. Check your connection.'); }
    finally { setAyahsLoading(false); }
  }, [lang]);

  const handleLangChange = (option: LangOption) => {
    setLang(option);
    setLangPickerVisible(false);
    // Reload ayahs in new language if a surah is open
    if (selectedSurah) {
      openSurah(selectedSurah, option.edition);
    }
  };

  const handleAskAI = async (surah: Surah) => {
    await handleCloseModal();
    const session = await createSession(`Tafsir of ${surah.name}`);
    router.push(`/chat/${session.id}?initialMessage=${encodeURIComponent(`Explain the meaning and tafsir of Surah ${surah.name} (${surah.arabicName})`)}`);
  };

  const filtered = surahs.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.arabicName.includes(search) ||
    s.meaning.toLowerCase().includes(search.toLowerCase()) ||
    String(s.number).includes(search)
  );

  const renderSurah = ({ item }: { item: Surah }) => (
    <TouchableOpacity
      style={[s.surahCard, { backgroundColor: theme.card, borderColor: theme.border }]}
      onPress={() => openSurah(item)}
      activeOpacity={0.8}
    >
      <View style={s.surahNumber}>
        <Text style={s.surahNumberText}>{item.number}</Text>
      </View>
      <View style={s.surahInfo}>
        <Text style={[s.surahName, { color: theme.textPrimary }]}>{item.name}</Text>
        <Text style={[s.surahMeaning, { color: theme.textMuted }]}>{item.meaning} · {item.verses} verses</Text>
      </View>
      <Text style={s.surahArabic}>{item.arabicName}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[s.container, { backgroundColor: theme.bg }]}>
      {/* Header */}
      <View style={s.header}>
        <View style={s.headerRow}>
          <View style={{ flex: 1 }} />
          <View style={s.headerCenter}>
            <Text style={s.title}>القرآن الكريم</Text>
            <Text style={[s.subtitle, { color: theme.textMuted }]}>The Holy Quran</Text>
          </View>
          {/* Language Picker Button */}
          <TouchableOpacity
            style={[s.langBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
            onPress={() => setLangPickerVisible(true)}
          >
            <Text style={s.langFlag}>{lang.flag}</Text>
            <Text style={[s.langBtnLabel, { color: theme.textSecondary }]}>{lang.code.toUpperCase()}</Text>
            <Ionicons name="chevron-down" size={12} color={theme.textMuted} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search */}
      <View style={[s.searchContainer, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Ionicons name="search" size={16} color={theme.textMuted} />
        <TextInput
          style={[s.searchInput, { color: theme.textPrimary }]}
          value={search}
          onChangeText={setSearch}
          placeholder="Search surahs…"
          placeholderTextColor={theme.textMuted}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={16} color={theme.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View style={s.centered}>
          <ActivityIndicator color={Colors.emerald[400]} size="large" />
          <Text style={[s.loadingText, { color: theme.textMuted }]}>Loading Quran…</Text>
        </View>
      ) : error ? (
        <View style={s.centered}>
          <Ionicons name="wifi-outline" size={40} color={theme.textMuted} />
          <Text style={[s.errorText, { color: theme.textMuted }]}>{error}</Text>
          <TouchableOpacity style={s.retryBtn} onPress={loadSurahs}>
            <Text style={s.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.number)}
          renderItem={renderSurah}
          contentContainerStyle={s.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={s.centered}>
              <Text style={[s.loadingText, { color: theme.textMuted }]}>No surahs found for "{search}"</Text>
            </View>
          }
        />
      )}

      {/* Language Picker Modal */}
      <Modal
        visible={langPickerVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setLangPickerVisible(false)}
      >
        <TouchableOpacity
          style={s.langOverlay}
          activeOpacity={1}
          onPress={() => setLangPickerVisible(false)}
        >
          <View style={[s.langSheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[s.langSheetTitle, { color: theme.textPrimary }]}>Translation Language</Text>
            {LANG_OPTIONS.map((opt) => {
              const active = opt.code === lang.code;
              return (
                <TouchableOpacity
                  key={opt.code}
                  style={[
                    s.langOption,
                    {
                      backgroundColor: active ? 'rgba(16,185,129,0.12)' : theme.card,
                      borderColor: active ? Colors.emerald[600] : theme.border,
                    },
                  ]}
                  onPress={() => handleLangChange(opt)}
                  activeOpacity={0.8}
                >
                  <Text style={s.langOptionFlag}>{opt.flag}</Text>
                  <Text style={[s.langOptionLabel, { color: active ? Colors.emerald[400] : theme.textPrimary }]}>
                    {opt.label}
                  </Text>
                  {active && <Ionicons name="checkmark-circle" size={18} color={Colors.emerald[400]} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Surah Detail Modal */}
      <Modal
        visible={!!selectedSurah}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handleCloseModal}
      >
        {selectedSurah && (
          <View style={[s.modal, { backgroundColor: theme.bg }]}>
            <View style={[s.modalHeader, { borderBottomColor: theme.border }]}>
              <TouchableOpacity
                onPress={handleCloseModal}
                style={[s.modalCloseBtn, { backgroundColor: theme.card }]}
              >
                <Ionicons name="close" size={18} color={theme.textMuted} />
              </TouchableOpacity>
              <View style={s.modalTitleArea}>
                <Text style={s.modalArabicTitle}>{selectedSurah.arabicName}</Text>
                <Text style={[s.modalTitle, { color: theme.textPrimary }]}>{selectedSurah.name}</Text>
                <Text style={[s.modalSubtitle, { color: theme.textMuted }]}>
                  {selectedSurah.meaning} · {selectedSurah.verses} verses
                </Text>
              </View>
              <View style={s.modalActions}>
                {/* Language toggle inside modal */}
                <TouchableOpacity
                  style={[s.modalLangBtn, { backgroundColor: theme.elevated, borderColor: theme.border }]}
                  onPress={() => setLangPickerVisible(true)}
                >
                  <Text style={s.langFlag}>{lang.flag}</Text>
                  <Text style={[s.langBtnLabel, { color: theme.textSecondary }]}>{lang.code.toUpperCase()}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.aiBtn, { backgroundColor: theme.elevated, borderColor: Colors.emerald[700] }]}
                  onPress={() => handleAskAI(selectedSurah)}
                >
                  <Ionicons name="sparkles" size={14} color={Colors.emerald[400]} />
                  <Text style={s.aiBtnText}>AI</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* ── Audio Player ─────────────────────────────────────────── */}
            <View style={[s.audioPlayer, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
              {/* Reciter selector */}
              <TouchableOpacity
                style={[s.reciterBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
                onPress={() => setReciterPickerVisible(true)}
              >
                <Ionicons name="mic-outline" size={14} color={Colors.emerald[400]} />
                <Text style={[s.reciterBtnText, { color: theme.textSecondary }]} numberOfLines={1}>
                  {reciter.name.split(' ').slice(0, 2).join(' ')}
                </Text>
                <Ionicons name="chevron-down" size={12} color={theme.textMuted} />
              </TouchableOpacity>

              {/* Controls row */}
              <View style={s.audioControls}>
                <Text style={[s.audioTime, { color: theme.textMuted }]}>{formatTime(positionMs)}</Text>
                <SeekBar
                  progress={durationMs > 0 ? positionMs / durationMs : 0}
                  onSeek={handleSeek}
                  trackColor={theme.border}
                />
                <Text style={[s.audioTime, { color: theme.textMuted }]}>{formatTime(durationMs)}</Text>
              </View>

              {/* Play / Pause */}
              <TouchableOpacity
                style={[s.playBtn, { backgroundColor: Colors.emerald[600] }]}
                onPress={handlePlayPause}
                disabled={audioLoading}
              >
                {audioLoading
                  ? <ActivityIndicator size="small" color="#fff" />
                  : <Ionicons name={isPlaying ? 'pause' : 'play'} size={20} color="#fff" />
                }
              </TouchableOpacity>

              {audioError ? (
                <Text style={s.audioError}>{audioError}</Text>
              ) : null}
            </View>

            {/* Reciter Picker Modal */}
            <Modal
              visible={reciterPickerVisible}
              animationType="fade"
              transparent
              onRequestClose={() => setReciterPickerVisible(false)}
            >
              <TouchableOpacity
                style={s.langOverlay}
                activeOpacity={1}
                onPress={() => setReciterPickerVisible(false)}
              >
                <View style={[s.langSheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                  <Text style={[s.langSheetTitle, { color: theme.textPrimary }]}>Choose Reciter</Text>
                  {RECITERS.map((r) => {
                    const active = r.id === reciter.id;
                    return (
                      <TouchableOpacity
                        key={r.id}
                        style={[s.langOption, { backgroundColor: active ? 'rgba(16,185,129,0.12)' : theme.card, borderColor: active ? Colors.emerald[600] : theme.border }]}
                        onPress={() => handleReciterChange(r)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="mic" size={18} color={active ? Colors.emerald[400] : theme.textMuted} />
                        <View style={{ flex: 1 }}>
                          <Text style={[s.langOptionLabel, { color: active ? Colors.emerald[400] : theme.textPrimary }]}>{r.name}</Text>
                          <Text style={[s.reciterArabic, { color: theme.textMuted }]}>{r.arabicName}</Text>
                        </View>
                        {active && <Ionicons name="checkmark-circle" size={18} color={Colors.emerald[400]} />}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </TouchableOpacity>
            </Modal>

            {ayahsLoading ? (
              <View style={s.centered}>
                <ActivityIndicator color={Colors.emerald[400]} size="large" />
                <Text style={[s.loadingText, { color: theme.textMuted }]}>Loading ayahs…</Text>
              </View>
            ) : ayahsError ? (
              <View style={s.centered}>
                <Ionicons name="wifi-outline" size={40} color={theme.textMuted} />
                <Text style={[s.errorText, { color: theme.textMuted }]}>{ayahsError}</Text>
                <TouchableOpacity style={s.retryBtn} onPress={() => openSurah(selectedSurah)}>
                  <Text style={s.retryText}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <ScrollView style={s.ayahList} showsVerticalScrollIndicator={false}>
                {selectedSurah.number !== 9 && (
                  <Text style={s.bismillah}>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</Text>
                )}
                {ayahs.map((ayah) => (
                  <View key={ayah.number} style={[s.ayahCard, { borderBottomColor: theme.border }]}>
                    <View style={[s.ayahBadge, { backgroundColor: theme.elevated, borderColor: theme.borderLight }]}>
                      <Text style={[s.ayahBadgeText, { color: theme.textMuted }]}>{ayah.numberInSurah}</Text>
                    </View>
                    <Text style={[s.ayahArabic, { color: theme.textPrimary }]}>{ayah.text}</Text>
                    {ayah.translation ? (
                      <Text style={[s.ayahTranslation, { color: theme.textSecondary }]}>{ayah.translation}</Text>
                    ) : null}
                  </View>
                ))}
                <View style={{ height: 40 }} />
              </ScrollView>
            )}
          </View>
        )}
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: Spacing.base, paddingBottom: Spacing.md, paddingHorizontal: Spacing.xl },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  headerCenter: { flex: 2, alignItems: 'center' },
  title: { fontSize: 28, color: Colors.gold[300], lineHeight: 44 },
  subtitle: { fontSize: Typography.sm },
  langBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end',
    gap: 4, borderRadius: BorderRadius.lg, paddingHorizontal: Spacing.sm,
    paddingVertical: 6, borderWidth: 1, alignSelf: 'center',
  },
  langFlag: { fontSize: 14 },
  langBtnLabel: { fontSize: Typography.xs, fontWeight: '700' },
  searchContainer: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: Spacing.xl, marginBottom: Spacing.base,
    borderRadius: BorderRadius.lg, paddingHorizontal: Spacing.md,
    borderWidth: 1, gap: Spacing.sm,
  },
  searchInput: { flex: 1, fontSize: Typography.base, paddingVertical: Spacing.md },
  list: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing['2xl'], gap: Spacing.sm },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: Spacing['4xl'], gap: Spacing.md },
  loadingText: { fontSize: Typography.base },
  errorText: { fontSize: Typography.base, textAlign: 'center', paddingHorizontal: Spacing.xl },
  retryBtn: { backgroundColor: Colors.emerald[600], borderRadius: BorderRadius.lg, paddingHorizontal: Spacing.xl, paddingVertical: Spacing.sm },
  retryText: { color: '#fff', fontWeight: '700', fontSize: Typography.base },
  surahCard: { flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.lg, padding: Spacing.md, borderWidth: 1, gap: Spacing.md },
  surahNumber: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(16,185,129,0.1)', borderWidth: 1, borderColor: Colors.emerald[700], alignItems: 'center', justifyContent: 'center' },
  surahNumberText: { fontSize: Typography.sm, color: Colors.emerald[400], fontWeight: '700' },
  surahInfo: { flex: 1 },
  surahName: { fontSize: Typography.base, fontWeight: '600' },
  surahMeaning: { fontSize: Typography.xs, marginTop: 2 },
  surahArabic: { fontSize: 18, color: Colors.gold[300] },
  // Language picker modal
  langOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: Spacing.xl },
  langSheet: { width: '100%', borderRadius: BorderRadius['2xl'], padding: Spacing.xl, borderWidth: 1, gap: Spacing.md },
  langSheetTitle: { fontSize: Typography.md, fontWeight: '700', marginBottom: Spacing.sm },
  langOption: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, borderRadius: BorderRadius.lg, padding: Spacing.md, borderWidth: 1 },
  langOptionFlag: { fontSize: 20 },
  langOptionLabel: { flex: 1, fontSize: Typography.base, fontWeight: '600' },
  // Surah modal
  modal: { flex: 1 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', padding: Spacing.xl, borderBottomWidth: 1, gap: Spacing.md },
  modalCloseBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  modalTitleArea: { flex: 1, alignItems: 'center' },
  modalArabicTitle: { fontSize: 24, color: Colors.gold[300], lineHeight: 40 },
  modalTitle: { fontSize: Typography.lg, fontWeight: '700' },
  modalSubtitle: { fontSize: Typography.xs },
  modalActions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  modalLangBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.sm, paddingVertical: Spacing.sm, borderWidth: 1 },
  aiBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderWidth: 1 },
  aiBtnText: { fontSize: Typography.sm, color: Colors.emerald[400], fontWeight: '600' },
  bismillah: { fontSize: 22, color: Colors.gold[300], textAlign: 'center', lineHeight: 40, marginBottom: Spacing.xl, paddingHorizontal: Spacing.xl },
  ayahList: { flex: 1, padding: Spacing.xl },
  ayahCard: { marginBottom: Spacing.xl, gap: Spacing.md, paddingBottom: Spacing.xl, borderBottomWidth: 1 },
  ayahBadge: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  ayahBadgeText: { fontSize: Typography.xs, fontWeight: '600' },
  ayahArabic: { fontSize: 24, textAlign: 'right', lineHeight: 44 },
  ayahTranslation: { fontSize: Typography.sm, lineHeight: 22, fontStyle: 'italic' },
  // Audio player
  audioPlayer: { paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, borderBottomWidth: 1, gap: Spacing.sm },
  reciterBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: BorderRadius.lg, borderWidth: 1, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, alignSelf: 'flex-start' },
  reciterBtnText: { fontSize: Typography.xs, fontWeight: '600', maxWidth: 160 },
  reciterArabic: { fontSize: Typography.xs, marginTop: 2 },
  audioControls: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  audioTime: { fontSize: Typography.xs, minWidth: 36, textAlign: 'center' },
  playBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  audioError: { fontSize: Typography.xs, color: Colors.error, textAlign: 'center' },
});
