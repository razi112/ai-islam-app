/**
 * ThemePicker — Premium theme selector
 * Shows all 5 themes with live preview swatches
 */
import React, { useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PREMIUM_THEMES, PremiumTheme, ThemeId, BorderRadius, Spacing, Typography } from '../../constants/theme';
import { useTheme } from '../../hooks/useTheme';
import { useSettingsStore } from '../../store/settingsStore';
import { Haptic, Spring } from '../../lib/motion';

const THEME_LIST = Object.values(PREMIUM_THEMES);

function ThemeCard({ t, isActive }: { t: PremiumTheme; isActive: boolean }) {
  const { setTheme } = useSettingsStore();
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Haptic.medium();
    Animated.sequence([
      Animated.spring(scale, { toValue: 0.94, ...Spring.snappy }),
      Animated.spring(scale, { toValue: 1, ...Spring.snappy }),
    ]).start();
    setTheme(t.id as ThemeId);
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.85}
        style={[
          styles.card,
          {
            backgroundColor: t.card,
            borderColor: isActive ? t.accent : t.border,
            borderWidth: isActive ? 2 : 1,
          },
        ]}
      >
        {/* Color swatches */}
        <View style={styles.swatches}>
          <View style={[styles.swatch, { backgroundColor: t.bg }]} />
          <View style={[styles.swatch, { backgroundColor: t.accent }]} />
          <View style={[styles.swatch, { backgroundColor: t.accentSecondary }]} />
          <View style={[styles.swatch, { backgroundColor: t.surface }]} />
        </View>

        {/* Theme info */}
        <View style={styles.info}>
          <Text style={styles.emoji}>{t.emoji}</Text>
          <View style={styles.textBlock}>
            <Text style={[styles.name, { color: t.textPrimary }]} numberOfLines={1}>
              {t.name}
            </Text>
            <Text style={[styles.desc, { color: t.textMuted }]} numberOfLines={1}>
              {t.description}
            </Text>
          </View>
          {isActive && (
            <View style={[styles.checkBadge, { backgroundColor: t.accent }]}>
              <Ionicons name="checkmark" size={12} color="#fff" />
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export function ThemePicker() {
  const { premiumTheme } = useTheme();
  const currentThemeId = useSettingsStore((s) => s.settings.themeId);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="color-palette-outline" size={16} color={premiumTheme.accent} />
        <Text style={[styles.title, { color: premiumTheme.textPrimary }]}>App Theme</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {THEME_LIST.map((t) => (
          <ThemeCard key={t.id} t={t} isActive={currentThemeId === t.id} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.sm },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
  },
  title: { fontSize: Typography.xs, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  scroll: { paddingHorizontal: Spacing.xl, gap: Spacing.sm, paddingBottom: Spacing.xs },
  card: {
    width: 160, borderRadius: BorderRadius.xl,
    overflow: 'hidden', padding: Spacing.sm,
  },
  swatches: { flexDirection: 'row', height: 28, borderRadius: BorderRadius.md, overflow: 'hidden', marginBottom: Spacing.sm },
  swatch: { flex: 1 },
  info: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  emoji: { fontSize: 18 },
  textBlock: { flex: 1 },
  name: { fontSize: Typography.sm, fontWeight: '700' },
  desc: { fontSize: 10, marginTop: 1 },
  checkBadge: {
    width: 20, height: 20, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
});
