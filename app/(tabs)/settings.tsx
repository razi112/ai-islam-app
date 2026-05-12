import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, TextInput, Modal, Image, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuthStore } from '../../store/authStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useTheme } from '../../hooks/useTheme';
import { Colors, Typography, Spacing, BorderRadius, PREMIUM_THEMES, ThemeId } from '../../constants/theme';
import {
  schedulePrayerNotifications,
  cancelPrayerNotifications,
  requestNotificationPermission,
} from '../../lib/notifications';
import { ThemePicker } from '../../components/ui';
import * as Location from 'expo-location';

const THEME_LIST = Object.values(PREMIUM_THEMES);

// ── Inline theme grid (lives inside the Appearance card) ─────────────────────
function ThemeGrid() {
  const { premiumTheme } = useTheme();
  const currentThemeId = useSettingsStore((s) => s.settings.themeId);
  const { setTheme } = useSettingsStore();

  return (
    <View style={tg.grid}>
      {THEME_LIST.map((t) => {
        const active = currentThemeId === t.id;
        return (
          <TouchableOpacity
            key={t.id}
            onPress={() => setTheme(t.id as ThemeId)}
            activeOpacity={0.8}
            style={[
              tg.card,
              {
                backgroundColor: t.card,
                borderColor: active ? t.accent : t.border,
                borderWidth: active ? 2 : 1,
              },
            ]}
          >
            {/* Swatch strip */}
            <View style={tg.swatches}>
              <View style={[tg.swatch, { backgroundColor: t.bg }]} />
              <View style={[tg.swatch, { backgroundColor: t.accent }]} />
              <View style={[tg.swatch, { backgroundColor: t.accentSecondary }]} />
            </View>
            {/* Label row */}
            <View style={tg.labelRow}>
              <Text style={tg.emoji}>{t.emoji}</Text>
              <Text style={[tg.name, { color: t.textPrimary }]} numberOfLines={1}>
                {t.name}
              </Text>
              {active && (
                <View style={[tg.check, { backgroundColor: t.accent }]}>
                  <Ionicons name="checkmark" size={10} color="#fff" />
                </View>
              )}
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const tg = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.md,
  },
  card: {
    width: '30%',
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    padding: Spacing.xs,
  },
  swatches: {
    flexDirection: 'row',
    height: 20,
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
    marginBottom: Spacing.xs,
  },
  swatch: { flex: 1 },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  emoji: { fontSize: 11 },
  name: { flex: 1, fontSize: 9, fontWeight: '700' },
  check: {
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

type Ion = React.ComponentProps<typeof Ionicons>['name'];

interface RowProps {
  icon: Ion; iconBg?: string; iconColor?: string;
  label: string; value?: string;
  onPress?: () => void; rightElement?: React.ReactNode;
  danger?: boolean; disabled?: boolean;
  theme: ReturnType<typeof useTheme>['theme'];
}

function Row({ icon, iconBg, iconColor, label, value, onPress, rightElement, danger, disabled, theme }: RowProps) {
  const color = danger ? Colors.error : disabled ? theme.textMuted : (iconColor ?? Colors.emerald[400]);
  return (
    <TouchableOpacity
      style={[s.row, { backgroundColor: theme.card }]}
      onPress={onPress}
      disabled={disabled || (!onPress && !rightElement)}
      activeOpacity={0.7}
    >
      <View style={[s.iconBox, { backgroundColor: iconBg ?? theme.elevated }]}>
        <Ionicons name={icon} size={17} color={color} />
      </View>
      <Text style={[s.rowLabel, { color: danger ? Colors.error : disabled ? theme.textMuted : theme.textPrimary }]}>{label}</Text>
      <View style={s.rowRight}>
        {value ? <Text style={[s.rowValue, { color: theme.textMuted }]} numberOfLines={1}>{value}</Text> : null}
        {rightElement}
        {onPress && !rightElement && !disabled && <Ionicons name="chevron-forward" size={15} color={theme.textMuted} />}
        {disabled && <Ionicons name="lock-closed-outline" size={13} color={theme.textMuted} />}
      </View>
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const { user, signOut, updateProfile } = useAuthStore();
  const { settings, updateSettings, toggleTheme, isDark } = useSettingsStore();
  const { theme } = useTheme();

  const [editModal, setEditModal] = useState(false);
  const [editName, setEditName] = useState(user?.name ?? '');
  const [saving, setSaving] = useState(false);

  const Divider = () => <View style={[s.divider, { backgroundColor: theme.border }]} />;

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission needed', 'Please allow access to your photo library.'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1, 1], quality: 0.7 });
    if (!result.canceled && result.assets[0]) await updateProfile({ avatar_url: result.assets[0].uri });
  };

  const handleSaveName = async () => {
    const trimmed = editName.trim();
    if (!trimmed) { Alert.alert('Name cannot be empty'); return; }
    setSaving(true);
    await updateProfile({ name: trimmed });
    setSaving(false);
    setEditModal(false);
  };

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: async () => { await signOut(); router.replace('/(auth)/welcome'); } },
    ]);
  };

  // ── Notification helpers ──────────────────────────────────────────────────
  const getCoords = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return null;
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      return { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
    } catch { return null; }
  };

  const handleToggleNotifications = async (value: boolean) => {
    if (value) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        Alert.alert('Permission Required', 'Please enable notifications for Falak in your device Settings.');
        return;
      }
      await updateSettings({ notifications_enabled: true });
      // Re-schedule azan if it was also enabled
      if (settings.azan_notifications) {
        const coords = await getCoords();
        if (coords) await schedulePrayerNotifications(coords);
      }
    } else {
      await cancelPrayerNotifications();
      await updateSettings({ notifications_enabled: false, azan_notifications: false });
    }
  };

  const handleToggleAzan = async (value: boolean) => {
    if (value) {
      if (!settings.notifications_enabled) {
        Alert.alert('Enable Notifications First', 'Please turn on Notifications before enabling Azan alerts.');
        return;
      }
      const granted = await requestNotificationPermission();
      if (!granted) {
        Alert.alert('Permission Required', 'Please enable notifications for Falak in your device Settings.');
        return;
      }
      await updateSettings({ azan_notifications: true });
      const coords = await getCoords();
      if (coords) {
        await schedulePrayerNotifications(coords);
        Alert.alert('Azan Alerts On ✓', 'Prayer time notifications scheduled for the next 7 days.');
      } else {
        Alert.alert('Location Needed', 'Could not get your location. Prayer notifications will use Mecca as default.', [
          {
            text: 'Use Mecca',
            onPress: async () => {
              await schedulePrayerNotifications({ latitude: 21.3891, longitude: 39.8579 });
            },
          },
          { text: 'Cancel', style: 'cancel', onPress: () => updateSettings({ azan_notifications: false }) },
        ]);
      }
    } else {
      await cancelPrayerNotifications();
      await updateSettings({ azan_notifications: false });
    }
  };

  return (
    <SafeAreaView style={[s.container, { backgroundColor: theme.bg }]}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <View style={s.header}>
          <Text style={[s.title, { color: theme.textPrimary }]}>Settings</Text>
        </View>

        {/* ── Profile hero ────────────────────────────────────────────────── */}
        <View style={s.profileHero}>
          <TouchableOpacity
            style={[s.profileCard, { backgroundColor: theme.card, borderColor: theme.border }]}
            onPress={() => { setEditName(user?.name ?? ''); setEditModal(true); }}
            activeOpacity={0.85}
          >
            {/* Avatar */}
            <View style={s.avatarWrapper}>
              {user?.avatar_url ? (
                <Image source={{ uri: user.avatar_url }} style={s.avatarImg} />
              ) : (
                <View style={[s.avatarFallback, { backgroundColor: Colors.emerald[700] }]}>
                  <Text style={s.avatarInitial}>{user?.name?.charAt(0).toUpperCase() ?? 'G'}</Text>
                </View>
              )}
              <TouchableOpacity style={[s.cameraBadge, { backgroundColor: Colors.emerald[600] }]} onPress={handlePickImage}>
                <Ionicons name="camera" size={11} color="#fff" />
              </TouchableOpacity>
            </View>

            {/* Info */}
            <View style={s.profileInfo}>
              <Text style={[s.profileName, { color: theme.textPrimary }]}>{user?.name ?? 'Guest'}</Text>
              <Text style={[s.profileEmail, { color: theme.textMuted }]} numberOfLines={1}>{user?.email ?? 'Guest account'}</Text>
              <View style={[s.profileBadge, { backgroundColor: 'rgba(16,185,129,0.1)' }]}>
                <View style={s.profileBadgeDot} />
                <Text style={s.profileBadgeText}>{user?.is_guest ? 'Guest' : 'Member'}</Text>
              </View>
            </View>

            <View style={[s.editBtn, { backgroundColor: theme.elevated }]}>
              <Ionicons name="pencil" size={14} color={Colors.emerald[400]} />
            </View>
          </TouchableOpacity>
        </View>

        {/* ── Profile settings ────────────────────────────────────────────── */}
        <View style={s.section}>
          <Text style={[s.sectionTitle, { color: theme.textMuted }]}>Profile</Text>
          <View style={[s.sectionCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Row icon="person-outline" iconBg="rgba(16,185,129,0.1)" label="Display Name" value={user?.name ?? '—'} theme={theme} onPress={() => { setEditName(user?.name ?? ''); setEditModal(true); }} />
            <Divider />
            <Row icon="mail-outline" iconBg="rgba(59,130,246,0.1)" iconColor={Colors.info} label="Email" value={user?.email ?? 'Not set'} theme={theme} disabled />
            <Divider />
            <Row icon="image-outline" iconBg="rgba(251,191,36,0.1)" iconColor={Colors.gold[400]} label="Profile Photo" value="Change" theme={theme} onPress={handlePickImage} />
            {user?.is_guest && (
              <>
                <Divider />
                <Row icon="person-add-outline" iconBg="rgba(16,185,129,0.1)" label="Create Account" theme={theme} onPress={() => router.push('/(auth)/sign-up')} />
              </>
            )}
          </View>
        </View>

        {/* ── Appearance ──────────────────────────────────────────────────── */}
        <View style={s.section}>
          <Text style={[s.sectionTitle, { color: theme.textMuted }]}>Appearance</Text>
          <View style={[s.sectionCard, { backgroundColor: theme.card, borderColor: theme.border }]}>

            {/* Theme picker row */}
            <View style={s.themeRow}>
              <View style={[s.iconBox, { backgroundColor: 'rgba(167,139,250,0.1)' }]}>
                <Ionicons name="color-palette-outline" size={17} color="#a78bfa" />
              </View>
              <Text style={[s.rowLabel, { color: theme.textPrimary }]}>App Theme</Text>
            </View>
            <ThemeGrid />
            <Divider />

            <Row icon={isDark ? 'moon' : 'sunny'} iconBg={isDark ? 'rgba(99,102,241,0.1)' : 'rgba(251,191,36,0.1)'} iconColor={isDark ? '#818cf8' : Colors.gold[400]} label="Dark Mode" theme={theme}
              rightElement={<Switch value={isDark} onValueChange={() => toggleTheme()} trackColor={{ false: theme.border, true: Colors.emerald[600] }} thumbColor={isDark ? Colors.emerald[300] : '#f4f3f4'} />}
            />
            <Divider />
            <Row icon="text-outline" iconBg="rgba(16,185,129,0.1)" label="Font Size" value={settings.font_size} theme={theme}
              onPress={() => Alert.alert('Font Size', 'Choose font size', [
                { text: 'Small', onPress: () => updateSettings({ font_size: 'small' }) },
                { text: 'Medium', onPress: () => updateSettings({ font_size: 'medium' }) },
                { text: 'Large', onPress: () => updateSettings({ font_size: 'large' }) },
                { text: 'Cancel', style: 'cancel' },
              ])}
            />
            <Divider />
            <Row icon="language-outline" iconBg="rgba(251,191,36,0.1)" iconColor={Colors.gold[400]} label="Arabic Font Size" value={settings.arabic_font_size} theme={theme}
              onPress={() => Alert.alert('Arabic Font Size', 'Choose size', [
                { text: 'Small', onPress: () => updateSettings({ arabic_font_size: 'small' }) },
                { text: 'Medium', onPress: () => updateSettings({ arabic_font_size: 'medium' }) },
                { text: 'Large', onPress: () => updateSettings({ arabic_font_size: 'large' }) },
                { text: 'Cancel', style: 'cancel' },
              ])}
            />
            <Divider />
            <Row icon="eye-outline" iconBg="rgba(16,185,129,0.1)" label="Show Transliteration" theme={theme}
              rightElement={<Switch value={settings.show_transliteration} onValueChange={(v) => updateSettings({ show_transliteration: v })} trackColor={{ false: theme.border, true: Colors.emerald[600] }} thumbColor={settings.show_transliteration ? Colors.emerald[300] : '#f4f3f4'} />}
            />
          </View>
        </View>

        {/* ── Notifications ───────────────────────────────────────────────── */}
        <View style={s.section}>
          <Text style={[s.sectionTitle, { color: theme.textMuted }]}>Notifications</Text>
          <View style={[s.sectionCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Row icon="notifications-outline" iconBg="rgba(59,130,246,0.1)" iconColor={Colors.info} label="Notifications" theme={theme}
              rightElement={<Switch value={settings.notifications_enabled} onValueChange={handleToggleNotifications} trackColor={{ false: theme.border, true: Colors.emerald[600] }} thumbColor={settings.notifications_enabled ? Colors.emerald[300] : '#f4f3f4'} />}
            />
            <Divider />
            <Row icon="volume-high-outline" iconBg="rgba(251,191,36,0.1)" iconColor={Colors.gold[400]} label="Azan Alerts" theme={theme}
              rightElement={<Switch value={settings.azan_notifications} onValueChange={handleToggleAzan} trackColor={{ false: theme.border, true: Colors.emerald[600] }} thumbColor={settings.azan_notifications ? Colors.emerald[300] : '#f4f3f4'} />}
            />
          </View>
        </View>

        {/* ── Prayer ──────────────────────────────────────────────────────── */}
        <View style={s.section}>
          <Text style={[s.sectionTitle, { color: theme.textMuted }]}>Prayer</Text>
          <View style={[s.sectionCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Row icon="calculator-outline" iconBg="rgba(16,185,129,0.1)" label="Calculation Method" value={settings.calculation_method} theme={theme}
              onPress={() => Alert.alert('Calculation Method', 'Choose method', [
                { text: 'MWL', onPress: () => updateSettings({ calculation_method: 'MWL' }) },
                { text: 'ISNA', onPress: () => updateSettings({ calculation_method: 'ISNA' }) },
                { text: 'Egypt', onPress: () => updateSettings({ calculation_method: 'Egypt' }) },
                { text: 'Makkah', onPress: () => updateSettings({ calculation_method: 'Makkah' }) },
                { text: 'Cancel', style: 'cancel' },
              ])}
            />
          </View>
        </View>

        {/* ── About ───────────────────────────────────────────────────────── */}
        <View style={s.section}>
          <Text style={[s.sectionTitle, { color: theme.textMuted }]}>About</Text>
          <View style={[s.sectionCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Row icon="information-circle-outline" iconBg="rgba(59,130,246,0.1)" iconColor={Colors.info} label="Version" value="1.0.0" theme={theme} />
            <Divider />
            <Row icon="shield-checkmark-outline" iconBg="rgba(16,185,129,0.1)" label="Privacy Policy" theme={theme} onPress={() => Alert.alert('Privacy Policy', 'Coming soon.')} />
            <Divider />
            <Row icon="document-text-outline" iconBg="rgba(251,191,36,0.1)" iconColor={Colors.gold[400]} label="Terms of Service" theme={theme} onPress={() => Alert.alert('Terms', 'Coming soon.')} />
          </View>
        </View>

        {/* ── Sign Out ────────────────────────────────────────────────────── */}
        <View style={s.section}>
          <View style={[s.sectionCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Row icon="log-out-outline" iconBg="rgba(239,68,68,0.1)" label="Sign Out" theme={theme} onPress={handleSignOut} danger />
          </View>
        </View>

        {/* Footer */}
        <View style={s.footer}>
          <View style={[s.footerIcon, { backgroundColor: 'rgba(251,191,36,0.08)' }]}>
            <Ionicons name="moon" size={18} color={Colors.gold[400]} />
          </View>
          <Text style={[s.footerText, { color: theme.textMuted }]}>Falak · Made with ♥ for the Ummah</Text>
        </View>
        <View style={{ height: Spacing['2xl'] }} />
      </ScrollView>

      {/* ── Edit Profile Modal ───────────────────────────────────────────────── */}
      <Modal visible={editModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setEditModal(false)}>
        <View style={[s.modal, { backgroundColor: theme.bg }]}>
          <View style={[s.modalHeader, { borderBottomColor: theme.border }]}>
            <TouchableOpacity onPress={() => setEditModal(false)} style={[s.modalCloseBtn, { backgroundColor: theme.card }]}>
              <Ionicons name="close" size={18} color={theme.textMuted} />
            </TouchableOpacity>
            <Text style={[s.modalTitle, { color: theme.textPrimary }]}>Edit Profile</Text>
            <TouchableOpacity onPress={handleSaveName} style={s.saveBtn} disabled={saving}>
              {saving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={s.saveBtnText}>Save</Text>}
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={s.modalBody} keyboardShouldPersistTaps="handled">
            <TouchableOpacity onPress={handlePickImage} style={s.modalAvatarWrapper} activeOpacity={0.85}>
              {user?.avatar_url ? (
                <Image source={{ uri: user.avatar_url }} style={s.modalAvatar} />
              ) : (
                <View style={[s.modalAvatarFallback, { backgroundColor: Colors.emerald[700] }]}>
                  <Text style={s.modalAvatarInitial}>{editName.charAt(0).toUpperCase() || 'G'}</Text>
                </View>
              )}
              <View style={[s.modalCameraBadge, { backgroundColor: Colors.emerald[600] }]}>
                <Ionicons name="camera" size={16} color="#fff" />
              </View>
            </TouchableOpacity>
            <Text style={[s.modalAvatarHint, { color: theme.textMuted }]}>Tap to change photo</Text>

            <View style={s.fieldGroup}>
              <Text style={[s.fieldLabel, { color: theme.textMuted }]}>Display Name</Text>
              <View style={[s.fieldInput, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Ionicons name="person-outline" size={18} color={theme.textMuted} />
                <TextInput
                  style={[s.fieldText, { color: theme.textPrimary }]}
                  value={editName}
                  onChangeText={setEditName}
                  placeholder="Enter your name"
                  placeholderTextColor={theme.textMuted}
                  autoFocus
                  maxLength={40}
                />
                {editName.length > 0 && (
                  <TouchableOpacity onPress={() => setEditName('')}>
                    <Ionicons name="close-circle" size={16} color={theme.textMuted} />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            <View style={s.fieldGroup}>
              <Text style={[s.fieldLabel, { color: theme.textMuted }]}>Email Address</Text>
              <View style={[s.fieldInput, { backgroundColor: theme.elevated, borderColor: theme.border }]}>
                <Ionicons name="mail-outline" size={18} color={theme.textMuted} />
                <Text style={[s.fieldText, { color: theme.textMuted, flex: 1 }]} numberOfLines={1}>{user?.email ?? 'Not set'}</Text>
                <Ionicons name="lock-closed-outline" size={14} color={theme.textMuted} />
              </View>
              <Text style={[s.fieldHint, { color: theme.textMuted }]}>Email address cannot be changed</Text>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.base, paddingBottom: Spacing.md },
  title: { fontSize: Typography['2xl'], fontWeight: '800' },
  profileHero: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.xl },
  profileCard: { flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius['2xl'], padding: Spacing.base, borderWidth: 1, gap: Spacing.md },
  avatarWrapper: { position: 'relative' },
  avatarImg: { width: 64, height: 64, borderRadius: 32 },
  avatarFallback: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  avatarInitial: { fontSize: 26, color: '#fff', fontWeight: '800' },
  cameraBadge: { position: 'absolute', bottom: 0, right: 0, width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  profileInfo: { flex: 1, gap: 3 },
  profileName: { fontSize: Typography.md, fontWeight: '800' },
  profileEmail: { fontSize: Typography.sm },
  profileBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: BorderRadius.full, paddingHorizontal: Spacing.sm, paddingVertical: 3, alignSelf: 'flex-start', marginTop: 2 },
  profileBadgeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.emerald[400] },
  profileBadgeText: { fontSize: 10, color: Colors.emerald[400], fontWeight: '700' },
  editBtn: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  section: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.base },
  sectionTitle: { fontSize: Typography.xs, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginBottom: Spacing.sm, paddingLeft: Spacing.xs },
  sectionCard: { borderRadius: BorderRadius.xl, borderWidth: 1, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingVertical: Spacing.md, gap: Spacing.md },
  iconBox: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  rowLabel: { flex: 1, fontSize: Typography.base, fontWeight: '500' },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, maxWidth: 150 },
  rowValue: { fontSize: Typography.sm, textTransform: 'capitalize' },
  divider: { height: 1, marginLeft: Spacing.base + 34 + Spacing.md },
  themeRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingTop: Spacing.md, paddingBottom: Spacing.sm, gap: Spacing.md },
  footer: { alignItems: 'center', paddingVertical: Spacing.xl, gap: Spacing.sm },
  footerIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  footerText: { fontSize: Typography.sm },
  modal: { flex: 1 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.xl, borderBottomWidth: 1 },
  modalCloseBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  modalTitle: { fontSize: Typography.lg, fontWeight: '800' },
  saveBtn: { backgroundColor: Colors.emerald[600], borderRadius: BorderRadius.lg, paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, minWidth: 60, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: Typography.base },
  modalBody: { padding: Spacing.xl, gap: Spacing.xl },
  modalAvatarWrapper: { alignSelf: 'center', position: 'relative', marginBottom: Spacing.xs },
  modalAvatar: { width: 96, height: 96, borderRadius: 48 },
  modalAvatarFallback: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center' },
  modalAvatarInitial: { fontSize: 40, color: '#fff', fontWeight: '800' },
  modalCameraBadge: { position: 'absolute', bottom: 2, right: 2, width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  modalAvatarHint: { textAlign: 'center', fontSize: Typography.xs, marginBottom: Spacing.md },
  fieldGroup: { gap: Spacing.sm },
  fieldLabel: { fontSize: Typography.xs, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
  fieldInput: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, borderRadius: BorderRadius.lg, borderWidth: 1, paddingHorizontal: Spacing.md, paddingVertical: Spacing.md },
  fieldText: { flex: 1, fontSize: Typography.base },
  fieldHint: { fontSize: Typography.xs, paddingLeft: Spacing.xs },
});
