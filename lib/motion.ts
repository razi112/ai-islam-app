/**
 * Falak Motion System
 * Smooth, iOS-quality animation presets + haptic feedback helpers
 */
import { Animated, Easing } from 'react-native';
import * as Haptics from 'expo-haptics';

// ─── Spring presets ───────────────────────────────────────────────────────────

export const Spring = {
  /** Snappy, responsive — for buttons and quick interactions */
  snappy: { tension: 300, friction: 20, useNativeDriver: true },
  /** Gentle bounce — for cards appearing */
  gentle: { tension: 180, friction: 18, useNativeDriver: true },
  /** Slow, luxurious — for modals and large elements */
  luxe: { tension: 120, friction: 16, useNativeDriver: true },
  /** Tight, no bounce — for toggles */
  tight: { tension: 400, friction: 30, useNativeDriver: true },
};

// ─── Timing presets ───────────────────────────────────────────────────────────

export const Timing = {
  /** 150ms — micro interactions */
  micro: (value: Animated.Value, toValue: number) =>
    Animated.timing(value, {
      toValue,
      duration: 150,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }),

  /** 250ms — standard transitions */
  standard: (value: Animated.Value, toValue: number) =>
    Animated.timing(value, {
      toValue,
      duration: 250,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }),

  /** 400ms — smooth entrance */
  smooth: (value: Animated.Value, toValue: number) =>
    Animated.timing(value, {
      toValue,
      duration: 400,
      easing: Easing.out(Easing.exp),
      useNativeDriver: true,
    }),

  /** 600ms — luxurious reveal */
  luxe: (value: Animated.Value, toValue: number) =>
    Animated.timing(value, {
      toValue,
      duration: 600,
      easing: Easing.bezier(0.16, 1, 0.3, 1),
      useNativeDriver: true,
    }),

  /** 800ms — hero entrance */
  hero: (value: Animated.Value, toValue: number) =>
    Animated.timing(value, {
      toValue,
      duration: 800,
      easing: Easing.bezier(0.16, 1, 0.3, 1),
      useNativeDriver: true,
    }),
};

// ─── Stagger helpers ─────────────────────────────────────────────────────────

/** Stagger-fade-in a list of animated values */
export function staggerFadeIn(
  values: Animated.Value[],
  delay = 80,
  duration = 400,
): Animated.CompositeAnimation {
  return Animated.stagger(
    delay,
    values.map((v) =>
      Animated.timing(v, {
        toValue: 1,
        duration,
        easing: Easing.out(Easing.exp),
        useNativeDriver: true,
      }),
    ),
  );
}

/** Stagger-slide-up a list of animated values (translateY) */
export function staggerSlideUp(
  values: Animated.Value[],
  delay = 60,
  duration = 500,
): Animated.CompositeAnimation {
  return Animated.stagger(
    delay,
    values.map((v) =>
      Animated.spring(v, {
        toValue: 0,
        tension: 180,
        friction: 18,
        useNativeDriver: true,
      }),
    ),
  );
}

// ─── Press animation ─────────────────────────────────────────────────────────

/** Returns handlers for a press-scale animation */
export function usePressScale(scale = 0.96) {
  const anim = new Animated.Value(1);
  const onPressIn = () =>
    Animated.spring(anim, { toValue: scale, ...Spring.snappy }).start();
  const onPressOut = () =>
    Animated.spring(anim, { toValue: 1, ...Spring.snappy }).start();
  return { scaleAnim: anim, onPressIn, onPressOut };
}

// ─── Pulse animation ─────────────────────────────────────────────────────────

/** Infinite gentle pulse — for glowing elements */
export function createPulse(value: Animated.Value, min = 0.85, max = 1): Animated.CompositeAnimation {
  return Animated.loop(
    Animated.sequence([
      Animated.timing(value, { toValue: max, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(value, { toValue: min, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]),
  );
}

/** Infinite slow float — for orbs and decorative elements */
export function createFloat(value: Animated.Value, range = 8): Animated.CompositeAnimation {
  return Animated.loop(
    Animated.sequence([
      Animated.timing(value, { toValue: -range, duration: 2500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(value, { toValue: range, duration: 2500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]),
  );
}

// ─── Haptics ─────────────────────────────────────────────────────────────────

export const Haptic = {
  /** Light tap — for list items, chips */
  light: () => {
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
  },
  /** Medium tap — for buttons */
  medium: () => {
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch {}
  },
  /** Heavy tap — for primary actions */
  heavy: () => {
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); } catch {}
  },
  /** Success — for completed actions */
  success: () => {
    try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch {}
  },
  /** Warning — for alerts */
  warning: () => {
    try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); } catch {}
  },
  /** Error — for failures */
  error: () => {
    try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); } catch {}
  },
  /** Selection — for toggles, pickers */
  selection: () => {
    try { Haptics.selectionAsync(); } catch {}
  },
};
