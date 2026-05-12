import React, { useRef, useEffect } from 'react';
import { Tabs } from 'expo-router';
import { StyleSheet, View, Text, Animated, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { BorderRadius, Typography } from '../../constants/theme';
import { Haptic, Spring } from '../../lib/motion';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

// ─── Animated tab icon ────────────────────────────────────────────────────────
function TabIcon({
  name,
  focused,
  color,
}: {
  name: IoniconName;
  focused: boolean;
  color: string;
}) {
  const { premiumTheme } = useTheme();
  const scale = useRef(new Animated.Value(1)).current;
  const bgOpacity = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: focused ? 1.12 : 1,
        ...Spring.snappy,
      }),
      Animated.timing(bgOpacity, {
        toValue: focused ? 1 : 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    if (focused) Haptic.selection();
  }, [focused]);

  return (
    <View style={styles.iconOuter}>
      <Animated.View
        style={[
          styles.iconBg,
          {
            backgroundColor: premiumTheme.tabActiveBg,
            opacity: bgOpacity,
          },
        ]}
      />
      <Animated.View style={{ transform: [{ scale }] }}>
        <Ionicons
          name={name}
          size={22}
          color={focused ? premiumTheme.tabActive : premiumTheme.tabInactive}
        />
      </Animated.View>
    </View>
  );
}

export default function TabsLayout() {
  const { premiumTheme } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: [
          styles.tabBar,
          {
            backgroundColor: premiumTheme.tabBar,
            borderTopColor: premiumTheme.tabBarBorder,
          },
        ],
        tabBarActiveTintColor: premiumTheme.tabActive,
        tabBarInactiveTintColor: premiumTheme.tabInactive,
        tabBarLabelStyle: [
          styles.label,
          { color: premiumTheme.tabInactive },
        ],
        tabBarItemStyle: styles.tabItem,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon name={focused ? 'home' : 'home-outline'} focused={focused} color={color} />
          ),
          tabBarLabel: ({ focused }) => (
            <Text style={[styles.label, { color: focused ? premiumTheme.tabActive : premiumTheme.tabInactive }]}>
              Home
            </Text>
          ),
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: 'AI Chat',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon name={focused ? 'chatbubbles' : 'chatbubbles-outline'} focused={focused} color={color} />
          ),
          tabBarLabel: ({ focused }) => (
            <Text style={[styles.label, { color: focused ? premiumTheme.tabActive : premiumTheme.tabInactive }]}>
              AI Chat
            </Text>
          ),
        }}
      />
      <Tabs.Screen
        name="quran"
        options={{
          title: 'Quran',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon name={focused ? 'book' : 'book-outline'} focused={focused} color={color} />
          ),
          tabBarLabel: ({ focused }) => (
            <Text style={[styles.label, { color: focused ? premiumTheme.tabActive : premiumTheme.tabInactive }]}>
              Quran
            </Text>
          ),
        }}
      />
      <Tabs.Screen
        name="prayer"
        options={{
          title: 'Prayer',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon name={focused ? 'moon' : 'moon-outline'} focused={focused} color={color} />
          ),
          tabBarLabel: ({ focused }) => (
            <Text style={[styles.label, { color: focused ? premiumTheme.tabActive : premiumTheme.tabInactive }]}>
              Prayer
            </Text>
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon name={focused ? 'settings' : 'settings-outline'} focused={focused} color={color} />
          ),
          tabBarLabel: ({ focused }) => (
            <Text style={[styles.label, { color: focused ? premiumTheme.tabActive : premiumTheme.tabInactive }]}>
              Settings
            </Text>
          ),
        }}
      />
      {/* Hidden tabs */}
      <Tabs.Screen name="search"  options={{ href: null }} />
      <Tabs.Screen name="mosque"  options={{ href: null }} />
      <Tabs.Screen name="tasbih" options={{ href: null }} />
      <Tabs.Screen name="dua"    options={{ href: null }} />
      <Tabs.Screen name="hadith" options={{ href: null }} />
      <Tabs.Screen name="moulid" options={{ href: null }} />
      <Tabs.Screen name="azan"   options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    borderTopWidth: 1,
    height: Platform.OS === 'ios' ? 82 : 68,
    paddingBottom: Platform.OS === 'ios' ? 22 : 10,
    paddingTop: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 16,
  },
  tabItem: { paddingTop: 2 },
  label: {
    fontSize: Typography.xs,
    fontWeight: '700',
    letterSpacing: 0.2,
    marginTop: 1,
  },
  iconOuter: {
    width: 46,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBg: {
    position: 'absolute',
    width: 46,
    height: 30,
    borderRadius: BorderRadius.lg,
  },
});
