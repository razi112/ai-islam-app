import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Dimensions,
  Image, Animated, StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { PREMIUM_THEMES, DEFAULT_THEME_ID, BorderRadius, Spacing, Typography } from '../../constants/theme';
import { Haptic, Timing, Spring, createFloat, createPulse } from '../../lib/motion';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];
const { width, height } = Dimensions.get('window');

// Always use Midnight Kaaba for the welcome screen — most dramatic
const T = PREMIUM_THEMES[DEFAULT_THEME_ID];

// ─── Moon phase data ──────────────────────────────────────────────────────────
const MOON_PHASES = ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'];

// ─── Feature cards ────────────────────────────────────────────────────────────
const FEATURES: {
  icon: IoniconName; color: string; bg: string; label: string; desc: string;
}[] = [
  { icon: 'sparkles',        color: T.accent,          bg: T.accentGlow,          label: 'AI Noor',      desc: 'Islamic Q&A powered by AI' },
  { icon: 'book',            color: T.accentSecondary,  bg: T.accentSecondaryGlow, label: 'Full Quran',   desc: 'Read with translations' },
  { icon: 'location',        color: T.accentSoft,       bg: T.accentGlow,          label: 'Prayer Times', desc: 'Accurate & location-based' },
  { icon: 'radio-button-on', color: T.accentSecondary,  bg: T.accentSecondaryGlow, label: 'Tasbih',       desc: 'Count your dhikr easily' },
];

// ─── Floating star positions ──────────────────────────────────────────────────
const STARS = Array.from({ length: 18 }, (_, i) => ({
  x: Math.random() * width,
  y: Math.random() * height * 0.6,
  size: Math.random() * 2.5 + 1,
  opacity: Math.random() * 0.6 + 0.2,
  delay: i * 120,
}));

export default function WelcomeScreen() {
  const { signInAsGuest } = useAuthStore();

  // ── Moon phase cycling ──────────────────────────────────────────────────
  const [moonIndex, setMoonIndex] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setMoonIndex((i) => (i + 1) % MOON_PHASES.length), 900);
    return () => clearInterval(id);
  }, []);

  // ── Entrance animations ─────────────────────────────────────────────────
  const heroOpacity = useRef(new Animated.Value(0)).current;
  const heroY = useRef(new Animated.Value(30)).current;
  const featuresOpacity = useRef(new Animated.Value(0)).current;
  const featuresY = useRef(new Animated.Value(24)).current;
  const ctaOpacity = useRef(new Animated.Value(0)).current;
  const ctaY = useRef(new Animated.Value(20)).current;
  const logoScale = useRef(new Animated.Value(0.7)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;

  // Orb float animations
  const orb1Y = useRef(new Animated.Value(0)).current;
  const orb2Y = useRef(new Animated.Value(0)).current;
  const moonPulse = useRef(new Animated.Value(1)).current;

  // Star twinkle
  const starAnims = useRef(STARS.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    // Stars twinkle in
    Animated.stagger(
      80,
      starAnims.map((a) =>
        Animated.timing(a, { toValue: 1, duration: 600, useNativeDriver: true }),
      ),
    ).start();

    // Logo entrance
    Animated.parallel([
      Animated.spring(logoScale, { toValue: 1, tension: 160, friction: 14, useNativeDriver: true }),
      Timing.smooth(logoOpacity, 1),
    ]).start();

    // Hero text
    Animated.delay(200).start(() => {
      Animated.parallel([
        Timing.luxe(heroOpacity, 1),
        Animated.spring(heroY, { toValue: 0, ...Spring.gentle }),
      ]).start();
    });

    // Feature cards
    Animated.delay(500).start(() => {
      Animated.parallel([
        Timing.smooth(featuresOpacity, 1),
        Animated.spring(featuresY, { toValue: 0, ...Spring.gentle }),
      ]).start();
    });

    // CTA buttons
    Animated.delay(750).start(() => {
      Animated.parallel([
        Timing.smooth(ctaOpacity, 1),
        Animated.spring(ctaY, { toValue: 0, ...Spring.gentle }),
      ]).start();
    });

    // Continuous orb float
    createFloat(orb1Y, 12).start();
    createFloat(orb2Y, 8).start();
    createPulse(moonPulse, 0.9, 1.05).start();
  }, []);

  const handleGetStarted = () => {
    Haptic.medium();
    router.push('/(auth)/sign-up');
  };

  const handleSignIn = () => {
    Haptic.light();
    router.push('/(auth)/sign-in');
  };

  const handleGuest = () => {
    Haptic.selection();
    useAuthStore.getState().signInAsGuest();
    router.replace('/(tabs)');
  };

  return (
    <View style={[st.root, { backgroundColor: T.bg }]}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* ── Starfield ──────────────────────────────────────────────────── */}
      {STARS.map((star, i) => (
        <Animated.View
          key={i}
          style={[
            st.star,
            {
              left: star.x,
              top: star.y,
              width: star.size,
              height: star.size,
              borderRadius: star.size / 2,
              opacity: starAnims[i].interpolate({
                inputRange: [0, 1],
                outputRange: [0, star.opacity],
              }),
            },
          ]}
        />
      ))}

      {/* ── Ambient orbs ───────────────────────────────────────────────── */}
      <Animated.View style={[st.orb1, { transform: [{ translateY: orb1Y }] }]} />
      <Animated.View style={[st.orb2, { transform: [{ translateY: orb2Y }] }]} />
      <View style={st.orb3} />

      <SafeAreaView style={st.safe}>
        {/* ── Moon phase indicator ──────────────────────────────────────── */}
        <Animated.View style={[st.moonRow, { transform: [{ scale: moonPulse }] }]}>
          <Text style={st.moonEmoji}>{MOON_PHASES[moonIndex]}</Text>
          <View style={[st.moonBadge, { backgroundColor: T.glass, borderColor: T.glassBorder }]}>
            <Text style={[st.moonBadgeText, { color: T.accentSecondary }]}>
              Bismillah
            </Text>
          </View>
        </Animated.View>

        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <Animated.View
          style={[st.hero, { opacity: heroOpacity, transform: [{ translateY: heroY }] }]}
        >
          <Animated.View
            style={[
              st.logoWrapper,
              { transform: [{ scale: logoScale }], opacity: logoOpacity },
            ]}
          >
            <View style={[st.logoGlow, { backgroundColor: T.accentGlow }]} />
            <Image
              source={require('../../assets/app logo.png')}
              style={st.logo}
              resizeMode="cover"
            />
          </Animated.View>

          <Text style={[st.bismillah, { color: T.accentSecondary }]}>
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </Text>
          <Text style={[st.bismillahSub, { color: T.textMuted }]}>
            In the name of Allah, the Most Gracious, the Most Merciful
          </Text>

          <Text style={[st.appName, { color: T.textPrimary }]}>Falak</Text>
          <View style={st.taglineRow}>
            <View style={[st.taglineDot, { backgroundColor: T.accent }]} />
            <Text style={[st.tagline, { color: T.accentSoft }]}>
              Your Islamic AI Companion
            </Text>
            <View style={[st.taglineDot, { backgroundColor: T.accent }]} />
          </View>
        </Animated.View>

        {/* ── Feature cards ─────────────────────────────────────────────── */}
        <Animated.View
          style={[
            st.grid,
            { opacity: featuresOpacity, transform: [{ translateY: featuresY }] },
          ]}
        >
          {FEATURES.map((f, i) => (
            <View
              key={f.label}
              style={[
                st.featureCard,
                {
                  backgroundColor: T.glass,
                  borderColor: i % 2 === 0 ? T.glassBorder : T.accentSecondaryGlow,
                },
              ]}
            >
              <View style={[st.featureIcon, { backgroundColor: f.bg }]}>
                <Ionicons name={f.icon} size={18} color={f.color} />
              </View>
              <Text style={[st.featureLabel, { color: T.textPrimary }]}>{f.label}</Text>
              <Text style={[st.featureDesc, { color: T.textMuted }]}>{f.desc}</Text>
            </View>
          ))}
        </Animated.View>

        {/* ── CTA ───────────────────────────────────────────────────────── */}
        <Animated.View
          style={[
            st.cta,
            { opacity: ctaOpacity, transform: [{ translateY: ctaY }] },
          ]}
        >
          <TouchableOpacity
            style={[
              st.primaryBtn,
              {
                backgroundColor: T.accent,
                shadowColor: T.accent,
              },
            ]}
            onPress={handleGetStarted}
            activeOpacity={0.88}
          >
            <Ionicons name="sparkles" size={18} color="#fff" />
            <Text style={st.primaryBtnText}>Get Started</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              st.secondaryBtn,
              {
                borderColor: T.borderLight,
                backgroundColor: T.glass,
              },
            ]}
            onPress={handleSignIn}
            activeOpacity={0.85}
          >
            <Text style={[st.secondaryBtnText, { color: T.textPrimary }]}>
              Sign In
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleGuest} activeOpacity={0.7}>
            <Text style={[st.guestText, { color: T.textMuted }]}>
              Continue as Guest ➤
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1 },
  safe: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing['2xl'],
  },

  // Stars
  star: { position: 'absolute', backgroundColor: '#ffffff' },

  // Orbs
  orb1: {
    position: 'absolute', top: -140, left: -100,
    width: 360, height: 360, borderRadius: 180,
    backgroundColor: 'rgba(16, 185, 129, 0.09)',
  },
  orb2: {
    position: 'absolute', bottom: -60, right: -120,
    width: 300, height: 300, borderRadius: 150,
    backgroundColor: 'rgba(251, 191, 36, 0.06)',
  },
  orb3: {
    position: 'absolute', top: '38%', left: '25%',
    width: 220, height: 220, borderRadius: 110,
    backgroundColor: 'rgba(16, 185, 129, 0.04)',
  },

  // Moon
  moonRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    paddingTop: Spacing.sm,
  },
  moonEmoji: { fontSize: 28 },
  moonBadge: {
    borderRadius: BorderRadius.full, borderWidth: 1,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs,
  },
  moonBadgeText: { fontSize: Typography.xs, fontWeight: '700', letterSpacing: 1 },

  // Hero
  hero: { alignItems: 'center', gap: Spacing.sm },
  logoWrapper: { position: 'relative', marginBottom: Spacing.sm },
  logoGlow: {
    position: 'absolute', top: -20, left: -20,
    width: 160, height: 160, borderRadius: 80,
  },
  logo: { width: 110, height: 110, borderRadius: 55 },
  bismillah: { fontSize: 20, textAlign: 'center', lineHeight: 38 },
  bismillahSub: {
    fontSize: Typography.xs, textAlign: 'center',
    fontStyle: 'italic', paddingHorizontal: Spacing.xl,
  },
  appName: {
    fontSize: Typography['4xl'], fontWeight: '800',
    letterSpacing: 4, marginTop: Spacing.xs,
  },
  taglineRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  taglineDot: { width: 4, height: 4, borderRadius: 2 },
  tagline: { fontSize: Typography.sm, letterSpacing: 0.5 },

  // Feature grid
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  featureCard: {
    width: (width - Spacing.xl * 2 - Spacing.sm) / 2,
    borderRadius: BorderRadius.xl, padding: Spacing.md,
    borderWidth: 1, gap: Spacing.xs,
  },
  featureIcon: {
    width: 34, height: 34, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.xs,
  },
  featureLabel: { fontSize: Typography.sm, fontWeight: '700' },
  featureDesc: { fontSize: Typography.xs, lineHeight: 16 },

  // CTA
  cta: { gap: Spacing.md, alignItems: 'center' },
  primaryBtn: {
    width: '100%', flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: Spacing.sm,
    borderRadius: BorderRadius.xl, paddingVertical: Spacing.base + 2,
    shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.5, shadowRadius: 20, elevation: 12,
  },
  primaryBtnText: { color: '#fff', fontSize: Typography.md, fontWeight: '700', letterSpacing: 0.3 },
  secondaryBtn: {
    width: '100%', borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.base + 2, alignItems: 'center', borderWidth: 1,
  },
  secondaryBtnText: { fontSize: Typography.md, fontWeight: '600' },
  guestText: { fontSize: Typography.sm },
});
