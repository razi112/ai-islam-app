import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal, ActivityIndicator, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { useTheme } from '../../hooks/useTheme';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';
import { MANQOOS_HTML } from '../../constants/manqoos-html';
import { ASHRAQA_HTML } from '../../constants/ashraqa-html';
import { SALAM_BAITH_HTML } from '../../constants/salam-baith-html';
import { YA_AKRAMAL_HTML } from '../../constants/ya-akramal-html';
// -- Ya Akramal Baith viewer ---------------------------------------------------
function YaAkramalViewer({ onClose }: { onClose: () => void }) {
  const [loading, setLoading] = useState(true);

  return (
    <View style={[bs.container, { backgroundColor: '#0a1628' }]}>
      <SafeAreaView style={[bs.toolbar, { backgroundColor: '#0d1f3c', borderBottomColor: 'rgba(56,189,248,0.3)' }]} edges={['top']}>
        <TouchableOpacity onPress={onClose} style={[bs.toolbarBtn, { backgroundColor: 'rgba(255,255,255,0.08)' }]}>
          <Ionicons name="close" size={18} color="#e2e8f0" />
        </TouchableOpacity>
        <View style={bs.viewerTitleRow}>
          <Text style={[bs.viewerTitleAr, { color: '#38bdf8' }]}>يَا أَكْرَمَ الْبَيْتِ</Text>
          <Text style={bs.viewerTitleEn}>Ya Akramal Baith</Text>
        </View>
        <View style={[bs.toolbarBtn, { backgroundColor: 'rgba(56,189,248,0.12)' }]}>
          <Ionicons name="sparkles" size={16} color="#38bdf8" />
        </View>
      </SafeAreaView>

      {loading && (
        <View style={bs.loadingBar}>
          <ActivityIndicator size="small" color="#38bdf8" />
          <Text style={[bs.loadingText, { color: '#94a3b8' }]}>Loading?</Text>
        </View>
      )}

      <WebView
        source={{ html: YA_AKRAMAL_HTML }}
        style={{ flex: 1, backgroundColor: '#0a1628' }}
        onLoadStart={() => setLoading(true)}
        onLoadEnd={() => setLoading(false)}
        javaScriptEnabled
        scrollEnabled
        showsVerticalScrollIndicator={false}
        originWhitelist={['*']}
        mixedContentMode="always"
      />
    </View>
  );
}

// -- Salam Baith viewer --------------------------------------------------------
function SalamBaithViewer({ onClose }: { onClose: () => void }) {
  const [loading, setLoading] = useState(true);

  return (
    <View style={[bs.container, { backgroundColor: '#0a1628' }]}>
      <SafeAreaView style={[bs.toolbar, { backgroundColor: '#0d1f3c', borderBottomColor: 'rgba(212,160,23,0.3)' }]} edges={['top']}>
        <TouchableOpacity onPress={onClose} style={[bs.toolbarBtn, { backgroundColor: 'rgba(255,255,255,0.08)' }]}>
          <Ionicons name="close" size={18} color="#e2e8f0" />
        </TouchableOpacity>
        <View style={bs.viewerTitleRow}>
          <Text style={[bs.viewerTitleAr, { color: '#d4a017' }]}></Text>
          <Text style={bs.viewerTitleEn}>Salam Baith</Text>
        </View>
        <View style={[bs.toolbarBtn, { backgroundColor: 'rgba(212,160,23,0.12)' }]}>
          <Ionicons name="heart" size={16} color="#d4a017" />
        </View>
      </SafeAreaView>

      {loading && (
        <View style={bs.loadingBar}>
          <ActivityIndicator size="small" color="#d4a017" />
          <Text style={[bs.loadingText, { color: '#94a3b8' }]}>Loading?</Text>
        </View>
      )}

      <WebView
        source={{ html: SALAM_BAITH_HTML }}
        style={{ flex: 1, backgroundColor: '#0a1628' }}
        onLoadStart={() => setLoading(true)}
        onLoadEnd={() => setLoading(false)}
        javaScriptEnabled
        scrollEnabled
        showsVerticalScrollIndicator={false}
        originWhitelist={['*']}
        mixedContentMode="always"
      />
    </View>
  );
}

// -- Ashraqa al-Bayt viewer ----------------------------------------------------
function AshrakaViewer({ onClose }: { onClose: () => void }) {
  const { theme } = useTheme();
  const [loading, setLoading] = useState(true);

  return (
    <View style={[bs.container, { backgroundColor: '#0a1628' }]}>
      <SafeAreaView style={[bs.toolbar, { backgroundColor: '#0d1f3c', borderBottomColor: 'rgba(212,160,23,0.3)' }]} edges={['top']}>
        <TouchableOpacity onPress={onClose} style={[bs.toolbarBtn, { backgroundColor: 'rgba(255,255,255,0.08)' }]}>
          <Ionicons name="close" size={18} color="#e2e8f0" />
        </TouchableOpacity>
        <View style={bs.viewerTitleRow}>
          <Text style={bs.viewerTitleAr}>fasfsdfsdf</Text>
          <Text style={bs.viewerTitleEn}>Ashraqa al-Bayt</Text>
        </View>
        <View style={[bs.toolbarBtn, { backgroundColor: 'rgba(16,185,129,0.12)' }]}>
          <Ionicons name="star" size={16} color={Colors.emerald[400]} />
        </View>
      </SafeAreaView>

      {loading && (
        <View style={bs.loadingBar}>
          <ActivityIndicator size="small" color={Colors.emerald[400]} />
          <Text style={[bs.loadingText, { color: '#94a3b8' }]}>Loading?</Text>
        </View>
      )}

      <WebView
        source={{ html: ASHRAQA_HTML }}
        style={{ flex: 1, backgroundColor: '#0a1628' }}
        onLoadStart={() => setLoading(true)}
        onLoadEnd={() => setLoading(false)}
        javaScriptEnabled
        scrollEnabled
        showsVerticalScrollIndicator={false}
        originWhitelist={['*']}
        mixedContentMode="always"
      />
    </View>
  );
}

const bs = StyleSheet.create({
  container: { flex: 1 },
  toolbar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, gap: Spacing.sm, borderBottomWidth: 1 },
  toolbarBtn: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  loadingBar: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.xl, paddingVertical: Spacing.sm },
  loadingText: { fontSize: Typography.xs },
  viewerTitleRow: { flex: 1, alignItems: 'center' },
  viewerTitleAr: { fontSize: 18, color: '#e91e8c', fontWeight: '700' },
  viewerTitleEn: { fontSize: 10, color: '#10b981', letterSpacing: 1.5, textTransform: 'uppercase', fontFamily: 'System' },
});

// -- Manqoos Moulid viewer -----------------------------------------------------
function ManqoosViewer({ onClose }: { onClose: () => void }) {
  const [loading, setLoading] = useState(true);

  return (
    <View style={[bs.container, { backgroundColor: '#0a1628' }]}>
      <SafeAreaView style={[bs.toolbar, { backgroundColor: '#0d1f3c', borderBottomColor: 'rgba(16,185,129,0.3)' }]} edges={['top']}>
        <TouchableOpacity onPress={onClose} style={[bs.toolbarBtn, { backgroundColor: 'rgba(255,255,255,0.08)' }]}>
          <Ionicons name="close" size={18} color="#e2e8f0" />
        </TouchableOpacity>
        <View style={bs.viewerTitleRow}>
          <Text style={[bs.viewerTitleAr, { color: '#10b981' }]}>???????? ???????</Text>
          <Text style={bs.viewerTitleEn}>Manqoos Moulid</Text>
        </View>
        <View style={[bs.toolbarBtn, { backgroundColor: 'rgba(16,185,129,0.12)' }]}>
          <Ionicons name="book" size={16} color={Colors.emerald[400]} />
        </View>
      </SafeAreaView>

      {loading && (
        <View style={bs.loadingBar}>
          <ActivityIndicator size="small" color={Colors.emerald[400]} />
          <Text style={[bs.loadingText, { color: '#94a3b8' }]}>Loading?</Text>
        </View>
      )}

      <WebView
        source={{ html: MANQOOS_HTML }}
        style={{ flex: 1, backgroundColor: '#0a1628' }}
        onLoadStart={() => setLoading(true)}
        onLoadEnd={() => setLoading(false)}
        javaScriptEnabled
        scrollEnabled
        showsVerticalScrollIndicator={false}
        originWhitelist={['*']}
        mixedContentMode="always"
      />
    </View>
  );
}

export default function MoulidScreen() {
  const { theme } = useTheme();
  const [showAshraqa, setShowAshraqa] = useState(false);
  const [showManqoos, setShowManqoos] = useState(false);
  const [showSalamBaith, setShowSalamBaith] = useState(false);
  const [showYaAkramal, setShowYaAkramal] = useState(false);

  if (showYaAkramal) {
    return (
      <Modal visible animationType="slide" onRequestClose={() => setShowYaAkramal(false)}>
        <YaAkramalViewer onClose={() => setShowYaAkramal(false)} />
      </Modal>
    );
  }

  if (showSalamBaith) {
    return (
      <Modal visible animationType="slide" onRequestClose={() => setShowSalamBaith(false)}>
        <SalamBaithViewer onClose={() => setShowSalamBaith(false)} />
      </Modal>
    );
  }

  if (showAshraqa) {
    return (
      <Modal visible animationType="slide" onRequestClose={() => setShowAshraqa(false)}>
        <AshrakaViewer onClose={() => setShowAshraqa(false)} />
      </Modal>
    );
  }

  if (showManqoos) {
    return (
      <Modal visible animationType="slide" onRequestClose={() => setShowManqoos(false)}>
        <ManqoosViewer onClose={() => setShowManqoos(false)} />
      </Modal>
    );
  }

  return (
    <SafeAreaView style={[s.container, { backgroundColor: theme.bg }]}>

      {/* -- Header ------------------------------------------------------- */}
      <View style={s.header}>
        <View>
          <Text style={[s.headerSub, { color: theme.textMuted }]}>Islamic Literature</Text>
          <Text style={[s.title, { color: theme.textPrimary }]}>Moulid</Text>
        </View>
        <View style={[s.headerBadge, { backgroundColor: 'rgba(244,114,182,0.1)', borderColor: 'rgba(244,114,182,0.2)' }]}>
          <Text style={s.headerBadgeText}>?</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

        {/* -- Ashraqa al-Bayt -------------------------------------------- */}
        <TouchableOpacity
          style={[s.card, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={() => setShowAshraqa(true)}
          activeOpacity={0.75}
        >
          {/* left accent */}
          <View style={[s.accent, { backgroundColor: '#e91e8c' }]} />

          <View style={s.cardBody}>
            <View style={s.cardTop}>
              <View style={[s.iconCircle, { backgroundColor: 'rgba(233,30,140,0.1)' }]}>
                <Ionicons name="star" size={18} color="#e91e8c" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[s.cardArabic, { color: '#e91e8c' }]}>???? ?????</Text>
                <Text style={[s.cardLatin, { color: theme.textSecondary }]}>Ashraqa al-Bayt</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
            </View>

            <Text style={[s.cardVerse, { color: theme.textMuted }]}>
              ???????? ????????? ????????? ? ??????????? ?????? ??????????
            </Text>

            <View style={s.cardFooter}>
              <View style={[s.tag, { backgroundColor: 'rgba(233,30,140,0.08)' }]}>
                <Text style={[s.tagText, { color: '#e91e8c' }]}>Nasheed</Text>
              </View>
              <View style={[s.tag, { backgroundColor: theme.elevated }]}>
                <Text style={[s.tagText, { color: theme.textMuted }]}>3 pages</Text>
              </View>
              <View style={[s.tag, { backgroundColor: theme.elevated }]}>
                <Text style={[s.tagText, { color: theme.textMuted }]}>SKSSF</Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>

        {/* -- Manqoos Moulid --------------------------------------------- */}
        <TouchableOpacity
          style={[s.card, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={() => setShowManqoos(true)}
          activeOpacity={0.75}
        >
          {/* left accent */}
          <View style={[s.accent, { backgroundColor: Colors.emerald[500] }]} />

          <View style={s.cardBody}>
            <View style={s.cardTop}>
              <View style={[s.iconCircle, { backgroundColor: 'rgba(16,185,129,0.1)' }]}>
                <Ionicons name="book" size={18} color={Colors.emerald[400]} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[s.cardArabic, { color: Colors.emerald[400] }]}>???????? ???????</Text>
                <Text style={[s.cardLatin, { color: theme.textSecondary }]}>Manqoos Moulid</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
            </View>

            <Text style={[s.cardVerse, { color: theme.textMuted }]}>
              ????????? ??????? ???????? ??? ?????? ??????? ?????????? ?????? ??????? ????????
            </Text>

            <View style={s.cardFooter}>
              <View style={[s.tag, { backgroundColor: 'rgba(16,185,129,0.08)' }]}>
                <Text style={[s.tagText, { color: Colors.emerald[400] }]}>Prose & Poetry</Text>
              </View>
              <View style={[s.tag, { backgroundColor: theme.elevated }]}>
                <Text style={[s.tagText, { color: theme.textMuted }]}>2 pages</Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>

        {/* -- Salam Baith ------------------------------------------------ */}
        <TouchableOpacity
          style={[s.card, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={() => setShowSalamBaith(true)}
          activeOpacity={0.75}
        >
          {/* left accent */}
          <View style={[s.accent, { backgroundColor: '#d4a017' }]} />

          <View style={s.cardBody}>
            <View style={s.cardTop}>
              <View style={[s.iconCircle, { backgroundColor: 'rgba(212,160,23,0.1)' }]}>
                <Ionicons name="heart" size={18} color="#d4a017" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[s.cardArabic, { color: '#d4a017' }]}>?????? ?????</Text>
                <Text style={[s.cardLatin, { color: theme.textSecondary }]}>Salam Baith</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
            </View>

            <Text style={[s.cardVerse, { color: theme.textMuted }]}>
              ??????????? ???????? ?????? ????????????? ? ??????????? ???????? ??????? ?????????????
            </Text>

            <View style={s.cardFooter}>
              <View style={[s.tag, { backgroundColor: 'rgba(212,160,23,0.08)' }]}>
                <Text style={[s.tagText, { color: '#d4a017' }]}>Salawat</Text>
              </View>
              <View style={[s.tag, { backgroundColor: 'rgba(212,160,23,0.08)' }]}>
                <Text style={[s.tagText, { color: '#d4a017' }]}>Baith</Text>
              </View>
              <View style={[s.tag, { backgroundColor: theme.elevated }]}>
                <Text style={[s.tagText, { color: theme.textMuted }]}>2 pages</Text>
              </View>
              <View style={[s.tag, { backgroundColor: theme.elevated }]}>
                <Text style={[s.tagText, { color: theme.textMuted }]}>SKSSF</Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>

        {/* -- Ya Akramal Baith ------------------------------------------- */}
        <TouchableOpacity
          style={[s.card, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={() => setShowYaAkramal(true)}
          activeOpacity={0.75}
        >
          {/* left accent */}
          <View style={[s.accent, { backgroundColor: '#38bdf8' }]} />

          <View style={s.cardBody}>
            <View style={s.cardTop}>
              <View style={[s.iconCircle, { backgroundColor: 'rgba(56,189,248,0.1)' }]}>
                <Ionicons name="sparkles" size={18} color="#38bdf8" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[s.cardArabic, { color: '#38bdf8' }]}>??? ???????? ?????</Text>
                <Text style={[s.cardLatin, { color: theme.textSecondary }]}>Ya Akramal Baith</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
            </View>

            <Text style={[s.cardVerse, { color: theme.textMuted }]}>
              ??? ???????? ????????? ??? ??? ???? ??????? ???? ? ??????? ?????? ??????? ?????????? ??????????
            </Text>

            <View style={s.cardFooter}>
              <View style={[s.tag, { backgroundColor: 'rgba(56,189,248,0.08)' }]}>
                <Text style={[s.tagText, { color: '#38bdf8' }]}>Qasida</Text>
              </View>
              <View style={[s.tag, { backgroundColor: 'rgba(56,189,248,0.08)' }]}>
                <Text style={[s.tagText, { color: '#38bdf8' }]}>Baith</Text>
              </View>
              <View style={[s.tag, { backgroundColor: theme.elevated }]}>
                <Text style={[s.tagText, { color: theme.textMuted }]}>2 pages</Text>
              </View>
              <View style={[s.tag, { backgroundColor: theme.elevated }]}>
                <Text style={[s.tagText, { color: theme.textMuted }]}>SKSSF</Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.sm, paddingBottom: Spacing['3xl'], gap: Spacing.md },
  // Header
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.xl, paddingTop: Spacing.base, paddingBottom: Spacing.lg },
  headerSub: { fontSize: Typography.xs, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 2 },
  title: { fontSize: Typography['2xl'], fontWeight: '800', letterSpacing: 0.3 },
  headerBadge: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  headerBadgeText: { fontSize: 20, color: '#f472b6' },
  // Card
  card: {
    borderRadius: BorderRadius['2xl'],
    borderWidth: 1,
    flexDirection: 'row',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  accent: { width: 4, borderRadius: 0 },
  cardBody: { flex: 1, padding: Spacing.lg, gap: Spacing.md },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  iconCircle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  cardArabic: { fontSize: 18, fontWeight: '800', lineHeight: 26 },
  cardLatin: { fontSize: Typography.xs, fontWeight: '600', letterSpacing: 0.3, marginTop: 1 },
  cardVerse: { fontSize: Typography.sm, lineHeight: 22, textAlign: 'right' },
  cardFooter: { flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap' },
  tag: { borderRadius: BorderRadius.full, paddingHorizontal: Spacing.sm, paddingVertical: 3 },
  tagText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
});

