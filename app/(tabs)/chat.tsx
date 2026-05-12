import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, TextInput, Modal, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useChatStore } from '../../store/chatStore';
import { useTheme } from '../../hooks/useTheme';
import { ChatSession } from '../../types';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';

type Ion = React.ComponentProps<typeof Ionicons>['name'];

export default function ChatListScreen() {
  const { sessions, loadSessions, createSession, deleteSession, pinSession, renameSession } = useChatStore();
  const { theme } = useTheme();

  const [search, setSearch] = useState('');
  const [actionSession, setActionSession] = useState<ChatSession | null>(null);
  const [renameModal, setRenameModal] = useState(false);
  const [renameTarget, setRenameTarget] = useState<ChatSession | null>(null);
  const [renameText, setRenameText] = useState('');
  const [renaming, setRenaming] = useState(false);

  useEffect(() => { loadSessions(); }, []);

  const filtered = sessions.filter((s) => s.title.toLowerCase().includes(search.toLowerCase()));
  const pinned = filtered.filter((s) => s.is_pinned);
  const unpinned = filtered.filter((s) => !s.is_pinned);

  const handleNewChat = async () => {
    const session = await createSession();
    router.push(`/chat/${session.id}`);
  };

  const handleDelete = (session: ChatSession) => {
    setActionSession(null);
    Alert.alert('Delete Chat', `Delete "${session.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteSession(session.id) },
    ]);
  };

  const startRename = (session: ChatSession) => {
    setActionSession(null);
    setRenameTarget(session);
    setRenameText(session.title);
    setRenameModal(true);
  };

  const confirmRename = async () => {
    const trimmed = renameText.trim();
    if (!trimmed || !renameTarget) return;
    setRenaming(true);
    await renameSession(renameTarget.id, trimmed);
    setRenaming(false);
    setRenameModal(false);
    setRenameTarget(null);
  };

  const renderSession = ({ item, section }: { item: ChatSession; section?: string }) => (
    <TouchableOpacity
      style={[s.sessionCard, { backgroundColor: theme.card, borderColor: item.is_pinned ? Colors.gold[700] + '66' : theme.border }]}
      onPress={() => router.push(`/chat/${item.id}`)}
      onLongPress={() => setActionSession(item)}
      activeOpacity={0.8}
    >
      <View style={[s.sessionIcon, { backgroundColor: item.is_pinned ? 'rgba(251,191,36,0.1)' : 'rgba(16,185,129,0.1)' }]}>
        <Ionicons
          name={item.is_pinned ? 'pin' : 'chatbubble-ellipses-outline'}
          size={18}
          color={item.is_pinned ? Colors.gold[400] : Colors.emerald[400]}
        />
      </View>
      <View style={s.sessionInfo}>
        <Text style={[s.sessionTitle, { color: theme.textPrimary }]} numberOfLines={1}>{item.title}</Text>
        {item.last_message ? (
          <Text style={[s.sessionPreview, { color: theme.textMuted }]} numberOfLines={1}>{item.last_message}</Text>
        ) : null}
        <View style={s.sessionMeta}>
          <Text style={[s.sessionDate, { color: theme.textMuted }]}>{new Date(item.updated_at).toLocaleDateString()}</Text>
          {item.message_count ? (
            <View style={[s.msgCountBadge, { backgroundColor: theme.elevated }]}>
              <Text style={[s.msgCountText, { color: theme.textMuted }]}>{item.message_count} msgs</Text>
            </View>
          ) : null}
        </View>
      </View>
      <View style={s.inlineActions}>
        <TouchableOpacity style={[s.inlineBtn, { backgroundColor: 'rgba(16,185,129,0.08)' }]} onPress={() => startRename(item)}>
          <Ionicons name="pencil" size={14} color={Colors.emerald[400]} />
        </TouchableOpacity>
        <TouchableOpacity style={[s.inlineBtn, { backgroundColor: 'rgba(239,68,68,0.08)' }]} onPress={() => handleDelete(item)}>
          <Ionicons name="trash-outline" size={14} color={Colors.error} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[s.container, { backgroundColor: theme.bg }]}>

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <View style={s.header}>
        <View>
          <Text style={[s.title, { color: theme.textPrimary }]}>AI Chat</Text>
          <Text style={[s.subtitle, { color: theme.textMuted }]}>{sessions.length} conversation{sessions.length !== 1 ? 's' : ''}</Text>
        </View>
        <TouchableOpacity style={s.newBtn} onPress={handleNewChat} activeOpacity={0.85}>
          <Ionicons name="add" size={18} color="#fff" />
          <Text style={s.newBtnText}>New Chat</Text>
        </TouchableOpacity>
      </View>

      {/* ── Search ─────────────────────────────────────────────────────── */}
      <View style={[s.searchBar, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Ionicons name="search-outline" size={16} color={theme.textMuted} />
        <TextInput
          style={[s.searchInput, { color: theme.textPrimary }]}
          value={search}
          onChangeText={setSearch}
          placeholder="Search conversations…"
          placeholderTextColor={theme.textMuted}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={16} color={theme.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* ── List ───────────────────────────────────────────────────────── */}
      {filtered.length === 0 ? (
        <View style={s.empty}>
          <View style={[s.emptyIcon, { backgroundColor: theme.card }]}>
            <Ionicons name="chatbubbles-outline" size={44} color={theme.textMuted} />
          </View>
          <Text style={[s.emptyTitle, { color: theme.textPrimary }]}>No conversations yet</Text>
          <Text style={[s.emptySub, { color: theme.textMuted }]}>Ask anything about Islam — Quran, Hadith, prayer, and more</Text>
          <TouchableOpacity style={s.startBtn} onPress={handleNewChat} activeOpacity={0.85}>
            <Ionicons name="sparkles" size={16} color="#fff" />
            <Text style={s.startBtnText}>Start Chatting</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={[...pinned, ...unpinned]}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => renderSession({ item })}
          contentContainerStyle={s.list}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={pinned.length > 0 ? (
            <View style={s.sectionLabel}>
              <Ionicons name="pin" size={12} color={Colors.gold[400]} />
              <Text style={[s.sectionLabelText, { color: theme.textMuted }]}>Pinned</Text>
            </View>
          ) : null}
        />
      )}

      {/* ── Action Sheet ─────────────────────────────────────────────────── */}
      <Modal visible={!!actionSession} transparent animationType="fade" onRequestClose={() => setActionSession(null)}>
        <TouchableOpacity style={s.overlay} activeOpacity={1} onPress={() => setActionSession(null)}>
          <TouchableOpacity activeOpacity={1} style={[s.sheet, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={[s.sheetHandle, { backgroundColor: theme.border }]} />
            <Text style={[s.sheetTitle, { color: theme.textMuted }]} numberOfLines={1}>{actionSession?.title}</Text>
            <View style={[s.sheetDivider, { backgroundColor: theme.border }]} />

            {[
              { icon: 'pencil' as Ion, label: 'Rename', color: Colors.emerald[400], bg: 'rgba(16,185,129,0.1)', onPress: () => actionSession && startRename(actionSession) },
              { icon: (actionSession?.is_pinned ? 'pin' : 'pin-outline') as Ion, label: actionSession?.is_pinned ? 'Unpin' : 'Pin', color: Colors.gold[400], bg: 'rgba(251,191,36,0.1)', onPress: () => { if (actionSession) { pinSession(actionSession.id); setActionSession(null); } } },
              { icon: 'trash-outline' as Ion, label: 'Delete', color: Colors.error, bg: 'rgba(239,68,68,0.1)', onPress: () => actionSession && handleDelete(actionSession) },
            ].map((action) => (
              <TouchableOpacity key={action.label} style={s.sheetRow} onPress={action.onPress}>
                <View style={[s.sheetIconBox, { backgroundColor: action.bg }]}>
                  <Ionicons name={action.icon} size={18} color={action.color} />
                </View>
                <Text style={[s.sheetLabel, { color: action.label === 'Delete' ? Colors.error : theme.textPrimary }]}>{action.label}</Text>
                <Ionicons name="chevron-forward" size={16} color={theme.textMuted} />
              </TouchableOpacity>
            ))}

            <View style={[s.sheetDivider, { backgroundColor: theme.border }]} />
            <TouchableOpacity style={[s.sheetRow, { justifyContent: 'center' }]} onPress={() => setActionSession(null)}>
              <Text style={[s.sheetLabel, { color: theme.textMuted }]}>Cancel</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* ── Rename Modal ──────────────────────────────────────────────────── */}
      <Modal visible={renameModal} transparent animationType="fade" onRequestClose={() => { setRenameModal(false); setRenameTarget(null); }}>
        <TouchableOpacity style={s.overlay} activeOpacity={1} onPress={() => { setRenameModal(false); setRenameTarget(null); }}>
          <TouchableOpacity activeOpacity={1} style={[s.renameBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={s.renameHeader}>
              <View style={[s.renameIconBox, { backgroundColor: 'rgba(16,185,129,0.1)' }]}>
                <Ionicons name="pencil" size={20} color={Colors.emerald[400]} />
              </View>
              <Text style={[s.renameTitle, { color: theme.textPrimary }]}>Rename Chat</Text>
            </View>
            <View style={[s.renameInput, { backgroundColor: theme.elevated, borderColor: theme.border }]}>
              <Ionicons name="chatbubble-outline" size={16} color={theme.textMuted} />
              <TextInput
                style={[s.renameText, { color: theme.textPrimary }]}
                value={renameText}
                onChangeText={setRenameText}
                placeholder="Enter new name"
                placeholderTextColor={theme.textMuted}
                autoFocus
                maxLength={60}
                selectTextOnFocus
              />
              {renameText.length > 0 && (
                <TouchableOpacity onPress={() => setRenameText('')}>
                  <Ionicons name="close-circle" size={16} color={theme.textMuted} />
                </TouchableOpacity>
              )}
            </View>
            <View style={s.renameBtns}>
              <TouchableOpacity style={[s.renameCancelBtn, { borderColor: theme.border, backgroundColor: theme.elevated }]} onPress={() => { setRenameModal(false); setRenameTarget(null); }}>
                <Text style={[s.renameCancelText, { color: theme.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.renameSaveBtn, !renameText.trim() && { opacity: 0.4 }]} onPress={confirmRename} disabled={!renameText.trim() || renaming}>
                {renaming ? <ActivityIndicator size="small" color="#fff" /> : <><Ionicons name="checkmark" size={16} color="#fff" /><Text style={s.renameSaveText}>Save</Text></>}
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.xl, paddingTop: Spacing.base, paddingBottom: Spacing.md },
  title: { fontSize: Typography['2xl'], fontWeight: '800' },
  subtitle: { fontSize: Typography.sm, marginTop: 2 },
  newBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.emerald[600], borderRadius: BorderRadius.xl, paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, shadowColor: Colors.emerald[500], shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  newBtnText: { color: '#fff', fontWeight: '700', fontSize: Typography.sm },
  searchBar: { flexDirection: 'row', alignItems: 'center', marginHorizontal: Spacing.xl, marginBottom: Spacing.base, borderRadius: BorderRadius.xl, paddingHorizontal: Spacing.md, borderWidth: 1, gap: Spacing.sm },
  searchInput: { flex: 1, fontSize: Typography.base, paddingVertical: Spacing.md },
  list: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing['2xl'], gap: Spacing.sm },
  sectionLabel: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: Spacing.sm },
  sectionLabelText: { fontSize: Typography.xs, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
  sessionCard: { flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.xl, padding: Spacing.md, borderWidth: 1, gap: Spacing.sm },
  sessionIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  sessionInfo: { flex: 1, gap: 2, minWidth: 0 },
  sessionTitle: { fontSize: Typography.base, fontWeight: '700' },
  sessionPreview: { fontSize: Typography.sm },
  sessionMeta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: 2 },
  sessionDate: { fontSize: Typography.xs },
  msgCountBadge: { borderRadius: BorderRadius.full, paddingHorizontal: 6, paddingVertical: 2 },
  msgCountText: { fontSize: 10, fontWeight: '600' },
  inlineActions: { flexDirection: 'row', gap: Spacing.xs, flexShrink: 0 },
  inlineBtn: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing['3xl'], gap: Spacing.md },
  emptyIcon: { width: 96, height: 96, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: Typography.xl, fontWeight: '800' },
  emptySub: { fontSize: Typography.base, textAlign: 'center', lineHeight: 22 },
  startBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.emerald[600], borderRadius: BorderRadius.xl, paddingHorizontal: Spacing['2xl'], paddingVertical: Spacing.md, marginTop: Spacing.md, shadowColor: Colors.emerald[500], shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  startBtnText: { color: '#fff', fontWeight: '700', fontSize: Typography.base },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end', paddingBottom: Spacing['2xl'], paddingHorizontal: Spacing.xl },
  sheet: { borderRadius: BorderRadius['2xl'], borderWidth: 1, overflow: 'hidden', paddingBottom: Spacing.sm },
  sheetHandle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginTop: Spacing.md, marginBottom: Spacing.sm },
  sheetTitle: { fontSize: Typography.sm, fontWeight: '600', textAlign: 'center', paddingVertical: Spacing.sm, paddingHorizontal: Spacing.xl },
  sheetDivider: { height: 1 },
  sheetRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.base, paddingHorizontal: Spacing.xl, gap: Spacing.md },
  sheetIconBox: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  sheetLabel: { flex: 1, fontSize: Typography.md, fontWeight: '500' },
  renameBox: { borderRadius: BorderRadius['2xl'], borderWidth: 1, padding: Spacing.xl, gap: Spacing.base, marginHorizontal: Spacing.xs },
  renameHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.xs },
  renameIconBox: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  renameTitle: { fontSize: Typography.lg, fontWeight: '800' },
  renameInput: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, borderRadius: BorderRadius.lg, borderWidth: 1, paddingHorizontal: Spacing.md, paddingVertical: Spacing.md },
  renameText: { flex: 1, fontSize: Typography.base },
  renameBtns: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.xs },
  renameCancelBtn: { flex: 1, borderRadius: BorderRadius.lg, borderWidth: 1, paddingVertical: Spacing.md, alignItems: 'center' },
  renameCancelText: { fontSize: Typography.base, fontWeight: '500' },
  renameSaveBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: BorderRadius.lg, backgroundColor: Colors.emerald[600], paddingVertical: Spacing.md },
  renameSaveText: { color: '#fff', fontWeight: '700', fontSize: Typography.base },
});
