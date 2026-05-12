import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { IslamicInput, IslamicButton } from '../../components/ui';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';

export default function SignInScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { signInWithEmail, isLoading, error, clearError } = useAuthStore();

  const handleSignIn = async () => {
    if (!email.trim() || !password.trim()) return;
    clearError();
    await signInWithEmail(email.trim(), password);
    const { user } = useAuthStore.getState();
    if (user) router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={st.container}>
      <View style={st.glow1} />
      <View style={st.glow2} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={st.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          {/* Back */}
          <TouchableOpacity onPress={() => router.back()} style={st.back}>
            <View style={st.backBtn}>
              <Ionicons name="arrow-back" size={18} color={Colors.text.secondary} />
            </View>
          </TouchableOpacity>

          {/* Header */}
          <View style={st.header}>
            <View style={st.iconRing}>
              <Ionicons name="moon" size={36} color={Colors.gold[300]} />
            </View>
            <Text style={st.title}>Welcome Back</Text>
            <Text style={st.subtitle}>As-salamu alaykum</Text>
          </View>

          {/* Card */}
          <View style={st.card}>
            {error ? (
              <View style={st.errorBox}>
                <Ionicons name="alert-circle-outline" size={16} color={Colors.error} />
                <Text style={st.errorText}>{error}</Text>
              </View>
            ) : null}

            <IslamicInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="your@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />

            <IslamicInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              secureTextEntry={!showPassword}
              rightIcon={<Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color={Colors.text.muted} />}
              onRightIconPress={() => setShowPassword(!showPassword)}
            />

            <IslamicButton
              title="Sign In"
              onPress={handleSignIn}
              loading={isLoading}
              disabled={!email.trim() || !password.trim()}
              size="lg"
              style={st.submitBtn}
            />
          </View>

          {/* Divider */}
          <View style={st.dividerRow}>
            <View style={st.dividerLine} />
            <Text style={st.dividerText}>or</Text>
            <View style={st.dividerLine} />
          </View>

          {/* Footer */}
          <View style={st.footer}>
            <Text style={st.footerText}>Don't have an account?</Text>
            <TouchableOpacity onPress={() => router.replace('/(auth)/sign-up')}>
              <Text style={st.footerLink}> Sign Up</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={st.guestRow} onPress={() => { useAuthStore.getState().signInAsGuest(); router.replace('/(tabs)'); }}>
            <Text style={st.guestText}>Continue as Guest →</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.bg },
  glow1: { position: 'absolute', top: -80, right: -60, width: 260, height: 260, borderRadius: 130, backgroundColor: 'rgba(16,185,129,0.07)' },
  glow2: { position: 'absolute', bottom: 100, left: -80, width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(251,191,36,0.05)' },
  scroll: { flexGrow: 1, paddingHorizontal: Spacing.xl, paddingBottom: Spacing['3xl'] },
  back: { paddingTop: Spacing.base, paddingBottom: Spacing.lg },
  backBtn: { width: 38, height: 38, borderRadius: 12, backgroundColor: Colors.dark.card, borderWidth: 1, borderColor: Colors.dark.border, alignItems: 'center', justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: Spacing['2xl'] },
  iconRing: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(251,191,36,0.08)', borderWidth: 1, borderColor: 'rgba(251,191,36,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.base },
  title: { fontSize: Typography['3xl'], fontWeight: '800', color: Colors.text.primary, letterSpacing: 0.5 },
  subtitle: { fontSize: Typography.base, color: Colors.emerald[400], marginTop: Spacing.xs },
  card: { backgroundColor: Colors.dark.card, borderRadius: BorderRadius['2xl'], padding: Spacing.xl, borderWidth: 1, borderColor: Colors.dark.border, gap: Spacing.base, marginBottom: Spacing.xl },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: 'rgba(239,68,68,0.1)', borderRadius: BorderRadius.lg, padding: Spacing.md, borderWidth: 1, borderColor: 'rgba(239,68,68,0.25)' },
  errorText: { flex: 1, color: Colors.error, fontSize: Typography.sm },
  submitBtn: { marginTop: Spacing.xs },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.xl },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.dark.border },
  dividerText: { fontSize: Typography.sm, color: Colors.text.muted },
  footer: { flexDirection: 'row', justifyContent: 'center', marginBottom: Spacing.md },
  footerText: { color: Colors.text.muted, fontSize: Typography.sm },
  footerLink: { color: Colors.emerald[400], fontSize: Typography.sm, fontWeight: '700' },
  guestRow: { alignItems: 'center' },
  guestText: { color: Colors.text.muted, fontSize: Typography.sm },
});
