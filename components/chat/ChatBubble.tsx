import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Share, Clipboard } from 'react-native';
import Markdown from 'react-native-markdown-display';
import { Ionicons } from '@expo/vector-icons';
import { ChatMessage } from '../../types';
import { Colors, BorderRadius, Typography, Spacing } from '../../constants/theme';
import { useTheme } from '../../hooks/useTheme';

interface ChatBubbleProps {
  message: ChatMessage;
  isStreaming?: boolean;
}

export function ChatBubble({ message, isStreaming }: ChatBubbleProps) {
  const isUser = message.role === 'user';
  const { theme, isDark } = useTheme();

  const handleCopy = () => Clipboard.setString(message.content);
  const handleShare = async () => Share.share({ message: message.content });

  // Markdown styles depend on current theme
  const mdStyles = {
    body: {
      color: theme.textPrimary,
      fontSize: Typography.base,
      lineHeight: 22,
    },
    heading1: {
      color: Colors.gold[300],
      fontSize: Typography.lg,
      fontWeight: '700' as const,
      marginBottom: Spacing.sm,
    },
    heading2: {
      color: Colors.emerald[isDark ? 300 : 600],
      fontSize: Typography.md,
      fontWeight: '600' as const,
      marginBottom: Spacing.xs,
    },
    strong: {
      color: theme.textPrimary,
      fontWeight: '700' as const,
    },
    em: {
      color: isDark ? Colors.gold[200] : Colors.gold[600],
      fontStyle: 'italic' as const,
    },
    blockquote: {
      backgroundColor: theme.elevated,
      borderLeftColor: Colors.emerald[500],
      borderLeftWidth: 3,
      paddingLeft: Spacing.md,
      paddingVertical: Spacing.xs,
      marginVertical: Spacing.xs,
    },
    code_inline: {
      backgroundColor: theme.elevated,
      color: Colors.emerald[isDark ? 300 : 700],
      borderRadius: 4,
      paddingHorizontal: 4,
      fontSize: Typography.sm,
    },
    bullet_list: { marginVertical: Spacing.xs },
    list_item: { color: theme.textPrimary, marginBottom: 4 },
  };

  return (
    <View style={[s.container, isUser ? s.userContainer : s.assistantContainer]}>
      {!isUser && (
        <View style={[s.avatar, { backgroundColor: theme.elevated, borderColor: Colors.emerald[700] }]}>
          <Ionicons name="moon" size={16} color={Colors.gold[300]} />
        </View>
      )}

      <View style={[
        s.bubble,
        isUser
          ? s.userBubble
          : [s.assistantBubble, { backgroundColor: theme.card, borderColor: theme.borderLight }],
      ]}>
        {isUser ? (
          <Text style={s.userText}>{message.content}</Text>
        ) : (
          <Markdown style={mdStyles}>
            {isStreaming ? message.content + '▋' : message.content}
          </Markdown>
        )}

        {!isUser && !isStreaming && (
          <View style={[s.actions, { borderTopColor: theme.border }]}>
            <TouchableOpacity onPress={handleCopy} style={s.actionBtn}>
              <Ionicons name="copy-outline" size={13} color={theme.textMuted} />
              <Text style={[s.actionText, { color: theme.textMuted }]}>Copy</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleShare} style={s.actionBtn}>
              <Ionicons name="share-outline" size={13} color={theme.textMuted} />
              <Text style={[s.actionText, { color: theme.textMuted }]}>Share</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginVertical: Spacing.xs,
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
  },
  userContainer: { justifyContent: 'flex-end' },
  assistantContainer: { justifyContent: 'flex-start', alignItems: 'flex-start' },
  avatar: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, marginTop: 4,
  },
  bubble: {
    maxWidth: '80%',
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
  },
  userBubble: {
    backgroundColor: Colors.emerald[700],
    borderBottomRightRadius: BorderRadius.sm,
  },
  assistantBubble: {
    borderWidth: 1,
    borderBottomLeftRadius: BorderRadius.sm,
  },
  userText: { color: '#fff', fontSize: Typography.base, lineHeight: 22 },
  actions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
  },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: Spacing.xs, paddingVertical: 2 },
  actionText: { fontSize: Typography.xs },
});
