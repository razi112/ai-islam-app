import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Coordinates, CalculationMethod, PrayerTimes } from 'adhan';

// ── Configure how notifications appear when the app is in the foreground ──────
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export interface PrayerCoords {
  latitude: number;
  longitude: number;
}

const PRAYER_NAMES = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const;
type PrayerName = typeof PRAYER_NAMES[number];

const PRAYER_MESSAGES: Record<PrayerName, string> = {
  Fajr:    'الفجر — Rise for the dawn prayer 🌙',
  Dhuhr:   'الظهر — Midday prayer time has arrived ☀️',
  Asr:     'العصر — Afternoon prayer time 🌤️',
  Maghrib: 'المغرب — Sunset prayer time 🌅',
  Isha:    'العشاء — Night prayer time 🌙',
};

// ── Request permission ────────────────────────────────────────────────────────
export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowBadge: false,
      allowSound: true,
    },
  });

  // Android 13+ channel setup
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('azan', {
      name: 'Azan Alerts',
      importance: Notifications.AndroidImportance.HIGH,
      sound: 'default',
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#10b981',
      description: 'Prayer time notifications',
    });
  }

  return status === 'granted';
}

// ── Schedule notifications for all 5 prayers for the next `days` days ─────────
export async function schedulePrayerNotifications(
  coords: PrayerCoords,
  days = 7,
): Promise<void> {
  // Cancel existing prayer notifications first
  await cancelPrayerNotifications();

  const granted = await requestNotificationPermission();
  if (!granted) return;

  const adhanCoords = new Coordinates(coords.latitude, coords.longitude);

  for (let d = 0; d < days; d++) {
    const date = new Date();
    date.setDate(date.getDate() + d);
    date.setHours(0, 0, 0, 0);

    const pt = new PrayerTimes(adhanCoords, date, CalculationMethod.MoonsightingCommittee());

    const prayers: { name: PrayerName; time: Date }[] = [
      { name: 'Fajr',    time: pt.fajr },
      { name: 'Dhuhr',   time: pt.dhuhr },
      { name: 'Asr',     time: pt.asr },
      { name: 'Maghrib', time: pt.maghrib },
      { name: 'Isha',    time: pt.isha },
    ];

    const now = new Date();

    for (const { name, time } of prayers) {
      // Skip prayers that have already passed today
      if (time <= now) continue;

      await Notifications.scheduleNotificationAsync({
        identifier: `prayer_${name}_${d}`,
        content: {
          title: `🕌 ${name} Prayer`,
          body: PRAYER_MESSAGES[name],
          sound: 'default',
          data: { type: 'prayer', prayer: name },
          ...(Platform.OS === 'android' && { channelId: 'azan' }),
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: time,
        },
      });
    }
  }
}

// ── Cancel all scheduled prayer notifications ─────────────────────────────────
export async function cancelPrayerNotifications(): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const prayerIds = scheduled
    .filter((n) => n.identifier.startsWith('prayer_'))
    .map((n) => n.identifier);

  await Promise.all(prayerIds.map((id) => Notifications.cancelScheduledNotificationAsync(id)));
}

// ── Get count of scheduled prayer notifications ───────────────────────────────
export async function getScheduledPrayerCount(): Promise<number> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  return scheduled.filter((n) => n.identifier.startsWith('prayer_')).length;
}
