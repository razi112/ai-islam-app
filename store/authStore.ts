import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import { User } from '../types';

const PROFILE_KEY = 'user_profile';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isGuest: boolean;
  error: string | null;

  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, name: string) => Promise<void>;
  signInAsGuest: () => void;
  signOut: () => Promise<void>;
  setUser: (user: User | null) => void;
  updateProfile: (updates: { name?: string; avatar_url?: string }) => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  isGuest: false,
  error: null,

  signInWithEmail: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      set({
        user: {
          id: data.user.id,
          email: data.user.email ?? '',
          name: data.user.user_metadata?.name ?? email.split('@')[0],
          avatar_url: data.user.user_metadata?.avatar_url,
        },
        isGuest: false,
        isLoading: false,
      });
    } catch (err: any) {
      set({ error: err.message ?? 'Sign in failed', isLoading: false });
    }
  },

  signUpWithEmail: async (email, password, name) => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name } },
      });
      if (error) throw error;
      set({
        user: {
          id: data.user!.id,
          email: data.user!.email ?? '',
          name,
        },
        isGuest: false,
        isLoading: false,
      });
    } catch (err: any) {
      set({ error: err.message ?? 'Sign up failed', isLoading: false });
    }
  },

  signInAsGuest: () => {
    set({
      user: {
        id: `guest_${Date.now()}`,
        name: 'Guest',
        is_guest: true,
      },
      isGuest: true,
      isLoading: false,
      error: null,
    });
  },

  signOut: async () => {
    await supabase.auth.signOut();
    await AsyncStorage.removeItem(PROFILE_KEY);
    set({ user: null, isGuest: false });
  },

  setUser: (user) => set({ user }),

  updateProfile: async (updates) => {
    set({ isLoading: true, error: null });
    try {
      const current = useAuthStore.getState().user;
      const updated: User = { ...current!, ...updates };

      // Persist locally (works for guests too)
      await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(updated));

      // Sync to Supabase if not a guest
      if (!current?.is_guest) {
        await supabase.auth.updateUser({ data: { name: updates.name, avatar_url: updates.avatar_url } });
      }

      set({ user: updated, isLoading: false });
    } catch (err: any) {
      set({ error: err.message ?? 'Profile update failed', isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));
