import React, { useState, useRef } from 'react';
import {
  View, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, Text,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius, Spacing, Typography } from '../../constants/theme';
import { useTheme } from '../../hooks/useTheme';

interface ChatInputProps {
  onSend: (message: string) => void;
  isStreaming: boolean;
  onStop?: () => void;
}

export function ChatInput({ onSend, isStreaming, onStop }: ChatInputProps) {
  const [text, setText] = useState('');
  const inputRef = useRef<TextInput>(null);
  const { theme } = useTheme();

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;
    onSend(trimmed);
    setText('');
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <View style={[s.container, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
        <View style={[s.inputRow, { backgroundColor: theme.card, borderColor: theme.borderLight }]}>
          <TextInput
            ref={inputRef}
            style={[s.input, { color: theme.textPrimary }]}
            value={text}
            onChangeText={setText}
            placeholder="Ask about Islam…"
            placeholderTextColor={theme.textMuted}
            multiline
            maxLength={2000}
            returnKeyType="default"
            blurOnSubmit={false}
          />

          {isStreaming ? (
            <TouchableOpacity onPress={onStop} style={[s.sendBtn, s.stopBtn]}>
              <View style={s.stopIcon} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={handleSend}
              disabled={!text.trim()}
              style={[s.sendBtn, !text.trim() && { backgroundColor: theme.elevated }]}
            >
              <Ionicons name="arrow-up" size={18} color="#fff" />
            </TouchableOpacity>
          )}
        </View>

        <Text style={[s.hint, { color: theme.textMuted }]}>
          Powered by AI · Always verify with a scholar
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.base,
    borderTopWidth: 1,
    gap: Spacing.xs,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: Typography.base,
    maxHeight: 120,
    paddingVertical: Spacing.xs,
  },
  sendBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.emerald[600],
    alignItems: 'center', justifyContent: 'center',
  },
  stopBtn: { backgroundColor: Colors.error },
  stopIcon: { width: 12, height: 12, backgroundColor: '#fff', borderRadius: 2 },
  hint: { fontSize: Typography.xs, textAlign: 'center' },
});
