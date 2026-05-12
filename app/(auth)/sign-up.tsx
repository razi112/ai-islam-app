import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { IslamicInput, IslamicButton } from '../../components/ui';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';

export default function SignUpScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { signUpWithEmail, isLoading, error, clearError } = useAuthStore();

  const isValid = name.trim().length > 0 && email.trim().length > 0 && password.length >= 6;

  const handleSignUp = async () => {
    if (!isValid) return;
    clearError();
    await signUpWithEmail(email.trim(), password, name.trim());
    const { user } = useAuthStore.getState();
    if (user) router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={st.container}>
      <View style={st.glow1} />
      <View style={st.glow2} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={st.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          <TouchableOpacity onPress={() => router.back()} style={st.back}>
            <View style={st.backBtn}>
              <Ionicons name="arrow-back" size={18} color={Colors.text.secondary} />
            </View>
          </TouchableOpacity>

          <View style={st.header}>
            <View style={st.iconRing}>
              <Ionicons name="sparkles" size={36} color={Colors.emerald[400]} />
            </View>
            <Text style={st.title}>Create Account</Text>
            <Text style={st.subtitle}>Begin your Islamic journey</Text>
          </View>

          {/* Steps indicator */}
          <View style={st.stepsRow}>
            {['Name', 'Email', 'Password'].map((step, i) => (
              <View key={step} style={st.stepItem}>
                <View style={[st.stepDot, i === 0 && name.trim() ? st.stepDone : i === 1 && email.trim() ? st.stepDone : i === 2 && password.length >= 6 ? st.stepDone : {}]}>
                  {(i === 0 && name.trim()) || (i === 1 && email.trim()) || (i === 2 && password.length >= 6)
                    ? <Ionicons name="checkmark" size={10} color="#fff" />
                    : <Text style={st.stepNum}>{i + 1}</Text>
                  }
                </View>
                <Text style={st.stepLabel}>{step}</Text>
              </View>
            ))}
          </View>

          <View style={st.card}>
            {error ? (
              <View style={st.errorBox}>
                <Ionicons name="alert-circle-outline" size={16} color={Colors.error} />
                <Text style={st.errorText}>{error}</Text>
              </View>
            ) : null}

            <IslamicInput label="Full Name" value={name} onChangeText={setName} placeholder="Your name" autoCapitalize="words" />
            <IslamicInput label="Email" value={email} onChangeText={setEmail} placeholder="your@email.com" keyboardType="email-address" autoCapitalize="none" />
            <IslamicInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Min. 6 characters"
              secureTextEntry={!showPassword}
              rightIcon={<Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color={Colors.text.muted} />}
              onRightIconPress={() => setShowPassword(!showPassword)}
            />

            {/* Password strength */}
            {password.length > 0 && (
              <View style={st.strengthRow}>
                {[1, 2, 3, 4].map((i) => (
                  <View key={i} style={[st.strengthBar, { backgroundColor: password.length >= i * 2 ? (password.length >= 8 ? Colors.emerald[500] : Colors.gold[400]) : Colors.dark.border }]} />
                ))}
                <Text style={[st.strengthText, { color: password.length >= 8 ? Colors.emerald[400] : Colors.gold[400] }]}>
                  {password.length >= 8 ? 'Strong' : password.length >= 6 ? 'Good' : 'Weak'}
                </Text>
              </View>
            )}

            <IslamicButton title="Create Account" onPress={handleSignUp} loading={isLoading} disabled={!isValid} size="lg" style={st.submitBtn} />
          </View>

          <View style={st.footer}>
            <Text style={st.footerText}>Already have an account?</Text>
            <TouchableOpacity onPress={() => router.replace('/(auth)/sign-in')}>
              <Text style={st.footerLink}> Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.bg },
  glow1: { position: 'absolute', top: -60, left: -80, width: 260, height: 260, borderRadius: 130, backgroundColor: 'rgba(16,185,129,0.07)' },
  glow2: { position: 'absolute', bottom: 80, right: -60, width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(251,191,36,0.05)' },
  scroll: { flexGrow: 1, paddingHorizontal: Spacing.xl, paddingBottom: Spacing['3xl'] },
  back: { paddingTop: Spacing.base, paddingBottom: Spacing.lg },
  backBtn: { width: 38, height: 38, borderRadius: 12, backgroundColor: Colors.dark.card, borderWidth: 1, borderColor: Colors.dark.border, alignItems: 'center', justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: Spacing.xl },
  iconRing: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(16,185,129,0.08)', borderWidth: 1, borderColor: 'rgba(16,185,129,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.base },
  title: { fontSize: Typography['3xl'], fontWeight: '800', color: Colors.text.primary, letterSpacing: 0.5 },
  subtitle: { fontSize: Typography.base, color: Colors.emerald[400], marginTop: Spacing.xs },
  stepsRow: { flexDirection: 'row', justifyContent: 'center', gap: Spacing['2xl'], marginBottom: Spacing.xl },
  stepItem: { alignItems: 'center', gap: Spacing.xs },
  stepDot: { width: 24, height: 24, borderRadius: 12, backgroundColor: Colors.dark.elevated, borderWidth: 1, borderColor: Colors.dark.border, alignItems: 'center', justifyContent: 'center' },
  stepDone: { backgroundColor: Colors.emerald[600], borderColor: Colors.emerald[500] },
  stepNum: { fontSize: 10, color: Colors.text.muted, fontWeight: '700' },
  stepLabel: { fontSize: Typography.xs, color: Colors.text.muted },
  card: { backgroundColor: Colors.dark.card, borderRadius: BorderRadius['2xl'], padding: Spacing.xl, borderWidth: 1, borderColor: Colors.dark.border, gap: Spacing.base, marginBottom: Spacing.xl },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: 'rgba(239,68,68,0.1)', borderRadius: BorderRadius.lg, padding: Spacing.md, borderWidth: 1, borderColor: 'rgba(239,68,68,0.25)' },
  errorText: { flex: 1, color: Colors.error, fontSize: Typography.sm },
  strengthRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  strengthBar: { flex: 1, height: 3, borderRadius: 2 },
  strengthText: { fontSize: Typography.xs, fontWeight: '600', minWidth: 40 },
  submitBtn: { marginTop: Spacing.xs },
  footer: { flexDirection: 'row', justifyContent: 'center' },
  footerText: { color: Colors.text.muted, fontSize: Typography.sm },
  footerLink: { color: Colors.emerald[400], fontSize: Typography.sm, fontWeight: '700' },
});
