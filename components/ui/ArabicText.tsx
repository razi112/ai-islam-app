import React from 'react';
import { Text, TextStyle, StyleSheet } from 'react-native';
import { Colors, Typography } from '../../constants/theme';

interface ArabicTextProps {
  text: string;
  size?: 'sm' | 'base' | 'lg' | 'xl';
  color?: string;
  style?: TextStyle;
  centered?: boolean;
}

export function ArabicText({ text, size = 'base', color, style, centered = true }: ArabicTextProps) {
  return (
    <Text
      style={[
        styles.arabic,
        styles[size],
        { color: color ?? Colors.text.primary },
        centered && styles.centered,
        style,
      ]}
    >
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  arabic: {
    fontFamily: undefined, // Will use system Arabic font
    lineHeight: 40,
    writingDirection: 'rtl',
  },
  centered: {
    textAlign: 'center',
  },
  sm: {
    fontSize: Typography.arabicSm,
    lineHeight: 32,
  },
  base: {
    fontSize: Typography.arabicBase,
    lineHeight: 40,
  },
  lg: {
    fontSize: Typography.arabicLg,
    lineHeight: 52,
  },
  xl: {
    fontSize: Typography.arabicXl,
    lineHeight: 64,
  },
});
