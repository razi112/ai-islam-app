import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { Coordinates, CalculationMethod, PrayerTimes, Qibla } from 'adhan';
import { PrayerCard } from '../../components/prayer/PrayerCard';
import { useTheme } from '../../hooks/useTheme';
import { useSettingsStore } from '../../store/settingsStore';
import { PrayerTime } from '../../types';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';
import {
  schedulePrayerNotifications,
  cancelPrayerNotifications,
  requestNotificationPermission,
} from '../../lib/notifications';

function getHijriDate(): string {
  const now = new Date();
  const jd = Math.floor((14 + 11 * (now.getFullYear() + Math.floor((1 + now.getMonth()) / 12.0) + (now.getMonth() + 1 - 1) / 12.0)) / 30) + Math.floor(275 * (now.getMonth() + 1) / 9) + now.getDate() + 1721013.5 - 0.5 * Math.sign(100 * now.getFullYear() + (now.getMonth() + 1) - 190002.5) + 0.5;
  const z = Math.floor(jd - 1948439.5) + 1;
  const a = Math.floor((z - 1) / 10631);
  const b = z - 10631 * a + 354;
  const j = Math.floor((10985 - b) / 5316) * Math.floor(50 * b / 17719) + Math.floor(b / 5670) * Math.floor(43 * b / 15238);
  const d = b - Math.floor((30 - j) / 15) * Math.floor(17719 * j / 50) - Math.floor(j / 16) * Math.floor(15238 * j / 43) + 29;
  const month = Math.floor((24 * (d - 29)) / 709);
  const day = d - Math.floor(709 * month / 24);
  const year = 30 * a + j - 30;
  const months = ['Muharram','Safar','Rabi al-Awwal','Rabi al-Thani','Jumada al-Awwal','Jumada al-Thani','Rajab',"Sha'ban",'Ramadan','Shawwal','Dhul Qadah','Dhul Hijjah'];
  return `${day} ${months[month]} ${year} AH`;
}

function formatTime(date: Date) {
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function buildPrayerTimes(lat: number, lng: number): PrayerTime[] {
  const coords = new Coordinates(lat, lng);
  const pt = new PrayerTimes(coords, new Date(), CalculationMethod.MoonsightingCommittee());
  const now = new Date();
  const entries = [
    { name: 'Fajr', date: pt.fajr },
    { name: 'Dhuhr', date: pt.dhuhr },
    { name: 'Asr', date: pt.asr },
    { name: 'Maghrib', date: pt.maghrib },
    { name: 'Isha', date: pt.isha },
  ];
  const times: PrayerTime[] = entries.map(({ name, date }) => ({ name, time: formatTime(date), isPassed: date < now, isNext: false }));
  const nextIdx = times.findIndex((p) => !p.isPassed);
  if (nextIdx !== -1) times[nextIdx].isNext = true;
  return times;
}

export default function PrayerScreen() {
  const [prayerTimes, setPrayerTimes] = useState<PrayerTime[]>([]);
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(true);
  const [qiblaAngle, setQiblaAngle] = useState(0);
  const [hasLocation, setHasLocation] = useState(false);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [togglingAzan, setTogglingAzan] = useState(false);
  const needleAnim = useRef(new Animated.Value(0)).current;
  const { theme } = useTheme();
  const { settings, updateSettings } = useSettingsStore();
  const azanEnabled = settings.azan_notifications && settings.notifications_enabled;

  useEffect(() => { loadPrayerTimes(); }, []);
  useEffect(() => { Animated.spring(needleAnim, { toValue: qiblaAngle, useNativeDriver: true, friction: 6 }).start(); }, [qiblaAngle]);

  const loadPrayerTimes = async () => {
    setLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        const defaultCoords = { latitude: 21.3891, longitude: 39.8579 };
        setPrayerTimes(buildPrayerTimes(defaultCoords.latitude, defaultCoords.longitude));
        setCoords(defaultCoords);
        setQiblaAngle(0); setLocation('Mecca, Saudi Arabia (default)'); setHasLocation(false); return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = loc.coords;
      const [geo] = await Location.reverseGeocodeAsync({ latitude, longitude });
      setPrayerTimes(buildPrayerTimes(latitude, longitude));
      setCoords({ latitude, longitude });
      setQiblaAngle(Math.round(Qibla(new Coordinates(latitude, longitude))));
      setLocation(`${geo?.city ?? ''}, ${geo?.country ?? ''}`);
      setHasLocation(true);

      // Auto-schedule if azan is enabled
      if (settings.azan_notifications && settings.notifications_enabled) {
        schedulePrayerNotifications({ latitude, longitude });
      }
    } catch {
      const defaultCoords = { latitude: 21.3891, longitude: 39.8579 };
      setPrayerTimes(buildPrayerTimes(defaultCoords.latitude, defaultCoords.longitude));
      setCoords(defaultCoords);
      setQiblaAngle(0); setLocation('Location unavailable'); setHasLocation(false);
    } finally { setLoading(false); }
  };

  const handleToggleAzan = async () => {
    setTogglingAzan(true);
    try {
      if (azanEnabled) {
        // Turn OFF
        await cancelPrayerNotifications();
        await updateSettings({ azan_notifications: false });
        Alert.alert('Azan Alerts Off', 'Prayer time notifications have been disabled.');
      } else {
        // Turn ON — request permission first
        const granted = await requestNotificationPermission();
        if (!granted) {
          Alert.alert(
            'Permission Required',
            'Please enable notifications for Falak in your device Settings to receive Azan alerts.',
            [{ text: 'OK' }],
          );
          return;
        }
        await updateSettings({ azan_notifications: true, notifications_enabled: true });
        if (coords) {
          await schedulePrayerNotifications(coords);
          Alert.alert(
            'Azan Alerts On ✓',
            'You will be notified at each of the 5 daily prayer times for the next 7 days.',
          );
        }
      }
    } finally {
      setTogglingAzan(false);
    }
  };

  const nextPrayer = prayerTimes.find((p) => p.isNext);
  const passedCount = prayerTimes.filter((p) => p.isPassed).length;
  const needleRotation = needleAnim.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] });

  return (
    <SafeAreaView style={[s.container, { backgroundColor: theme.bg }]}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <View style={s.header}>
          <View style={s.headerLeft}>
            <Text style={[s.title, { color: theme.textPrimary }]}>Prayer Times</Text>
            <View style={s.hijriRow}>
              <Ionicons name="moon" size={12} color={Colors.gold[400]} />
              <Text style={s.hijri}>{getHijriDate()}</Text>
            </View>
          </View>
          <TouchableOpacity onPress={loadPrayerTimes} style={[s.refreshBtn, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Ionicons name="refresh" size={18} color={Colors.emerald[400]} />
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={s.loading}>
            <ActivityIndicator color={Colors.emerald[400]} size="large" />
            <Text style={[s.loadingText, { color: theme.textMuted }]}>Getting prayer times…</Text>
          </View>
        ) : (
          <>
            {/* Location pill */}
            <View style={s.locationRow}>
              <View style={[s.locationPill, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Ionicons name="location" size={13} color={Colors.emerald[400]} />
                <Text style={[s.locationText, { color: theme.textSecondary }]} numberOfLines={1}>{location}</Text>
              </View>
            </View>

            {/* Progress bar */}
            <View style={s.progressOuter}>
              <View style={[s.progressTrack, { backgroundColor: theme.elevated }]}>
                <View style={[s.progressFill, { width: `${(passedCount / 5) * 100}%` }]} />
              </View>
              <Text style={[s.progressLabel, { color: theme.textMuted }]}>{passedCount}/5 prayers completed today</Text>
            </View>

            {/* Next prayer hero */}
            {nextPrayer && (
              <View style={s.nextCard}>
                <View style={s.nextCardInner}>
                  <Text style={s.nextLabel}>NEXT PRAYER</Text>
                  <Text style={s.nextName}>{nextPrayer.name}</Text>
                  <Text style={s.nextTime}>{nextPrayer.time}</Text>
                  <View style={s.nextDivider} />
                  <Text style={s.nextSub}>May Allah accept your prayers</Text>
                </View>
              </View>
            )}

            {/* Prayer list */}
            <View style={s.prayerList}>
              {prayerTimes.map((prayer) => <PrayerCard key={prayer.name} prayer={prayer} />)}
            </View>

            {/* Qibla compass */}
            <View style={[s.qiblaCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={s.qiblaHeader}>
                <View style={[s.qiblaIconBox, { backgroundColor: 'rgba(16,185,129,0.1)' }]}>
                  <Ionicons name="compass" size={20} color={Colors.emerald[400]} />
                </View>
                <View>
                  <Text style={[s.qiblaTitle, { color: theme.textPrimary }]}>Qibla Direction</Text>
                  <Text style={[s.qiblaAngle, { color: theme.textMuted }]}>{qiblaAngle}° from North</Text>
                </View>
              </View>

              <View style={[s.compass, { backgroundColor: theme.elevated, borderColor: theme.borderLight }]}>
                {/* Cardinal labels */}
                {(['N','S','E','W'] as const).map((dir) => (
                  <Text key={dir} style={[s.cardinal, s[`cardinal${dir}` as keyof typeof s] as any, { color: theme.textMuted }]}>{dir}</Text>
                ))}
                {/* Degree marks */}
                {[0,45,90,135,180,225,270,315].map((deg) => (
                  <View key={deg} style={[s.degreeMark, { transform: [{ rotate: `${deg}deg` }] }]} />
                ))}
                <Animated.View style={[s.needle, { transform: [{ rotate: needleRotation }] }]}>
                  <Text style={s.needleUp}>▲</Text>
                  <Text style={s.needleKaaba}>🕋</Text>
                  <Text style={[s.needleDown, { color: theme.textMuted }]}>▼</Text>
                </Animated.View>
              </View>

              {!hasLocation && (
                <View style={[s.locationNote, { backgroundColor: 'rgba(251,191,36,0.08)', borderColor: 'rgba(251,191,36,0.2)' }]}>
                  <Ionicons name="information-circle-outline" size={14} color={Colors.gold[400]} />
                  <Text style={[s.locationNoteText, { color: Colors.gold[400] }]}>Enable location for accurate Qibla</Text>
                </View>
              )}
            </View>

            {/* Azan button */}
            <TouchableOpacity
              style={[
                s.azanBtn,
                {
                  backgroundColor: azanEnabled ? 'rgba(16,185,129,0.08)' : theme.card,
                  borderColor: azanEnabled ? Colors.emerald[600] : theme.border,
                },
              ]}
              onPress={handleToggleAzan}
              disabled={togglingAzan}
              activeOpacity={0.8}
            >
              <View style={[s.azanIconBox, { backgroundColor: azanEnabled ? 'rgba(16,185,129,0.15)' : 'rgba(16,185,129,0.1)' }]}>
                {togglingAzan ? (
                  <ActivityIndicator size="small" color={Colors.emerald[400]} />
                ) : (
                  <Ionicons
                    name={azanEnabled ? 'notifications' : 'notifications-outline'}
                    size={20}
                    color={azanEnabled ? Colors.emerald[400] : theme.textMuted}
                  />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[s.azanTitle, { color: azanEnabled ? Colors.emerald[400] : theme.textPrimary }]}>
                  Azan Notifications
                </Text>
                <Text style={[s.azanSub, { color: theme.textMuted }]}>
                  {azanEnabled ? 'Alerts scheduled for all 5 prayers' : 'Tap to enable prayer time alerts'}
                </Text>
              </View>
              <View style={[s.azanToggle, { backgroundColor: azanEnabled ? Colors.emerald[600] : theme.elevated }]}>
                <Ionicons
                  name={azanEnabled ? 'checkmark' : 'add'}
                  size={14}
                  color={azanEnabled ? '#fff' : theme.textMuted}
                />
              </View>
            </TouchableOpacity>
          </>
        )}
        <View style={{ height: Spacing['3xl'] }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.xl, paddingTop: Spacing.base, paddingBottom: Spacing.md },
  headerLeft: { gap: 4 },
  title: { fontSize: Typography['2xl'], fontWeight: '800' },
  hijriRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  hijri: { fontSize: Typography.sm, color: Colors.gold[400], fontWeight: '500' },
  refreshBtn: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  loading: { alignItems: 'center', paddingTop: Spacing['4xl'], gap: Spacing.md },
  loadingText: { fontSize: Typography.base },
  locationRow: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.md },
  locationPill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: BorderRadius.full, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderWidth: 1, alignSelf: 'flex-start' },
  locationText: { fontSize: Typography.xs, fontWeight: '500' },
  progressOuter: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.xl, gap: Spacing.xs },
  progressTrack: { height: 4, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: 4, borderRadius: 2, backgroundColor: Colors.emerald[500] },
  progressLabel: { fontSize: Typography.xs },
  nextCard: { marginHorizontal: Spacing.xl, borderRadius: BorderRadius['2xl'], overflow: 'hidden', marginBottom: Spacing.xl, backgroundColor: 'rgba(16,185,129,0.08)', borderWidth: 1, borderColor: Colors.emerald[700] },
  nextCardInner: { padding: Spacing.xl, alignItems: 'center', gap: Spacing.xs },
  nextLabel: { fontSize: Typography.xs, color: Colors.emerald[400], fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase' },
  nextName: { fontSize: Typography['3xl'], fontWeight: '800', color: Colors.text.primary },
  nextTime: { fontSize: Typography.xl, color: Colors.emerald[300], fontWeight: '700' },
  nextDivider: { width: 32, height: 1, backgroundColor: 'rgba(16,185,129,0.3)', marginVertical: Spacing.xs },
  nextSub: { fontSize: Typography.xs, color: Colors.emerald[600], fontStyle: 'italic' },
  prayerList: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.xl, gap: Spacing.sm },
  qiblaCard: { marginHorizontal: Spacing.xl, borderRadius: BorderRadius['2xl'], padding: Spacing.xl, borderWidth: 1, marginBottom: Spacing.md, gap: Spacing.lg, alignItems: 'center' },
  qiblaHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, alignSelf: 'flex-start' },
  qiblaIconBox: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  qiblaTitle: { fontSize: Typography.md, fontWeight: '700' },
  qiblaAngle: { fontSize: Typography.sm, marginTop: 2 },
  compass: { width: 140, height: 140, borderRadius: 70, borderWidth: 2, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  cardinal: { position: 'absolute', fontSize: 11, fontWeight: '800' },
  cardinalN: { top: 8 }, cardinalS: { bottom: 8 }, cardinalE: { right: 10 }, cardinalW: { left: 10 },
  degreeMark: { position: 'absolute', width: 1, height: 6, backgroundColor: 'rgba(255,255,255,0.1)', top: 4 },
  needle: { alignItems: 'center', justifyContent: 'center' },
  needleUp: { fontSize: 20, color: Colors.emerald[400], lineHeight: 22 },
  needleKaaba: { fontSize: 22, lineHeight: 26 },
  needleDown: { fontSize: 20, lineHeight: 22 },
  locationNote: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: BorderRadius.lg, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderWidth: 1, alignSelf: 'stretch' },
  locationNoteText: { fontSize: Typography.xs, fontWeight: '500' },
  azanBtn: { flexDirection: 'row', alignItems: 'center', marginHorizontal: Spacing.xl, borderRadius: BorderRadius.xl, padding: Spacing.md, borderWidth: 1, gap: Spacing.md },
  azanIconBox: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  azanTitle: { fontSize: Typography.base, fontWeight: '600' },
  azanSub: { fontSize: Typography.xs, marginTop: 2 },
  azanToggle: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
});
