import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, Linking, Alert, Animated, RefreshControl,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { Coordinates, Qibla } from 'adhan';
import { useTheme } from '../../hooks/useTheme';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Mosque {
  id: string;
  name: string;
  address: string;
  distance: number;       // metres
  lat: number;
  lng: number;
  rating?: number;
  openNow?: boolean;
  placeId: string;
}

interface UserCoords {
  latitude: number;
  longitude: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Haversine distance in metres */
function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(m: number): string {
  if (m < 1000) return `${Math.round(m)} m`;
  return `${(m / 1000).toFixed(1)} km`;
}

function formatRating(r: number): string {
  return '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));
}

/**
 * Fetch nearby mosques using Google Places Nearby Search.
 * Falls back to OpenStreetMap Overpass API if no Google key is configured.
 */
async function fetchNearbyMosques(
  lat: number,
  lng: number,
  radiusM: number,
  googleKey: string,
): Promise<Mosque[]> {
  if (googleKey) {
    return fetchGooglePlaces(lat, lng, radiusM, googleKey);
  }
  return fetchOverpass(lat, lng, radiusM);
}

async function fetchGooglePlaces(
  lat: number,
  lng: number,
  radiusM: number,
  key: string,
): Promise<Mosque[]> {
  const url =
    `https://maps.googleapis.com/maps/api/place/nearbysearch/json` +
    `?location=${lat},${lng}&radius=${radiusM}&type=mosque&key=${key}`;
  const res = await fetch(url);
  const json = await res.json();
  if (json.status !== 'OK' && json.status !== 'ZERO_RESULTS') {
    throw new Error(`Google Places: ${json.status} – ${json.error_message ?? ''}`);
  }
  return (json.results ?? []).map((p: any) => ({
    id: p.place_id,
    placeId: p.place_id,
    name: p.name,
    address: p.vicinity ?? '',
    lat: p.geometry.location.lat,
    lng: p.geometry.location.lng,
    distance: haversine(lat, lng, p.geometry.location.lat, p.geometry.location.lng),
    rating: p.rating,
    openNow: p.opening_hours?.open_now,
  })).sort((a: Mosque, b: Mosque) => a.distance - b.distance);
}

async function fetchOverpass(lat: number, lng: number, radiusM: number): Promise<Mosque[]> {
  const query = `
    [out:json][timeout:15];
    (
      node["amenity"="place_of_worship"]["religion"="muslim"](around:${radiusM},${lat},${lng});
      way["amenity"="place_of_worship"]["religion"="muslim"](around:${radiusM},${lat},${lng});
    );
    out center 30;
  `;
  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    body: query,
  });
  const json = await res.json();
  return (json.elements ?? [])
    .map((el: any) => {
      const elLat = el.lat ?? el.center?.lat;
      const elLng = el.lon ?? el.center?.lon;
      if (!elLat || !elLng) return null;
      return {
        id: String(el.id),
        placeId: String(el.id),
        name: el.tags?.name ?? el.tags?.['name:en'] ?? 'Masjid',
        address: [el.tags?.['addr:street'], el.tags?.['addr:city']].filter(Boolean).join(', '),
        lat: elLat,
        lng: elLng,
        distance: haversine(lat, lng, elLat, elLng),
        rating: undefined,
        openNow: undefined,
      } as Mosque;
    })
    .filter(Boolean)
    .sort((a: Mosque, b: Mosque) => a.distance - b.distance);
}

// ─── Jumua time helper (static – real times need a local DB) ──────────────────
function getJumuaTime(): string {
  // Standard Jumu'a is typically 12:30–13:30 local time; show a helpful note
  return 'Fri ~12:30 PM (verify locally)';
}

// ─── Mosque Card ──────────────────────────────────────────────────────────────

interface MosqueCardProps {
  mosque: Mosque;
  userCoords: UserCoords;
  qiblaAngle: number;
  index: number;
}

function MosqueCard({ mosque, userCoords, qiblaAngle, index }: MosqueCardProps) {
  const { theme } = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 350,
      delay: index * 60,
      useNativeDriver: true,
    }).start();
  }, []);

  const openDirections = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${mosque.lat},${mosque.lng}&travelmode=walking`;
    Linking.openURL(url).catch(() =>
      Alert.alert('Error', 'Could not open Maps. Please install Google Maps or Apple Maps.'),
    );
  };

  const openQiblaRoute = () => {
    // Navigate to mosque then face Qibla — open in maps with destination
    const url = `https://www.google.com/maps/dir/?api=1&destination=${mosque.lat},${mosque.lng}&travelmode=walking`;
    Linking.openURL(url);
  };

  const openInMaps = () => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mosque.name)}&query_place_id=${mosque.placeId}`;
    Linking.openURL(url);
  };

  const isOpen = mosque.openNow;
  const hasRating = mosque.rating !== undefined;

  return (
    <Animated.View style={{ opacity: fadeAnim }}>
      <View style={[mc.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        {/* Top row */}
        <View style={mc.topRow}>
          <View style={[mc.iconBox, { backgroundColor: 'rgba(16,185,129,0.12)' }]}>
            <Text style={mc.mosqueEmoji}>🕌</Text>
          </View>
          <View style={mc.info}>
            <Text style={[mc.name, { color: theme.textPrimary }]} numberOfLines={2}>
              {mosque.name}
            </Text>
            {mosque.address ? (
              <Text style={[mc.address, { color: theme.textMuted }]} numberOfLines={1}>
                {mosque.address}
              </Text>
            ) : null}
          </View>
          <View style={mc.distBadge}>
            <Ionicons name="navigate" size={11} color={Colors.emerald[400]} />
            <Text style={mc.distText}>{formatDistance(mosque.distance)}</Text>
          </View>
        </View>

        {/* Meta row */}
        <View style={mc.metaRow}>
          {/* Open status */}
          {isOpen !== undefined && (
            <View style={[mc.pill, { backgroundColor: isOpen ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.1)' }]}>
              <View style={[mc.dot, { backgroundColor: isOpen ? Colors.emerald[400] : Colors.error }]} />
              <Text style={[mc.pillText, { color: isOpen ? Colors.emerald[400] : Colors.error }]}>
                {isOpen ? 'Open' : 'Closed'}
              </Text>
            </View>
          )}

          {/* Rating */}
          {hasRating && (
            <View style={[mc.pill, { backgroundColor: 'rgba(251,191,36,0.1)' }]}>
              <Text style={[mc.pillText, { color: Colors.gold[400] }]}>
                {mosque.rating!.toFixed(1)} ★
              </Text>
            </View>
          )}

          {/* Jumu'a */}
          <View style={[mc.pill, { backgroundColor: 'rgba(167,139,250,0.1)' }]}>
            <Ionicons name="time-outline" size={11} color="#a78bfa" />
            <Text style={[mc.pillText, { color: '#a78bfa' }]}>{getJumuaTime()}</Text>
          </View>
        </View>

        {/* Qibla direction from mosque */}
        <View style={[mc.qiblaRow, { backgroundColor: 'rgba(16,185,129,0.06)', borderColor: 'rgba(16,185,129,0.15)' }]}>
          <Ionicons name="compass-outline" size={14} color={Colors.emerald[400]} />
          <Text style={[mc.qiblaText, { color: theme.textSecondary }]}>
            Qibla from here: <Text style={{ color: Colors.emerald[400], fontWeight: '700' }}>{qiblaAngle}° from North</Text>
          </Text>
        </View>

        {/* Action buttons */}
        <View style={mc.actions}>
          <TouchableOpacity
            style={[mc.actionBtn, { backgroundColor: Colors.emerald[700] }]}
            onPress={openDirections}
            activeOpacity={0.8}
          >
            <Ionicons name="navigate-outline" size={15} color="#fff" />
            <Text style={mc.actionBtnText}>Directions</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[mc.actionBtn, { backgroundColor: 'rgba(167,139,250,0.15)', borderWidth: 1, borderColor: '#a78bfa44' }]}
            onPress={openQiblaRoute}
            activeOpacity={0.8}
          >
            <Ionicons name="compass" size={15} color="#a78bfa" />
            <Text style={[mc.actionBtnText, { color: '#a78bfa' }]}>Qibla Route</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[mc.actionBtn, { backgroundColor: 'rgba(251,191,36,0.1)', borderWidth: 1, borderColor: Colors.gold[700] + '44' }]}
            onPress={openInMaps}
            activeOpacity={0.8}
          >
            <Ionicons name="map-outline" size={15} color={Colors.gold[400]} />
            <Text style={[mc.actionBtnText, { color: Colors.gold[400] }]}>View Map</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
}

const mc = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.xl, borderWidth: 1,
    padding: Spacing.lg, gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md },
  iconBox: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  mosqueEmoji: { fontSize: 22 },
  info: { flex: 1 },
  name: { fontSize: Typography.base, fontWeight: '700', lineHeight: 20 },
  address: { fontSize: Typography.xs, marginTop: 3 },
  distBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: 'rgba(16,185,129,0.12)',
    paddingHorizontal: Spacing.sm, paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  distText: { fontSize: Typography.xs, color: Colors.emerald[400], fontWeight: '700' },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: Spacing.sm, paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  pillText: { fontSize: Typography.xs, fontWeight: '600' },
  qiblaRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    borderRadius: BorderRadius.lg, borderWidth: 1,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
  },
  qiblaText: { fontSize: Typography.xs, flex: 1 },
  actions: { flexDirection: 'row', gap: Spacing.sm },
  actionBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 5, paddingVertical: Spacing.sm, borderRadius: BorderRadius.lg,
  },
  actionBtnText: { fontSize: Typography.xs, fontWeight: '700', color: '#fff' },
});

// ─── Radius options ───────────────────────────────────────────────────────────

const RADIUS_OPTIONS = [
  { label: '1 km',  value: 1000 },
  { label: '3 km',  value: 3000 },
  { label: '5 km',  value: 5000 },
  { label: '10 km', value: 10000 },
];

// ─── Main Screen ──────────────────────────────────────────────────────────────

const GOOGLE_PLACES_KEY = process.env.EXPO_PUBLIC_GOOGLE_PLACES_KEY ?? '';

export default function MosqueScreen() {
  const { theme } = useTheme();
  const [mosques, setMosques] = useState<Mosque[]>([]);
  const [filtered, setFiltered] = useState<Mosque[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [userCoords, setUserCoords] = useState<UserCoords | null>(null);
  const [locationName, setLocationName] = useState('');
  const [qiblaAngle, setQiblaAngle] = useState(0);
  const [radius, setRadius] = useState(3000);
  const [search, setSearch] = useState('');
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => { loadMosques(); }, [radius]);

  useEffect(() => {
    const q = search.toLowerCase().trim();
    setFiltered(q ? mosques.filter((m) => m.name.toLowerCase().includes(q) || m.address.toLowerCase().includes(q)) : mosques);
  }, [search, mosques]);

  const loadMosques = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError('');

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      let lat = 21.3891, lng = 39.8579; // Mecca default
      let locName = 'Mecca, Saudi Arabia (default)';

      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        lat = loc.coords.latitude;
        lng = loc.coords.longitude;
        try {
          const [geo] = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
          locName = [geo?.city, geo?.country].filter(Boolean).join(', ');
        } catch { /* ignore */ }
      }

      setUserCoords({ latitude: lat, longitude: lng });
      setLocationName(locName);
      setQiblaAngle(Math.round(Qibla(new Coordinates(lat, lng))));

      const usingGoogle = !!GOOGLE_PLACES_KEY;
      setUsingFallback(!usingGoogle);

      const results = await fetchNearbyMosques(lat, lng, radius, GOOGLE_PLACES_KEY);
      setMosques(results);
      setFiltered(results);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to find nearby mosques. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [radius]);

  const handleRefresh = () => loadMosques(true);

  const openCurrentLocationInMaps = () => {
    if (!userCoords) return;
    const url = `https://www.google.com/maps/search/mosque/@${userCoords.latitude},${userCoords.longitude},14z`;
    Linking.openURL(url);
  };

  return (
    <SafeAreaView style={[s.container, { backgroundColor: theme.bg }]}>
      {/* ── Header ── */}
      <View style={s.header}>
        <View>
          <Text style={[s.title, { color: theme.textPrimary }]}>Nearby Mosques</Text>
          <Text style={[s.subtitle, { color: theme.textMuted }]}>المساجد القريبة</Text>
        </View>
        <TouchableOpacity
          onPress={openCurrentLocationInMaps}
          style={[s.mapBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
          activeOpacity={0.8}
        >
          <Ionicons name="map" size={18} color={Colors.emerald[400]} />
        </TouchableOpacity>
      </View>

      {/* ── Location pill ── */}
      {locationName ? (
        <View style={s.locationRow}>
          <View style={[s.locationPill, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Ionicons name="location" size={13} color={Colors.emerald[400]} />
            <Text style={[s.locationText, { color: theme.textSecondary }]} numberOfLines={1}>
              {locationName}
            </Text>
            <View style={[s.qiblaPill, { backgroundColor: 'rgba(16,185,129,0.1)' }]}>
              <Text style={s.qiblaText}>Qibla {qiblaAngle}°</Text>
            </View>
          </View>
        </View>
      ) : null}

      {/* ── Search bar ── */}
      <View style={[s.searchBar, { backgroundColor: theme.card, borderColor: theme.borderLight }]}>
        <Ionicons name="search-outline" size={16} color={theme.textMuted} />
        <TextInput
          style={[s.searchInput, { color: theme.textPrimary }]}
          placeholder="Search mosques…"
          placeholderTextColor={theme.textMuted}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={16} color={theme.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* ── Radius selector ── */}
      <View style={s.radiusRow}>
        <Text style={[s.radiusLabel, { color: theme.textMuted }]}>Radius:</Text>
        {RADIUS_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            onPress={() => setRadius(opt.value)}
            style={[
              s.radiusChip,
              {
                backgroundColor: radius === opt.value ? 'rgba(16,185,129,0.15)' : theme.card,
                borderColor: radius === opt.value ? Colors.emerald[600] : theme.border,
              },
            ]}
            activeOpacity={0.75}
          >
            <Text style={[s.radiusChipText, { color: radius === opt.value ? Colors.emerald[400] : theme.textMuted }]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── Fallback notice ── */}
      {usingFallback && !loading && mosques.length > 0 && (
        <View style={[s.fallbackNote, { backgroundColor: 'rgba(251,191,36,0.08)', borderColor: 'rgba(251,191,36,0.2)' }]}>
          <Ionicons name="information-circle-outline" size={14} color={Colors.gold[400]} />
          <Text style={[s.fallbackText, { color: Colors.gold[400] }]}>
            Using OpenStreetMap data. Add EXPO_PUBLIC_GOOGLE_PLACES_KEY for richer results.
          </Text>
        </View>
      )}

      {/* ── Loading ── */}
      {loading && (
        <View style={s.loadingBox}>
          <ActivityIndicator size="large" color={Colors.emerald[400]} />
          <Text style={[s.loadingText, { color: theme.textMuted }]}>Finding nearby mosques…</Text>
        </View>
      )}

      {/* ── Error ── */}
      {error && !loading && (
        <View style={s.errorBox}>
          <View style={[s.errorCard, { backgroundColor: theme.card, borderColor: 'rgba(239,68,68,0.3)' }]}>
            <Ionicons name="alert-circle-outline" size={32} color={Colors.error} />
            <Text style={[s.errorText, { color: theme.textPrimary }]}>{error}</Text>
            <TouchableOpacity
              onPress={() => loadMosques()}
              style={[s.retryBtn, { backgroundColor: Colors.emerald[700] }]}
            >
              <Text style={s.retryText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* ── Results list ── */}
      {!loading && !error && (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={s.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={Colors.emerald[400]}
            />
          }
          ListHeaderComponent={
            filtered.length > 0 ? (
              <View style={s.resultsHeader}>
                <Text style={[s.resultsCount, { color: theme.textMuted }]}>
                  {filtered.length} mosque{filtered.length !== 1 ? 's' : ''} found
                  {search ? ` for "${search}"` : ` within ${radius / 1000} km`}
                </Text>
              </View>
            ) : null
          }
          ListEmptyComponent={
            <View style={s.emptyBox}>
              <Text style={s.emptyEmoji}>🕌</Text>
              <Text style={[s.emptyTitle, { color: theme.textPrimary }]}>No mosques found</Text>
              <Text style={[s.emptySubtitle, { color: theme.textMuted }]}>
                {search ? 'Try a different search term' : 'Try increasing the search radius'}
              </Text>
              <TouchableOpacity
                onPress={openCurrentLocationInMaps}
                style={[s.mapsBtn, { backgroundColor: Colors.emerald[700] }]}
              >
                <Ionicons name="map-outline" size={16} color="#fff" />
                <Text style={s.mapsBtnText}>Search in Google Maps</Text>
              </TouchableOpacity>
            </View>
          }
          renderItem={({ item, index }) =>
            userCoords ? (
              <MosqueCard
                mosque={item}
                userCoords={userCoords}
                qiblaAngle={qiblaAngle}
                index={index}
              />
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  container: { flex: 1 },

  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.xl, paddingTop: Spacing.base, paddingBottom: Spacing.md,
  },
  title: { fontSize: Typography['2xl'], fontWeight: '800' },
  subtitle: { fontSize: Typography.sm, marginTop: 2 },
  mapBtn: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1,
  },

  locationRow: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.md },
  locationPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderRadius: BorderRadius.full, paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs, borderWidth: 1, alignSelf: 'flex-start',
  },
  locationText: { fontSize: Typography.xs, fontWeight: '500', maxWidth: 180 },
  qiblaPill: {
    paddingHorizontal: Spacing.sm, paddingVertical: 2,
    borderRadius: BorderRadius.full, marginLeft: 4,
  },
  qiblaText: { fontSize: Typography.xs, color: Colors.emerald[400], fontWeight: '700' },

  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: Spacing.xl, marginBottom: Spacing.md,
    borderRadius: BorderRadius.lg, borderWidth: 1,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, gap: Spacing.sm,
  },
  searchInput: { flex: 1, fontSize: Typography.sm },

  radiusRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.xl, marginBottom: Spacing.md, gap: Spacing.sm,
  },
  radiusLabel: { fontSize: Typography.xs, fontWeight: '600' },
  radiusChip: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full, borderWidth: 1,
  },
  radiusChipText: { fontSize: Typography.xs, fontWeight: '600' },

  fallbackNote: {
    flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm,
    marginHorizontal: Spacing.xl, marginBottom: Spacing.md,
    padding: Spacing.md, borderRadius: BorderRadius.lg, borderWidth: 1,
  },
  fallbackText: { fontSize: Typography.xs, flex: 1, lineHeight: 17 },

  loadingBox: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.md, paddingTop: 80 },
  loadingText: { fontSize: Typography.base },

  errorBox: { flex: 1, paddingHorizontal: Spacing.xl, paddingTop: Spacing.xl },
  errorCard: {
    borderRadius: BorderRadius.xl, borderWidth: 1,
    padding: Spacing['2xl'], alignItems: 'center', gap: Spacing.md,
  },
  errorText: { fontSize: Typography.base, textAlign: 'center' },
  retryBtn: { paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, borderRadius: BorderRadius.lg },
  retryText: { color: '#fff', fontWeight: '600', fontSize: Typography.base },

  list: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing['3xl'] },
  resultsHeader: { marginBottom: Spacing.md },
  resultsCount: { fontSize: Typography.xs, fontWeight: '600' },

  emptyBox: { alignItems: 'center', paddingTop: 60, gap: Spacing.md },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: { fontSize: Typography.lg, fontWeight: '700' },
  emptySubtitle: { fontSize: Typography.sm, textAlign: 'center' },
  mapsBtn: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg, marginTop: Spacing.sm,
  },
  mapsBtnText: { color: '#fff', fontWeight: '600', fontSize: Typography.base },
});
