/**
 * GlassCard — Premium glassmorphism card
 * Adapts to the active PremiumTheme automatically
 */
import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { BorderRadius } from '../../constants/theme';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Use the accent glow border instead of the default glass border */
  accent?: boolean;
  /** Padding preset */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** Border radius preset */
  radius?: 'md' | 'lg' | 'xl' | '2xl' | '3xl';
}

export function GlassCard({
  children,
  style,
  accent = false,
  padding = 'md',
  radius = 'xl',
}: GlassCardProps) {
  const { premiumTheme } = useTheme();

  const paddingMap = { none: 0, sm: 10, md: 16, lg: 22 };
  const radiusMap = {
    md: BorderRadius.md,
    lg: BorderRadius.lg,
    xl: BorderRadius.xl,
    '2xl': BorderRadius['2xl'],
    '3xl': BorderRadius['3xl'],
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: premiumTheme.glass,
          borderColor: accent ? premiumTheme.accentGlow : premiumTheme.glassBorder,
          borderRadius: radiusMap[radius],
          padding: paddingMap[padding],
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    overflow: 'hidden',
  },
});
