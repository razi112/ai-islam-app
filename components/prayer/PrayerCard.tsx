import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PrayerTime } from '../../types';
import { Colors, BorderRadius, Typography, Spacing } from '../../constants/theme';
import { useTheme } from '../../hooks/useTheme';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const PRAYER_ICONS: Record<string, IoniconName> = {
  Fajr:    'partly-sunny-outline',
  Dhuhr:   'sunny-outline',
  Asr:     'cloud-outline',
  Maghrib: 'partly-sunny-outline',
  Isha:    'moon-outline',
};

interface PrayerCardProps {
  prayer: PrayerTime;
}

export function PrayerCard({ prayer }: PrayerCardProps) {
  const { theme } = useTheme();

  return (
    <View style={[
      s.card,
      { backgroundColor: theme.card, borderColor: theme.border },
      prayer.isNext && s.nextCard,
      prayer.isPassed && s.passedCard,
    ]}>
      <View style={s.left}>
        <View style={[s.iconBox, { backgroundColor: theme.elevated }]}>
          <Ionicons
            name={PRAYER_ICONS[prayer.name] ?? 'time-outline'}
            size={20}
            color={prayer.isNext ? Colors.emerald[400] : prayer.isPassed ? theme.textMuted : Colors.gold[400]}
          />
        </View>
        <View>
          <Text style={[s.name, { color: prayer.isPassed ? theme.textMuted : theme.textPrimary }]}>
            {prayer.name}
          </Text>
          {prayer.isNext && <Text style={s.nextLabel}>Next Prayer</Text>}
        </View>
      </View>
      <Text style={[
        s.time,
        { color: prayer.isPassed ? theme.textMuted : theme.textSecondary },
        prayer.isNext && s.nextTime,
      ]}>
        {prayer.time}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderRadius: BorderRadius.lg, padding: Spacing.md,
    borderWidth: 1, marginBottom: Spacing.sm,
  },
  nextCard: {
    backgroundColor: 'rgba(16,185,129,0.1)',
    borderColor: Colors.emerald[600],
  },
  passedCard: { opacity: 0.5 },
  left: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  iconBox: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: Typography.md, fontWeight: '600' },
  nextLabel: { fontSize: Typography.xs, color: Colors.emerald[400], marginTop: 2 },
  time: { fontSize: Typography.md, fontWeight: '500' },
  nextTime: { color: Colors.emerald[400], fontWeight: '700' },
});
