import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAzanStore, AZAN_STYLES, AzanStyle } from '../../store/azanStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useTheme } from '../../hooks/useTheme';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';
import {
  requestNotificationPermission,
  schedulePrayerNotifications,
  cancelPrayerNotifications,
} from '../../lib/notifications';
import * as Location from 'expo-location';

const { width } = Dimensions.get('window');

// ── Animated mosque dome ──────────────────────────────────────────────────────
function PulsingDome({ isPlaying }: { isPlaying: boolean }) {
  const pulse = useRef(new Animated.Value(1)).current;
  const glow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isPlaying) {
      Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(pulse, { toValue: 1.08, duration: 900, useNativeDriver: true }),
            Animated.timing(glow, { toValue: 1, duration: 900, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
            Animated.timing(glow, { toValue: 0, duration: 900, useNativeDriver: true }),
          ]),
        ]),
      ).start();
    } else {
      pulse.stopAnimation();
      glow.stopAnimation();
      Animated.parallel([
        Animated.timing(pulse, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start();
    }
  }, [isPlaying]);

  const glowOpacity = glow.interpolate({ inputRange: [0, 1], outputRange: [0.15, 0.45] });

  return (
    <View style={dome.container}>
      {/* Outer glow ring */}
      <Animated.View style={[dome.glowRing, { opacity: glowOpacity }]} />
      <Animated.View style={[dome.glowRing2, { opacity: glowOpacity }]} />
      {/* Dome */}
      <Animated.View style={[dome.circle, { transform: [{ scale: pulse }] }]}>
        <Text style={dome.emoji}>🕌</Text>
      </Animated.View>
    </View>
  );
}

const dome = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', width: 160, height: 160 },
  glowRing: { position: 'absolute', width: 160, height: 160, borderRadius: 80, backgroundColor: Colors.emerald[500] },
  glowRing2: { position: 'absolute', width: 130, height: 130, borderRadius: 65, backgroundColor: Colors.emerald[400] },
  circle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: 'rgba(16,185,129,0.15)',
    borderWidth: 2, borderColor: Colors.emerald[600],
    alignItems: 'center', justifyContent: 'center',
  },
  emoji: { fontSize: 48 },
});

// ── Progress bar ──────────────────────────────────────────────────────────────
function ProgressBar({ progress, duration, position, onSeek }: {
  progress: number; duration: number; position: number; onSeek: (ms: number) => void;
}) {
  const { theme } = useTheme();
  const formatMs = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    return `${m}:${String(s % 60).padStart(2, '0')}`;
  };

  return (
    <View style={pb.container}>
      <View style={[pb.track, { backgroundColor: theme.elevated }]}>
        <View style={[pb.fill, { width: `${Math.min(progress * 100, 100)}%` }]} />
        <View style={[pb.thumb, { left: `${Math.min(progress * 100, 100)}%` as any }]} />
      </View>
      <View style={pb.times}>
        <Text style={[pb.time, { color: theme.textMuted }]}>{formatMs(position)}</Text>
        <Text style={[pb.time, { color: theme.textMuted }]}>{formatMs(duration)}</Text>
      </View>
    </View>
  );
}

const pb = StyleSheet.create({
  container: { width: '100%', gap: 6 },
  track: { height: 4, borderRadius: 2, overflow: 'visible', position: 'relative' },
  fill: { height: 4, borderRadius: 2, backgroundColor: Colors.emerald[500] },
  thumb: { position: 'absolute', top: -5, width: 14, height: 14, borderRadius: 7, backgroundColor: Colors.emerald[400], marginLeft: -7 },
  times: { flexDirection: 'row', justifyContent: 'space-between' },
  time: { fontSize: Typography.xs },
});

// ── Main Screen ───────────────────────────────────────────────────────────────
export default function AzanScreen() {
  const { theme, isDark } = useTheme();
  const { settings, updateSettings } = useSettingsStore();
  const {
    isPlaying, isLoading, currentStyle, progress, duration, position, error,
    selectedStyle, playAzan, pauseAzan, stopAzan, seekTo, setStyle, loadPreferences, cleanup,
    getNextPrayerCountdown,
  } = useAzanStore();

  const azanEnabled = settings.azan_notifications && settings.notifications_enabled;
  const autoAzanEnabled = settings.auto_azan ?? false;

  // ── Location coords for auto-azan countdown ───────────────────────────────
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [countdown, setCountdown] = useState<{ name: string; label: string } | null>(null);
  const autoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Format ms into hh:mm:ss
  const formatCountdown = (ms: number) => {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
    return `${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
  };

  // Schedule the auto-play timer for the next prayer
  const scheduleAutoAzan = useCallback((lat: number, lng: number) => {
    // Clear any existing timers
    if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);

    const next = getNextPrayerCountdown(lat, lng);
    if (!next) return;

    // Live countdown ticker
    let remaining = next.msUntil;
    setCountdown({ name: next.name, label: formatCountdown(remaining) });

    countdownIntervalRef.current = setInterval(() => {
      remaining -= 1000;
      if (remaining <= 0) {
        clearInterval(countdownIntervalRef.current!);
        setCountdown(null);
      } else {
        setCountdown({ name: next.name, label: formatCountdown(remaining) });
      }
    }, 1000);

    // Fire azan at prayer time
    autoTimerRef.current = setTimeout(async () => {
      clearInterval(countdownIntervalRef.current!);
      setCountdown(null);
      await playAzan();
      // Re-schedule for the next prayer after this one fires
      setTimeout(() => scheduleAutoAzan(lat, lng), 2000);
    }, next.msUntil);
  }, [getNextPrayerCountdown, playAzan]);

  // Load location + start auto-azan if enabled
  useEffect(() => {
    let mounted = true;
    const init = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          if (mounted) setCoords({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
        } else {
          if (mounted) setCoords({ latitude: 21.3891, longitude: 39.8579 }); // Mecca default
        }
      } catch {
        if (mounted) setCoords({ latitude: 21.3891, longitude: 39.8579 });
      }
    };
    init();
    return () => { mounted = false; };
  }, []);

  // Start/stop auto-azan timer when toggle or coords change
  useEffect(() => {
    if (autoAzanEnabled && coords) {
      scheduleAutoAzan(coords.latitude, coords.longitude);
    } else {
      if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
      setCountdown(null);
    }
    return () => {
      if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };
  }, [autoAzanEnabled, coords]);

  useEffect(() => {
    loadPreferences();
    return () => { cleanup(); };
  }, []);

  const handlePlay = async (style?: AzanStyle) => {
    const target = style ?? selectedStyle;
    if (isPlaying && currentStyle === target) {
      await pauseAzan();
    } else {
      await playAzan(target);
    }
  };

  const handleStop = async () => { await stopAzan(); };

  const handleToggleNotifications = async () => {
    if (azanEnabled) {
      await cancelPrayerNotifications();
      await updateSettings({ azan_notifications: false });
      Alert.alert('Azan Alerts Off', 'Prayer time notifications have been disabled.');
    } else {
      const granted = await requestNotificationPermission();
      if (!granted) {
        Alert.alert(
          'Permission Required',
          'Please enable notifications for Falak in your device Settings to receive Azan alerts.',
        );
        return;
      }
      await updateSettings({ azan_notifications: true, notifications_enabled: true });
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          await schedulePrayerNotifications({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
        } else {
          await schedulePrayerNotifications({ latitude: 21.3891, longitude: 39.8579 });
        }
        Alert.alert('Azan Alerts On ✓', 'You will be notified at each of the 5 daily prayer times for the next 7 days.');
      } catch {
        await schedulePrayerNotifications({ latitude: 21.3891, longitude: 39.8579 });
        Alert.alert('Azan Alerts On ✓', 'Notifications scheduled using default location (Mecca).');
      }
    }
  };

  const handleToggleAutoAzan = async () => {
    const next = !autoAzanEnabled;
    await updateSettings({ auto_azan: next });
    if (next) {
      Alert.alert(
        'Automatic Azan On ✓',
        'The Azan will play automatically through your device speaker at each of the 5 daily prayer times.',
      );
    } else {
      // Stop any playing azan when turning off
      if (isPlaying) await stopAzan();
      Alert.alert('Automatic Azan Off', 'The Azan will no longer play automatically.');
    }
  };

  const currentInfo = AZAN_STYLES.find((a) => a.id === (isPlaying ? currentStyle : selectedStyle))!;

  return (
    <SafeAreaView style={[s.container, { backgroundColor: theme.bg }]}>
      {/* Ambient glow */}
      <View style={[s.ambientGlow, { opacity: isDark ? 1 : 0 }]} />

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <View style={s.header}>
          <View>
            <Text style={[s.title, { color: theme.textPrimary }]}>Azan</Text>
            <Text style={[s.subtitle, { color: theme.textMuted }]}>الأذان • The Call to Prayer</Text>
          </View>
          <View style={[s.headerBadge, { backgroundColor: azanEnabled ? 'rgba(16,185,129,0.15)' : theme.card, borderColor: azanEnabled ? Colors.emerald[600] : theme.border }]}>
            <Ionicons
              name={azanEnabled ? 'notifications' : 'notifications-off-outline'}
              size={14}
              color={azanEnabled ? Colors.emerald[400] : theme.textMuted}
            />
            <Text style={[s.headerBadgeText, { color: azanEnabled ? Colors.emerald[400] : theme.textMuted }]}>
              {azanEnabled ? 'Alerts On' : 'Alerts Off'}
            </Text>
          </View>
        </View>

        {/* ── Arabic Azan Text ────────────────────────────────────────────── */}
        <View style={[s.azanTextCard, { backgroundColor: 'rgba(16,185,129,0.06)', borderColor: 'rgba(16,185,129,0.15)' }]}>
          <Text style={s.azanArabic}>اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ</Text>
          <Text style={[s.azanTranslit, { color: theme.textMuted }]}>Allahu Akbar, Allahu Akbar</Text>
          <View style={s.azanDivider} />
          <Text style={s.azanArabic}>أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ</Text>
          <Text style={[s.azanTranslit, { color: theme.textMuted }]}>Ash-hadu an la ilaha illallah</Text>
          <View style={s.azanDivider} />
          <Text style={s.azanArabic}>حَيَّ عَلَى الصَّلَاةِ</Text>
          <Text style={[s.azanTranslit, { color: theme.textMuted }]}>Hayya 'ala as-salah</Text>
        </View>

        {/* ── Player ─────────────────────────────────────────────────────── */}
        <View style={[s.playerCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          {/* Dome animation */}
          <View style={s.domeRow}>
            <PulsingDome isPlaying={isPlaying} />
          </View>

          {/* Now playing info */}
          <View style={s.nowPlaying}>
            <Text style={[s.nowLabel, { color: theme.textMuted }]}>
              {isPlaying ? 'NOW PLAYING' : 'SELECTED'}
            </Text>
            <Text style={[s.nowStyle, { color: theme.textPrimary }]}>{currentInfo.label} Azan</Text>
            <Text style={[s.nowMuezzin, { color: theme.textMuted }]}>{currentInfo.muezzin}</Text>
          </View>

          {/* Error */}
          {error && (
            <View style={[s.errorBox, { backgroundColor: 'rgba(239,68,68,0.1)', borderColor: 'rgba(239,68,68,0.3)' }]}>
              <Ionicons name="warning-outline" size={14} color="#ef4444" />
              <Text style={s.errorText}>{error}</Text>
            </View>
          )}

          {/* Progress */}
          {(isPlaying || position > 0) && duration > 0 && (
            <View style={s.progressRow}>
              <ProgressBar progress={progress} duration={duration} position={position} onSeek={seekTo} />
            </View>
          )}

          {/* Controls */}
          <View style={s.controls}>
            <TouchableOpacity
              style={[s.stopBtn, { backgroundColor: theme.elevated, borderColor: theme.border }]}
              onPress={handleStop}
              disabled={!isPlaying && position === 0}
              activeOpacity={0.7}
            >
              <Ionicons name="stop" size={20} color={isPlaying ? theme.textSecondary : theme.textMuted} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[s.playBtn, { backgroundColor: isPlaying ? Colors.emerald[600] : Colors.emerald[500] }]}
              onPress={() => handlePlay()}
              disabled={isLoading}
              activeOpacity={0.8}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Ionicons name={isPlaying ? 'pause' : 'play'} size={28} color="#fff" />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[s.stopBtn, { backgroundColor: theme.elevated, borderColor: theme.border }]}
              onPress={() => {
                const idx = AZAN_STYLES.findIndex((a) => a.id === selectedStyle);
                const next = AZAN_STYLES[(idx + 1) % AZAN_STYLES.length];
                setStyle(next.id);
              }}
              activeOpacity={0.7}
            >
              <Ionicons name="shuffle" size={18} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Style Selector ──────────────────────────────────────────────── */}
        <View style={s.section}>
          <Text style={[s.sectionTitle, { color: theme.textPrimary }]}>Choose Azan Style</Text>
          <View style={s.stylesGrid}>
            {AZAN_STYLES.map((style) => {
              const isSelected = selectedStyle === style.id;
              const isCurrentlyPlaying = isPlaying && currentStyle === style.id;
              return (
                <TouchableOpacity
                  key={style.id}
                  style={[
                    s.styleCard,
                    {
                      backgroundColor: isSelected ? `${style.color}18` : theme.card,
                      borderColor: isSelected ? style.color : theme.border,
                    },
                  ]}
                  onPress={() => {
                    setStyle(style.id);
                    handlePlay(style.id);
                  }}
                  activeOpacity={0.8}
                >
                  <View style={[s.styleIconBox, { backgroundColor: `${style.color}22` }]}>
                    {isCurrentlyPlaying ? (
                      <ActivityIndicator size="small" color={style.color} />
                    ) : (
                      <Ionicons
                        name={isSelected ? 'volume-high' : 'volume-medium-outline'}
                        size={20}
                        color={isSelected ? style.color : theme.textMuted}
                      />
                    )}
                  </View>
                  <Text style={[s.styleLabel, { color: isSelected ? style.color : theme.textPrimary }]}>
                    {style.label}
                  </Text>
                  <Text style={[s.styleMuezzin, { color: theme.textMuted }]} numberOfLines={1}>
                    {style.muezzin}
                  </Text>
                  {isSelected && (
                    <View style={[s.selectedDot, { backgroundColor: style.color }]} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* ── Notification Toggle ─────────────────────────────────────────── */}
        <View style={s.section}>
          <Text style={[s.sectionTitle, { color: theme.textPrimary }]}>Prayer Alerts</Text>

          {/* Azan Notifications toggle */}
          <TouchableOpacity
            style={[
              s.notifCard,
              {
                backgroundColor: azanEnabled ? 'rgba(16,185,129,0.08)' : theme.card,
                borderColor: azanEnabled ? Colors.emerald[600] : theme.border,
              },
            ]}
            onPress={handleToggleNotifications}
            activeOpacity={0.8}
          >
            <View style={[s.notifIconBox, { backgroundColor: azanEnabled ? 'rgba(16,185,129,0.15)' : 'rgba(16,185,129,0.08)' }]}>
              <Ionicons
                name={azanEnabled ? 'notifications' : 'notifications-outline'}
                size={22}
                color={azanEnabled ? Colors.emerald[400] : theme.textMuted}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.notifTitle, { color: azanEnabled ? Colors.emerald[400] : theme.textPrimary }]}>
                Azan Notifications
              </Text>
              <Text style={[s.notifSub, { color: theme.textMuted }]}>
                {azanEnabled
                  ? 'Alerts scheduled for all 5 daily prayers'
                  : 'Get notified at each prayer time'}
              </Text>
            </View>
            <View style={[s.toggle, { backgroundColor: azanEnabled ? Colors.emerald[500] : theme.elevated }]}>
              <View style={[s.toggleThumb, { transform: [{ translateX: azanEnabled ? 18 : 2 }] }]} />
            </View>
          </TouchableOpacity>

          {/* ── Automatic Azan toggle ──────────────────────────────────────── */}
          <TouchableOpacity
            style={[
              s.notifCard,
              {
                backgroundColor: autoAzanEnabled ? 'rgba(167,139,250,0.08)' : theme.card,
                borderColor: autoAzanEnabled ? '#a78bfa' : theme.border,
                marginTop: Spacing.sm,
              },
            ]}
            onPress={handleToggleAutoAzan}
            activeOpacity={0.8}
          >
            <View style={[s.notifIconBox, { backgroundColor: autoAzanEnabled ? 'rgba(167,139,250,0.18)' : 'rgba(167,139,250,0.08)' }]}>
              <Ionicons
                name={autoAzanEnabled ? 'volume-high' : 'volume-medium-outline'}
                size={22}
                color={autoAzanEnabled ? '#a78bfa' : theme.textMuted}
              />
            </View>
            <View style={{ flex: 1 }}>
              <View style={s.autoAzanTitleRow}>
                <Text style={[s.notifTitle, { color: autoAzanEnabled ? '#a78bfa' : theme.textPrimary }]}>
                  Automatic Azan
                </Text>
                {autoAzanEnabled && (
                  <View style={s.liveDot}>
                    <View style={s.liveDotInner} />
                    <Text style={s.liveText}>LIVE</Text>
                  </View>
                )}
              </View>
              <Text style={[s.notifSub, { color: theme.textMuted }]}>
                {autoAzanEnabled
                  ? 'Azan plays automatically at prayer times'
                  : 'Auto-play Azan audio at each prayer time'}
              </Text>
              {/* Countdown display */}
              {autoAzanEnabled && countdown && (
                <View style={s.countdownRow}>
                  <Ionicons name="time-outline" size={12} color="#a78bfa" />
                  <Text style={s.countdownText}>
                    {countdown.name} in {countdown.label}
                  </Text>
                </View>
              )}
            </View>
            <View style={[s.toggle, { backgroundColor: autoAzanEnabled ? '#a78bfa' : theme.elevated }]}>
              <View style={[s.toggleThumb, { transform: [{ translateX: autoAzanEnabled ? 18 : 2 }] }]} />
            </View>
          </TouchableOpacity>

          {/* Info card */}
          <View style={[s.infoCard, { backgroundColor: theme.card, borderColor: theme.border, marginTop: Spacing.sm }]}>
            <View style={s.infoRow}>
              <Ionicons name="information-circle-outline" size={16} color={Colors.gold[400]} />
              <Text style={[s.infoText, { color: theme.textSecondary }]}>
                Notifications use GPS for accurate prayer times (next 7 days).
                Automatic Azan plays audio through your speaker — keep the app open or in background.
              </Text>
            </View>
          </View>
        </View>

        {/* ── Azan Meaning ────────────────────────────────────────────────── */}
        <View style={s.section}>
          <Text style={[s.sectionTitle, { color: theme.textPrimary }]}>The Meaning of Azan</Text>
          <View style={[s.meaningCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            {[
              { arabic: 'اللَّهُ أَكْبَرُ', en: 'Allah is the Greatest', count: '×4' },
              { arabic: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ', en: 'I bear witness there is no god but Allah', count: '×2' },
              { arabic: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ', en: 'I bear witness Muhammad is His messenger', count: '×2' },
              { arabic: 'حَيَّ عَلَى الصَّلَاةِ', en: 'Come to prayer', count: '×2' },
              { arabic: 'حَيَّ عَلَى الْفَلَاحِ', en: 'Come to success', count: '×2' },
              { arabic: 'اللَّهُ أَكْبَرُ', en: 'Allah is the Greatest', count: '×2' },
              { arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ', en: 'There is no god but Allah', count: '×1' },
            ].map((line, i) => (
              <View key={i} style={[s.meaningRow, i > 0 && { borderTopWidth: 1, borderTopColor: theme.border }]}>
                <View style={{ flex: 1 }}>
                  <Text style={s.meaningArabic}>{line.arabic}</Text>
                  <Text style={[s.meaningEn, { color: theme.textMuted }]}>{line.en}</Text>
                </View>
                <View style={[s.countBadge, { backgroundColor: 'rgba(16,185,129,0.1)' }]}>
                  <Text style={s.countText}>{line.count}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: Spacing['3xl'] }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  ambientGlow: { position: 'absolute', top: 0, left: 0, right: 0, height: 350, backgroundColor: 'rgba(16,185,129,0.04)' },

  // Header
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.xl, paddingTop: Spacing.base, paddingBottom: Spacing.md },
  title: { fontSize: Typography['2xl'], fontWeight: '800' },
  subtitle: { fontSize: Typography.sm, marginTop: 2 },
  headerBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: BorderRadius.full, paddingHorizontal: Spacing.md, paddingVertical: 6, borderWidth: 1 },
  headerBadgeText: { fontSize: Typography.xs, fontWeight: '700' },

  // Azan text card
  azanTextCard: { marginHorizontal: Spacing.xl, borderRadius: BorderRadius['2xl'], padding: Spacing.xl, borderWidth: 1, marginBottom: Spacing.xl, alignItems: 'center', gap: Spacing.sm },
  azanArabic: { fontSize: Typography.arabicBase, color: Colors.gold[300], textAlign: 'center', lineHeight: 38 },
  azanTranslit: { fontSize: Typography.xs, textAlign: 'center', fontStyle: 'italic' },
  azanDivider: { width: 32, height: 1, backgroundColor: 'rgba(16,185,129,0.2)' },

  // Player card
  playerCard: { marginHorizontal: Spacing.xl, borderRadius: BorderRadius['2xl'], padding: Spacing.xl, borderWidth: 1, marginBottom: Spacing.xl, alignItems: 'center', gap: Spacing.lg },
  domeRow: { alignItems: 'center', paddingVertical: Spacing.sm },
  nowPlaying: { alignItems: 'center', gap: 4 },
  nowLabel: { fontSize: Typography.xs, fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase' },
  nowStyle: { fontSize: Typography.xl, fontWeight: '800' },
  nowMuezzin: { fontSize: Typography.sm },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: BorderRadius.lg, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderWidth: 1, alignSelf: 'stretch' },
  errorText: { fontSize: Typography.xs, color: '#ef4444', flex: 1 },
  progressRow: { width: '100%', paddingHorizontal: Spacing.sm },
  controls: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xl },
  playBtn: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  stopBtn: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },

  // Sections
  section: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.xl },
  sectionTitle: { fontSize: Typography.md, fontWeight: '800', marginBottom: Spacing.md },

  // Style selector
  stylesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  styleCard: {
    width: (width - Spacing.xl * 2 - Spacing.sm) / 2,
    borderRadius: BorderRadius.xl, padding: Spacing.md,
    borderWidth: 1, gap: Spacing.xs, position: 'relative',
  },
  styleIconBox: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  styleLabel: { fontSize: Typography.base, fontWeight: '700' },
  styleMuezzin: { fontSize: Typography.xs },
  selectedDot: { position: 'absolute', top: 10, right: 10, width: 8, height: 8, borderRadius: 4 },

  // Notification card
  notifCard: { flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.xl, padding: Spacing.md, borderWidth: 1, gap: Spacing.md, marginBottom: Spacing.sm },
  notifIconBox: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  notifTitle: { fontSize: Typography.base, fontWeight: '600' },
  notifSub: { fontSize: Typography.xs, marginTop: 2 },
  toggle: { width: 44, height: 26, borderRadius: 13, justifyContent: 'center' },
  toggleThumb: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff' },

  // Info card
  infoCard: { borderRadius: BorderRadius.xl, padding: Spacing.md, borderWidth: 1 },
  infoRow: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'flex-start' },
  infoText: { fontSize: Typography.xs, lineHeight: 18, flex: 1 },

  // Auto-azan extras
  autoAzanTitleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  liveDot: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(167,139,250,0.15)', borderRadius: BorderRadius.full, paddingHorizontal: 6, paddingVertical: 2 },
  liveDotInner: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#a78bfa' },
  liveText: { fontSize: 9, color: '#a78bfa', fontWeight: '800', letterSpacing: 0.8 },
  countdownRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  countdownText: { fontSize: Typography.xs, color: '#a78bfa', fontWeight: '600' },

  // Meaning card
  meaningCard: { borderRadius: BorderRadius['2xl'], borderWidth: 1, overflow: 'hidden' },
  meaningRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, gap: Spacing.md },
  meaningArabic: { fontSize: Typography.arabicSm, color: Colors.gold[300], lineHeight: 30 },
  meaningEn: { fontSize: Typography.xs, marginTop: 2 },
  countBadge: { borderRadius: BorderRadius.md, paddingHorizontal: Spacing.sm, paddingVertical: 4 },
  countText: { fontSize: Typography.xs, color: Colors.emerald[400], fontWeight: '700' },
});
