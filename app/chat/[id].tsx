import React, { useEffect, useRef, useCallback } from 'react';
import { View, FlatList, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useChatStore } from '../../store/chatStore';
import { useTheme } from '../../hooks/useTheme';
import { ChatBubble } from '../../components/chat/ChatBubble';
import { ChatInput } from '../../components/chat/ChatInput';
import { ChatMessage } from '../../types';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';

const SUGGESTIONS = [
  'What is the meaning of Surah Al-Fatiha?',
  'How do I perform Wudu?',
  'What are the pillars of Islam?',
];

export default function ChatScreen() {
  const { id, initialMessage } = useLocalSearchParams<{ id: string; initialMessage?: string }>();
  const flatListRef = useRef<FlatList>(null);
  const initialSent = useRef(false);
  const { theme } = useTheme();

  const { messages, sessions, isStreaming, streamingContent, error, loadMessages, sendMessage, regenerateLastMessage, setActiveSession, clearError } = useChatStore();

  const session = sessions.find((s) => s.id === id);
  const sessionMessages: ChatMessage[] = messages[id] ?? [];

  useEffect(() => { if (id) { setActiveSession(id); loadMessages(id); } }, [id]);

  useEffect(() => {
    if (initialMessage && !initialSent.current && id) {
      initialSent.current = true;
      setTimeout(() => sendMessage(decodeURIComponent(initialMessage), id), 300);
    }
  }, [initialMessage, id]);

  useEffect(() => {
    if (sessionMessages.length > 0 || isStreaming) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [sessionMessages.length, streamingContent]);

  const handleSend = useCallback((content: string) => { if (id) sendMessage(content, id); }, [id]);

  const displayMessages: ChatMessage[] = isStreaming && streamingContent
    ? [...sessionMessages, { id: 'streaming', role: 'assistant', content: streamingContent, created_at: new Date().toISOString(), is_streaming: true }]
    : sessionMessages;

  return (
    <SafeAreaView style={[s.container, { backgroundColor: theme.bg }]} edges={['top']}>

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <View style={[s.header, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={[s.backBtn, { backgroundColor: theme.card }]}>
          <Ionicons name="arrow-back" size={20} color={theme.textPrimary} />
        </TouchableOpacity>

        <View style={s.headerCenter}>
          <View style={s.headerTitleRow}>
            <View style={s.aiDot} />
            <Text style={[s.headerTitle, { color: theme.textPrimary }]} numberOfLines={1}>
              {session?.title ?? 'AI Chat'}
            </Text>
          </View>
          <View style={s.statusRow}>
            <View style={[s.statusDot, isStreaming && s.statusDotActive]} />
            <Text style={[s.statusText, { color: theme.textMuted }]}>{isStreaming ? 'Thinking…' : 'Noor AI · Ready'}</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => id && regenerateLastMessage(id)}
          style={[s.regenBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
          disabled={isStreaming || sessionMessages.length === 0}
        >
          <Ionicons name="refresh" size={18} color={isStreaming || sessionMessages.length === 0 ? theme.textMuted : Colors.emerald[400]} />
        </TouchableOpacity>
      </View>

      {/* ── Messages ───────────────────────────────────────────────────── */}
      {displayMessages.length === 0 ? (
        <View style={s.emptyChat}>
          <View style={[s.emptyIconRing, { backgroundColor: 'rgba(251,191,36,0.08)', borderColor: 'rgba(251,191,36,0.2)' }]}>
            <Ionicons name="moon" size={44} color={Colors.gold[300]} />
          </View>
          <Text style={[s.emptyChatTitle, { color: theme.textPrimary }]}>Bismillah</Text>
          <Text style={[s.emptyChatSub, { color: theme.textMuted }]}>
            Ask me anything about Islam — Quran, Hadith, prayer, duas, and more.
          </Text>
          <View style={s.suggestions}>
            {SUGGESTIONS.map((q) => (
              <TouchableOpacity
                key={q}
                style={[s.suggestion, { backgroundColor: theme.card, borderColor: theme.border }]}
                onPress={() => handleSend(q)}
                activeOpacity={0.8}
              >
                <Ionicons name="sparkles-outline" size={14} color={Colors.emerald[400]} />
                <Text style={[s.suggestionText, { color: theme.textSecondary }]}>{q}</Text>
                <Ionicons name="arrow-forward" size={14} color={theme.textMuted} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={displayMessages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <ChatBubble message={item} isStreaming={item.is_streaming} />}
          contentContainerStyle={s.messageList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
        />
      )}

      <ChatInput onSend={handleSend} isStreaming={isStreaming} />

      {error && (
        <View style={s.errorBanner}>
          <Ionicons name="warning" size={16} color="#f87171" />
          <Text style={s.errorText}>{error}</Text>
          <TouchableOpacity onPress={clearError} style={s.errorClose}>
            <Ionicons name="close" size={16} color="#f87171" />
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingVertical: Spacing.md, borderBottomWidth: 1, gap: Spacing.sm },
  backBtn: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, gap: 2 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  aiDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.emerald[400] },
  headerTitle: { fontSize: Typography.base, fontWeight: '700', flex: 1 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  statusDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: '#64748b' },
  statusDotActive: { backgroundColor: Colors.emerald[400] },
  statusText: { fontSize: Typography.xs },
  regenBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 1 },
  messageList: { paddingVertical: Spacing.md, paddingBottom: Spacing.xl },
  emptyChat: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing['2xl'], gap: Spacing.md },
  emptyIconRing: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center', borderWidth: 1, marginBottom: Spacing.sm },
  emptyChatTitle: { fontSize: Typography['2xl'], fontWeight: '800' },
  emptyChatSub: { fontSize: Typography.base, textAlign: 'center', lineHeight: 22 },
  suggestions: { width: '100%', gap: Spacing.sm, marginTop: Spacing.md },
  suggestion: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, borderRadius: BorderRadius.xl, padding: Spacing.md, borderWidth: 1 },
  suggestionText: { flex: 1, fontSize: Typography.sm },
  errorBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(239,68,68,0.15)', borderTopWidth: 1, borderTopColor: 'rgba(239,68,68,0.3)', paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, gap: Spacing.sm },
  errorText: { flex: 1, fontSize: Typography.sm, color: '#f87171', lineHeight: 18 },
  errorClose: { padding: Spacing.xs },
});
