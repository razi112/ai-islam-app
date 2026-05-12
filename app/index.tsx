import { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Image } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '../store/authStore';
import { supabase } from '../lib/supabase';
import { Colors } from '../constants/theme';

export default function SplashRedirect() {
  const { setUser } = useAuthStore();

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email ?? '',
          name: session.user.user_metadata?.name ?? session.user.email?.split('@')[0],
        });
        router.replace('/(tabs)');
      } else {
        router.replace('/(auth)/welcome');
      }
    };
    checkSession();
  }, []);

  return (
    <View style={styles.container}>
      <Image
        source={require('../assets/app logo.png')}
        style={styles.logo}
        resizeMode="cover"
      />
      <Text style={styles.title}>Falak</Text>
      <ActivityIndicator color={Colors.emerald[400]} style={{ marginTop: 32 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.bg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  logo: {
    width: 110,
    height: 110,
    borderRadius: 55,
    marginBottom: 8,
    overflow: 'hidden',
  },
  title: {
    fontSize: 32, fontWeight: '700',
    color: Colors.text.primary, letterSpacing: 1,
  },
});
