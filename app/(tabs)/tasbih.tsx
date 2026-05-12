import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Vibration, Modal, FlatList, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTasbihStore } from '../../store/tasbihStore';
import { useTheme } from '../../hooks/useTheme';
import { TASBIH_PHRASES } from '../../constants';
import { TasbihPhrase } from '../../types';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';

const PRESET_TARGETS = [
  { value: 33,   label: '33',   desc: 'SubhanAllah' },
  { value: 99,   label: '99',   desc: 'Names of Allah' },
  { value: 100,  label: '100',  desc: 'Daily dhikr' },
  { value: 1000, label: '1000', desc: 'Intensive' },
];

export default function TasbihScreen() {
  const { currentPhrase, count, target, sessions, isVibrationEnabled, setPhrase, increment, reset, saveSession, loadSessions, toggleVibration, setTarget } = useTasbihStore();
  const { theme } = useTheme();
  const [showPhrases, setShowPhrases] = useState(false);
  const [showCustomTarget, setShowCustomTarget] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [customError, setCustomError] = useState('');
  const progress = Math.min(count / target, 1);
  const completed = count >= target;

  useEffect(() => { loadSessions(); }, []);

  const handleTap = () => {
    if (isVibrationEnabled) Vibration.vibrate(30);
    const newCount = count + 1;
    increment();
    if (newCount >= target) {
      saveSession();
      if (isVibrationEnabled) Vibration.vibrate([0, 50, 50, 50]);
    }
  };

  const handlePresetTarget = (value: number) => {
    setTarget(value);
    reset();
  };

  const handleCustomTargetOpen = () => {
    setCustomInput(String(target));
    setCustomError('');
    setShowCustomTarget(true);
  };

  const handleCustomTargetSave = () => {
    const num = parseInt(customInput, 10);
    if (isNaN(num) || num < 1) { setCustomError('Enter a number greater than 0'); return; }
    if (num > 99999) { setCustomError('Maximum is 99,999'); return; }
    setTarget(num);
    reset();
    setShowCustomTarget(false);
  };

  const renderPhrase = ({ item }: { item: TasbihPhrase }) => {
    const active = currentPhrase.arabic === item.arabic;
    return (
      <TouchableOpacity
        style={[s.phraseItem, { backgroundColor: active ? 'rgba(16,185,129,0.1)' : theme.card, borderColor: active ? Colors.emerald[500] : theme.border }]}
        onPress={() => { setPhrase(item); setShowPhrases(false); }}
        activeOpacity={0.8}
      >
        <View style={s.phraseItemTop}>
          <Text style={s.phraseArabic}>{item.arabic}</Text>
          <View style={[s.countBadge, { backgroundColor: active ? Colors.emerald[700] : theme.elevated }]}>
            <Text style={[s.countBadgeText, { color: active ? Colors.emerald[300] : theme.textMuted }]}>×{item.count}</Text>
          </View>
        </View>
        <Text style={[s.phraseTranslit, { color: theme.textPrimary }]}>{item.transliteration}</Text>
        <Text style={[s.phraseTranslation, { color: theme.textMuted }]}>{item.translation}</Text>
        {active && (
          <View style={s.activeIndicator}>
            <Ionicons name="checkmark-circle" size={14} color={Colors.emerald[400]} />
            <Text style={s.activeText}>Currently selected</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[s.container, { backgroundColor: theme.bg }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <View style={s.header}>
          <View style={s.headerLeft}>
            <View style={[s.headerIcon, { backgroundColor: 'rgba(251,191,36,0.1)' }]}>
              <Ionicons name="ellipse" size={18} color={Colors.gold[400]} />
            </View>
            <Text style={[s.title, { color: theme.textPrimary }]}>Counter</Text>
          </View>
          <TouchableOpacity
            onPress={toggleVibration}
            style={[s.vibBtn, { backgroundColor: isVibrationEnabled ? 'rgba(16,185,129,0.12)' : theme.card, borderColor: isVibrationEnabled ? Colors.emerald[600] : theme.border }]}
          >
            <Ionicons name={isVibrationEnabled ? 'phone-portrait' : 'phone-portrait-outline'} size={18} color={isVibrationEnabled ? Colors.emerald[400] : theme.textMuted} />
          </TouchableOpacity>
        </View>

        {/* ── Phrase card ─────────────────────────────────────────────────── */}
        <TouchableOpacity style={s.phraseCard} onPress={() => setShowPhrases(true)} activeOpacity={0.85}>
          <View style={s.phraseCardTop}>
            <Text style={s.phraseCardArabic}>{currentPhrase.arabic}</Text>
            <View style={[s.changePill, { backgroundColor: 'rgba(16,185,129,0.1)' }]}>
              <Text style={s.changePillText}>Change</Text>
              <Ionicons name="chevron-forward" size={11} color={Colors.emerald[400]} />
            </View>
          </View>
          <Text style={[s.phraseCardTranslit, { color: theme.textPrimary }]}>{currentPhrase.transliteration}</Text>
          <Text style={[s.phraseCardTranslation, { color: theme.textMuted }]}>{currentPhrase.translation}</Text>
        </TouchableOpacity>

        {/* ── Target picker ───────────────────────────────────────────────── */}
        <View style={s.targetSection}>
          <View style={s.targetHeader}>
            <Ionicons name="flag-outline" size={14} color={theme.textMuted} />
            <Text style={[s.targetLabel, { color: theme.textMuted }]}>Target Count</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.targetRow}>
            {PRESET_TARGETS.map((preset) => {
              const active = target === preset.value;
              return (
                <TouchableOpacity
                  key={preset.value}
                  style={[s.targetChip, { backgroundColor: active ? 'rgba(16,185,129,0.15)' : theme.card, borderColor: active ? Colors.emerald[500] : theme.border }]}
                  onPress={() => handlePresetTarget(preset.value)}
                  activeOpacity={0.8}
                >
                  <Text style={[s.targetChipNum, { color: active ? Colors.emerald[400] : theme.textPrimary }]}>{preset.label}</Text>
                  <Text style={[s.targetChipDesc, { color: active ? Colors.emerald[600] : theme.textMuted }]}>{preset.desc}</Text>
                </TouchableOpacity>
              );
            })}

            {/* Custom chip */}
            {!PRESET_TARGETS.some((p) => p.value === target) && (
              <TouchableOpacity
                style={[s.targetChip, { backgroundColor: 'rgba(16,185,129,0.15)', borderColor: Colors.emerald[500] }]}
                onPress={handleCustomTargetOpen}
                activeOpacity={0.8}
              >
                <Text style={[s.targetChipNum, { color: Colors.emerald[400] }]}>{target}</Text>
                <Text style={[s.targetChipDesc, { color: Colors.emerald[600] }]}>Custom ✓</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[s.targetChipCustom, { backgroundColor: theme.card, borderColor: theme.border }]}
              onPress={handleCustomTargetOpen}
              activeOpacity={0.8}
            >
              <Ionicons name="create-outline" size={16} color={Colors.gold[400]} />
              <Text style={[s.targetChipCustomText, { color: Colors.gold[400] }]}>Custom</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* ── Counter ─────────────────────────────────────────────────────── */}
        <View style={s.counterSection}>
          {/* Ring progress */}
          <View style={s.ringWrapper}>
            <View style={[s.ringOuter, { borderColor: completed ? Colors.emerald[400] : theme.border }]}>
              <View style={[s.ringFill, { backgroundColor: completed ? 'rgba(16,185,129,0.12)' : 'rgba(16,185,129,0.06)' }]} />
              <View style={s.ringInner}>
                <Text style={[s.countNum, { color: completed ? Colors.emerald[400] : theme.textPrimary }]}>{count}</Text>
                <Text style={[s.countOf, { color: theme.textMuted }]}>of {target}</Text>
              </View>
            </View>
            {/* Progress arc indicator */}
            <View style={[s.progressArc, { borderColor: Colors.emerald[500], opacity: progress }]} />
          </View>

          {/* Tap button */}
          {completed ? (
            <View style={s.completedArea}>
              <View style={[s.completedBadge, { backgroundColor: 'rgba(16,185,129,0.12)', borderColor: Colors.emerald[700] }]}>
                <Ionicons name="checkmark-circle" size={24} color={Colors.emerald[400]} />
                <Text style={s.completedText}>Alhamdulillah! Complete</Text>
              </View>
              <TouchableOpacity style={s.tapBtn} onPress={() => { reset(); if (isVibrationEnabled) Vibration.vibrate(50); }} activeOpacity={0.75}>
                <View style={s.tapBtnGlow} />
                <View style={s.tapBtnInner}>
                  <Ionicons name="refresh" size={30} color="#fff" />
                  <Text style={s.tapBtnSub}>Tap to restart</Text>
                </View>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={s.tapBtn} onPress={handleTap} activeOpacity={0.75}>
              <View style={s.tapBtnGlow} />
              <View style={s.tapBtnInner}>
                <Text style={s.tapBtnArabic}>{currentPhrase.arabic}</Text>
                <View style={s.tapBtnDivider} />
                <Text style={s.tapBtnTranslit}>{currentPhrase.transliteration}</Text>
                <Text style={s.tapBtnSub}>Tap to count</Text>
              </View>
            </TouchableOpacity>
          )}

          {/* Controls */}
          <View style={s.controls}>
            <TouchableOpacity style={[s.ctrlBtn, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={reset}>
              <Ionicons name="refresh" size={16} color={theme.textSecondary} />
              <Text style={[s.ctrlBtnText, { color: theme.textSecondary }]}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.ctrlBtn, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={saveSession}>
              <Ionicons name="save-outline" size={16} color={theme.textSecondary} />
              <Text style={[s.ctrlBtnText, { color: theme.textSecondary }]}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Recent sessions ─────────────────────────────────────────────── */}
        {sessions.length > 0 && (
          <View style={s.sessionsSection}>
            <View style={s.sessionsTitleRow}>
              <Text style={[s.sessionsTitle, { color: theme.textPrimary }]}>Recent Sessions</Text>
              <Text style={[s.sessionsCount, { color: theme.textMuted }]}>{sessions.length} total</Text>
            </View>
            {sessions.slice(0, 5).map((sess) => (
              <View key={sess.id} style={[s.sessionItem, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <View style={[s.sessionDot, { backgroundColor: Colors.emerald[700] }]} />
                <View style={{ flex: 1 }}>
                  <Text style={[s.sessionPhrase, { color: theme.textPrimary }]}>{sess.phrase.transliteration}</Text>
                  <Text style={[s.sessionDate, { color: theme.textMuted }]}>
                    {new Date(sess.date).toLocaleDateString()} · {new Date(sess.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
                <View style={[s.sessionCountBadge, { backgroundColor: 'rgba(16,185,129,0.1)' }]}>
                  <Text style={s.sessionCountText}>{sess.count}×</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* ── Custom target modal ─────────────────────────────────────────────── */}
      <Modal visible={showCustomTarget} transparent animationType="fade" onRequestClose={() => setShowCustomTarget(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.customOverlay}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setShowCustomTarget(false)} />
          <View style={[s.customBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
            {/* Handle */}
            <View style={[s.customHandle, { backgroundColor: theme.border }]} />

            {/* Title */}
            <View style={s.customTitleRow}>
              <View style={[s.customIconBox, { backgroundColor: 'rgba(251,191,36,0.1)' }]}>
                <Ionicons name="create-outline" size={20} color={Colors.gold[400]} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[s.customTitle, { color: theme.textPrimary }]}>Custom Target</Text>
                <Text style={[s.customSub, { color: theme.textMuted }]}>Set any count you want</Text>
              </View>
              <TouchableOpacity onPress={() => setShowCustomTarget(false)} style={[s.customCloseBtn, { backgroundColor: theme.elevated }]}>
                <Ionicons name="close" size={16} color={theme.textMuted} />
              </TouchableOpacity>
            </View>

            {/* Quick presets inside modal */}
            <View style={s.customPresets}>
              {[11, 33, 66, 99, 100, 313, 500, 1000].map((n) => (
                <TouchableOpacity
                  key={n}
                  style={[s.customPresetBtn, { backgroundColor: customInput === String(n) ? 'rgba(16,185,129,0.15)' : theme.elevated, borderColor: customInput === String(n) ? Colors.emerald[500] : theme.border }]}
                  onPress={() => { setCustomInput(String(n)); setCustomError(''); }}
                >
                  <Text style={[s.customPresetText, { color: customInput === String(n) ? Colors.emerald[400] : theme.textSecondary }]}>{n}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Input */}
            <View style={[s.customInputWrapper, { backgroundColor: theme.elevated, borderColor: customError ? Colors.error : theme.border }]}>
              <Ionicons name="keypad-outline" size={18} color={customError ? Colors.error : theme.textMuted} />
              <TextInput
                style={[s.customInput, { color: theme.textPrimary }]}
                value={customInput}
                onChangeText={(t) => { setCustomInput(t.replace(/[^0-9]/g, '')); setCustomError(''); }}
                placeholder="Enter any number…"
                placeholderTextColor={theme.textMuted}
                keyboardType="number-pad"
                maxLength={5}
                autoFocus
                selectTextOnFocus
              />
              {customInput.length > 0 && (
                <TouchableOpacity onPress={() => setCustomInput('')}>
                  <Ionicons name="close-circle" size={16} color={theme.textMuted} />
                </TouchableOpacity>
              )}
            </View>

            {customError ? (
              <View style={s.customErrorRow}>
                <Ionicons name="alert-circle-outline" size={14} color={Colors.error} />
                <Text style={s.customErrorText}>{customError}</Text>
              </View>
            ) : null}

            {/* Buttons */}
            <View style={s.customBtns}>
              <TouchableOpacity
                style={[s.customCancelBtn, { backgroundColor: theme.elevated, borderColor: theme.border }]}
                onPress={() => setShowCustomTarget(false)}
              >
                <Text style={[s.customCancelText, { color: theme.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.customSaveBtn, !customInput.trim() && { opacity: 0.4 }]}
                onPress={handleCustomTargetSave}
                disabled={!customInput.trim()}
              >
                <Ionicons name="checkmark" size={16} color="#fff" />
                <Text style={s.customSaveText}>Set Target</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ── Phrase picker modal ─────────────────────────────────────────────── */}
      <Modal visible={showPhrases} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowPhrases(false)}>
        <View style={[s.modal, { backgroundColor: theme.bg }]}>
          <View style={[s.modalHeader, { borderBottomColor: theme.border }]}>
            <View>
              <Text style={[s.modalTitle, { color: theme.textPrimary }]}>Choose Dhikr</Text>
              <Text style={[s.modalSub, { color: theme.textMuted }]}>{TASBIH_PHRASES.length} phrases available</Text>
            </View>
            <TouchableOpacity onPress={() => setShowPhrases(false)} style={[s.modalCloseBtn, { backgroundColor: theme.card }]}>
              <Ionicons name="close" size={18} color={theme.textMuted} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={TASBIH_PHRASES}
            keyExtractor={(item) => item.arabic}
            renderItem={renderPhrase}
            contentContainerStyle={{ padding: Spacing.xl, gap: Spacing.md }}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: Spacing['3xl'] },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.xl, paddingTop: Spacing.base, paddingBottom: Spacing.md },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  headerIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: Typography['2xl'], fontWeight: '800' },
  vibBtn: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  phraseCard: { marginHorizontal: Spacing.xl, backgroundColor: 'rgba(251,191,36,0.05)', borderRadius: BorderRadius['2xl'], padding: Spacing.xl, borderWidth: 1, borderColor: 'rgba(251,191,36,0.18)', gap: Spacing.sm, marginBottom: Spacing.xl },
  phraseCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  phraseCardArabic: { flex: 1, fontSize: 26, color: Colors.gold[300], lineHeight: 44 },
  changePill: { flexDirection: 'row', alignItems: 'center', gap: 3, borderRadius: BorderRadius.full, paddingHorizontal: Spacing.sm, paddingVertical: 4 },
  changePillText: { fontSize: Typography.xs, color: Colors.emerald[400], fontWeight: '700' },
  phraseCardTranslit: { fontSize: Typography.md, fontWeight: '700' },
  phraseCardTranslation: { fontSize: Typography.sm, fontStyle: 'italic', lineHeight: 20 },
  counterSection: { alignItems: 'center', gap: Spacing.xl, paddingHorizontal: Spacing.xl },
  ringWrapper: { position: 'relative', alignItems: 'center', justifyContent: 'center' },
  ringOuter: { width: 160, height: 160, borderRadius: 80, borderWidth: 5, alignItems: 'center', justifyContent: 'center' },
  ringFill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 80 },
  ringInner: { alignItems: 'center' },
  countNum: { fontSize: 56, fontWeight: '900', lineHeight: 64 },
  countOf: { fontSize: Typography.base },
  progressArc: { position: 'absolute', width: 170, height: 170, borderRadius: 85, borderWidth: 3, borderColor: Colors.emerald[500] },
  tapBtn: {
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: Colors.emerald[800],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: Colors.emerald[500],
    shadowColor: Colors.emerald[400],
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.65,
    shadowRadius: 32,
    elevation: 18,
    overflow: 'hidden',
  },
  tapBtnGlow: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(16,185,129,0.18)',
  },
  tapBtnInner: {
    alignItems: 'center',
    gap: 5,
  },
  tapBtnArabic: { fontSize: 22, color: '#fff', fontWeight: '800', textAlign: 'center', paddingHorizontal: Spacing.md, letterSpacing: 0.5, textShadowColor: 'rgba(16,185,129,0.6)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 8 },
  tapBtnDivider: { width: 36, height: 1.5, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 1, marginVertical: 2 },
  tapBtnTranslit: { fontSize: Typography.sm, color: 'rgba(255,255,255,0.9)', fontWeight: '700', letterSpacing: 0.3 },
  tapBtnSub: { fontSize: Typography.xs, color: 'rgba(255,255,255,0.5)', marginTop: 2, letterSpacing: 0.5 },
  completedArea: { alignItems: 'center', gap: Spacing.md },
  completedBadge: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, borderRadius: BorderRadius.full, paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, borderWidth: 1 },
  completedText: { fontSize: Typography.base, color: Colors.emerald[400], fontWeight: '700' },
  controls: { flexDirection: 'row', gap: Spacing.md },
  ctrlBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, borderRadius: BorderRadius.xl, paddingVertical: Spacing.md, borderWidth: 1 },
  ctrlBtnText: { fontSize: Typography.base, fontWeight: '600' },
  sessionsSection: { paddingHorizontal: Spacing.xl, marginTop: Spacing.xl },
  sessionsTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  sessionsTitle: { fontSize: Typography.md, fontWeight: '800' },
  sessionsCount: { fontSize: Typography.xs },
  sessionItem: { flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.xl, padding: Spacing.md, marginBottom: Spacing.sm, borderWidth: 1, gap: Spacing.md },
  sessionDot: { width: 8, height: 8, borderRadius: 4 },
  sessionPhrase: { fontSize: Typography.base, fontWeight: '600' },
  sessionDate: { fontSize: Typography.xs, marginTop: 2 },
  sessionCountBadge: { borderRadius: BorderRadius.lg, paddingHorizontal: Spacing.sm, paddingVertical: 4 },
  sessionCountText: { fontSize: Typography.sm, color: Colors.emerald[400], fontWeight: '700' },
  modal: { flex: 1 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.xl, borderBottomWidth: 1 },
  modalTitle: { fontSize: Typography.xl, fontWeight: '800' },
  modalSub: { fontSize: Typography.xs, marginTop: 2 },
  modalCloseBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  phraseItem: { borderRadius: BorderRadius.xl, padding: Spacing.lg, borderWidth: 1, gap: Spacing.xs },
  phraseItemTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  phraseArabic: { flex: 1, fontSize: 22, color: Colors.gold[300], lineHeight: 36 },
  countBadge: { borderRadius: BorderRadius.full, paddingHorizontal: Spacing.sm, paddingVertical: 3 },
  countBadgeText: { fontSize: Typography.xs, fontWeight: '700' },
  phraseTranslit: { fontSize: Typography.base, fontWeight: '600' },
  phraseTranslation: { fontSize: Typography.sm, fontStyle: 'italic' },
  activeIndicator: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: Spacing.xs },
  activeText: { fontSize: Typography.xs, color: Colors.emerald[400], fontWeight: '600' },
  // Target picker
  targetSection: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.xl },
  targetHeader: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: Spacing.sm },
  targetLabel: { fontSize: Typography.xs, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
  targetRow: { gap: Spacing.sm },
  targetChip: { borderRadius: BorderRadius.xl, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderWidth: 1, alignItems: 'center', minWidth: 72 },
  targetChipNum: { fontSize: Typography.md, fontWeight: '800' },
  targetChipDesc: { fontSize: 10, fontWeight: '600', marginTop: 2 },
  targetChipCustom: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: BorderRadius.xl, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderWidth: 1, borderStyle: 'dashed' },
  targetChipCustomText: { fontSize: Typography.xs, fontWeight: '700' },
  // Custom target modal
  customOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.55)' },
  customBox: { borderTopLeftRadius: BorderRadius['2xl'], borderTopRightRadius: BorderRadius['2xl'], borderWidth: 1, padding: Spacing.xl, paddingBottom: Spacing['3xl'], gap: Spacing.lg },
  customHandle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: Spacing.xs },
  customTitleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  customIconBox: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  customTitle: { fontSize: Typography.lg, fontWeight: '800' },
  customSub: { fontSize: Typography.xs, marginTop: 2 },
  customCloseBtn: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  customPresets: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  customPresetBtn: { borderRadius: BorderRadius.lg, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderWidth: 1, minWidth: 56, alignItems: 'center' },
  customPresetText: { fontSize: Typography.sm, fontWeight: '700' },
  customInputWrapper: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, borderRadius: BorderRadius.xl, borderWidth: 1.5, paddingHorizontal: Spacing.md, paddingVertical: Spacing.md },
  customInput: { flex: 1, fontSize: Typography['2xl'], fontWeight: '800', letterSpacing: 1 },
  customErrorRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  customErrorText: { fontSize: Typography.sm, color: Colors.error },
  customBtns: { flexDirection: 'row', gap: Spacing.md },
  customCancelBtn: { flex: 1, borderRadius: BorderRadius.xl, borderWidth: 1, paddingVertical: Spacing.md, alignItems: 'center' },
  customCancelText: { fontSize: Typography.base, fontWeight: '600' },
  customSaveBtn: { flex: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: BorderRadius.xl, backgroundColor: Colors.emerald[600], paddingVertical: Spacing.md, shadowColor: Colors.emerald[500], shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 8, elevation: 6 },
  customSaveText: { color: '#fff', fontWeight: '800', fontSize: Typography.base },
});
