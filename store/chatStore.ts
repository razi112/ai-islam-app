import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ChatMessage, ChatSession } from '../types';
import { streamChatCompletion, StreamChunk } from '../lib/groq';

const SESSIONS_KEY = 'chat_sessions';
const MESSAGES_PREFIX = 'chat_messages_';

interface ChatState {
  sessions: ChatSession[];
  activeSessionId: string | null;
  messages: Record<string, ChatMessage[]>;
  isStreaming: boolean;
  streamingContent: string;
  error: string | null;

  // Session actions
  loadSessions: () => Promise<void>;
  createSession: (title?: string) => Promise<ChatSession>;
  deleteSession: (id: string) => Promise<void>;
  renameSession: (id: string, title: string) => Promise<void>;
  pinSession: (id: string) => Promise<void>;
  setActiveSession: (id: string) => void;

  // Message actions
  loadMessages: (sessionId: string) => Promise<void>;
  sendMessage: (content: string, sessionId: string) => Promise<void>;
  regenerateLastMessage: (sessionId: string) => Promise<void>;
  clearError: () => void;
}

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export const useChatStore = create<ChatState>((set, get) => ({
  sessions: [],
  activeSessionId: null,
  messages: {},
  isStreaming: false,
  streamingContent: '',
  error: null,

  loadSessions: async () => {
    try {
      const raw = await AsyncStorage.getItem(SESSIONS_KEY);
      const sessions: ChatSession[] = raw ? JSON.parse(raw) : [];
      set({ sessions: sessions.sort((a, b) => {
        if (a.is_pinned && !b.is_pinned) return -1;
        if (!a.is_pinned && b.is_pinned) return 1;
        return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      })});
    } catch {
      set({ sessions: [] });
    }
  },

  createSession: async (title = 'New Chat') => {
    const session: ChatSession = {
      id: generateId(),
      title,
      user_id: 'local',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      is_pinned: false,
      message_count: 0,
    };
    const sessions = [session, ...get().sessions];
    await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
    set({ sessions, activeSessionId: session.id });
    return session;
  },

  deleteSession: async (id) => {
    const sessions = get().sessions.filter((s) => s.id !== id);
    await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
    await AsyncStorage.removeItem(`${MESSAGES_PREFIX}${id}`);
    const messages = { ...get().messages };
    delete messages[id];
    set({ sessions, messages, activeSessionId: get().activeSessionId === id ? null : get().activeSessionId });
  },

  renameSession: async (id, title) => {
    const sessions = get().sessions.map((s) => s.id === id ? { ...s, title } : s);
    await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
    set({ sessions });
  },

  pinSession: async (id) => {
    const sessions = get().sessions.map((s) =>
      s.id === id ? { ...s, is_pinned: !s.is_pinned } : s
    ).sort((a, b) => {
      if (a.is_pinned && !b.is_pinned) return -1;
      if (!a.is_pinned && b.is_pinned) return 1;
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });
    await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
    set({ sessions });
  },

  setActiveSession: (id) => set({ activeSessionId: id }),

  loadMessages: async (sessionId) => {
    try {
      const raw = await AsyncStorage.getItem(`${MESSAGES_PREFIX}${sessionId}`);
      const msgs: ChatMessage[] = raw ? JSON.parse(raw) : [];
      set((state) => ({ messages: { ...state.messages, [sessionId]: msgs } }));
    } catch {
      set((state) => ({ messages: { ...state.messages, [sessionId]: [] } }));
    }
  },

  sendMessage: async (content, sessionId) => {
    const userMsg: ChatMessage = {
      id: generateId(),
      role: 'user',
      content,
      created_at: new Date().toISOString(),
    };

    const currentMsgs = get().messages[sessionId] ?? [];
    const updatedMsgs = [...currentMsgs, userMsg];

    set((state) => ({
      messages: { ...state.messages, [sessionId]: updatedMsgs },
      isStreaming: true,
      streamingContent: '',
      error: null,
    }));

    // Auto-title session from first message
    const session = get().sessions.find((s) => s.id === sessionId);
    if (session && session.title === 'New Chat' && currentMsgs.length === 0) {
      const title = content.length > 40 ? content.slice(0, 40) + '…' : content;
      get().renameSession(sessionId, title);
    }

    let fullContent = '';
    const assistantMsgId = generateId();

    try {
      await streamChatCompletion(updatedMsgs, ({ content: chunk, done }: StreamChunk) => {
        if (done) return;
        fullContent += chunk;
        set({ streamingContent: fullContent });
      });

      const assistantMsg: ChatMessage = {
        id: assistantMsgId,
        role: 'assistant',
        content: fullContent,
        created_at: new Date().toISOString(),
      };

      const finalMsgs = [...updatedMsgs, assistantMsg];
      await AsyncStorage.setItem(`${MESSAGES_PREFIX}${sessionId}`, JSON.stringify(finalMsgs));

      // Update session metadata
      const sessions = get().sessions.map((s) =>
        s.id === sessionId
          ? { ...s, updated_at: new Date().toISOString(), message_count: finalMsgs.length, last_message: fullContent.slice(0, 80) }
          : s
      );
      await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));

      set((state) => ({
        messages: { ...state.messages, [sessionId]: finalMsgs },
        sessions,
        isStreaming: false,
        streamingContent: '',
      }));
    } catch (err: any) {
      set({ isStreaming: false, streamingContent: '', error: err.message ?? 'AI response failed' });
    }
  },

  regenerateLastMessage: async (sessionId) => {
    const msgs = get().messages[sessionId] ?? [];
    // Remove last assistant message
    const withoutLast = msgs.filter((m, i) => !(i === msgs.length - 1 && m.role === 'assistant'));
    set((state) => ({ messages: { ...state.messages, [sessionId]: withoutLast } }));
    const lastUser = [...withoutLast].reverse().find((m) => m.role === 'user');
    if (lastUser) {
      await get().sendMessage(lastUser.content, sessionId);
    }
  },

  clearError: () => set({ error: null }),
}));
