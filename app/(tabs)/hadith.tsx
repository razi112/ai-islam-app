import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, Modal, ScrollView, Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];
type LangCode = 'en' | 'ml';

interface LangOption { code: LangCode; label: string; }
const LANG_OPTIONS: LangOption[] = [
  { code: 'en', label: 'English' },
  { code: 'ml', label: 'Malayalam' },
];

interface Hadith {
  id: string;
  title: string;
  arabic: string;
  translationEn: string;
  translationMl: string;
  reference: string;
}

interface HadithCategory {
  id: string;
  label: string;
  icon: IoniconName;
  color: string;
  hadiths: Hadith[];
}

const HADITH_CATEGORIES: HadithCategory[] = [
  {
    id: 'faith',
    label: 'Faith',
    icon: 'heart-outline',
    color: Colors.emerald[400],
    hadiths: [
      {
        id: 'f1',
        title: 'Intentions',
        arabic: 'إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ',
        translationEn: 'Actions are judged by intentions.',
        translationMl: 'പ്രവൃത്തികൾ എല്ലാം നിയ്യത്തിനനുസരിച്ചാണ് വിലയിരുത്തപ്പെടുന്നത്.',
        reference: 'Sahih al-Bukhari',
      },
      {
        id: 'f2',
        title: 'Brotherly Love',
        arabic: 'لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ',
        translationEn: 'None of you truly believes until he loves for his brother what he loves for himself.',
        translationMl: 'സ്വന്തത്തിനായി ഇഷ്ടപ്പെടുന്നത് സഹോദരനായി ഇഷ്ടപ്പെടുന്നതുവരെ ഒരാളുടെയും ഈമാൻ പൂർണ്ണമാകില്ല.',
        reference: 'Sahih Muslim',
      },
      {
        id: 'f3',
        title: 'Love for Prophet ﷺ',
        arabic: 'لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى أَكُونَ أَحَبَّ إِلَيْهِ مِنْ وَالِدِهِ وَوَلَدِهِ وَالنَّاسِ أَجْمَعِينَ',
        translationEn: 'None of you truly believes until I am more beloved to him than his parents, his children, and all of mankind.',
        translationMl: 'ഞാൻ അവന്റെ മാതാപിതാക്കളിലും മക്കളിലും സർവ്വജനങ്ങളിലും കൂടുതലായി പ്രിയങ്കരനാകുന്നതുവരെ ഒരാളുടെയും ഈമാൻ പൂർണ്ണമാകില്ല.',
        reference: 'Sahih al-Bukhari',
      },
      {
        id: 'f4',
        title: 'Modesty',
        arabic: 'الْحَيَاءُ مِنَ الْإِيمَانِ',
        translationEn: 'Modesty is a part of faith.',
        translationMl: 'ലജ്ജ ഈമാനിന്റെ ഭാഗമാണ്.',
        reference: 'Sahih al-Bukhari',
      },
      {
        id: 'f5',
        title: 'Strong Believer',
        arabic: 'الْمُؤْمِنُ الْقَوِيُّ خَيْرٌ وَأَحَبُّ إِلَى اللَّهِ مِنَ الْمُؤْمِنِ الضَّعِيفِ',
        translationEn: 'The strong believer is better and more beloved to Allah than the weak believer.',
        translationMl: 'ശക്തനായ മുഅ്മിൻ ദുർബലനായ മുഅ്മിനേക്കാൾ അല്ലാഹുവിന് കൂടുതൽ പ്രിയങ്കരനാണ്.',
        reference: 'Sahih Muslim',
      },
    ],
  },
  {
    id: 'character',
    label: 'Character',
    icon: 'star-outline',
    color: Colors.gold[400],
    hadiths: [
      {
        id: 'c1',
        title: 'Smiling is Charity',
        arabic: 'تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ صَدَقَةٌ',
        translationEn: 'Your smile in the face of your brother is charity.',
        translationMl: 'നിന്റെ സഹോദരന്റെ മുഖത്ത് നീ പുഞ്ചിരിയോടെ കാണിക്കുന്നത് ഒരു സ്വദഖയാണ്.',
        reference: 'Jami` at-Tirmidhi',
      },
      {
        id: 'c2',
        title: 'Good Speech',
        arabic: 'مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الْآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ',
        translationEn: 'Whoever believes in Allah and the Last Day should speak good or remain silent.',
        translationMl: 'അല്ലാഹുവിലും അന്ത്യദിനത്തിലും വിശ്വസിക്കുന്നവർ നല്ലത് സംസാരിക്കുകയോ അല്ലെങ്കിൽ മൗനം പാലിക്കുകയോ ചെയ്യട്ടെ.',
        reference: 'Sahih al-Bukhari',
      },
      {
        id: 'c3',
        title: 'Kindness',
        arabic: 'إِنَّ اللَّهَ رَفِيقٌ يُحِبُّ الرِّفْقَ',
        translationEn: 'Allah is gentle and loves gentleness.',
        translationMl: 'അല്ലാഹു സൗമ്യതയുള്ളവനാണ്; അവൻ സൗമ്യതയെ ഇഷ്ടപ്പെടുന്നു.',
        reference: 'Sahih Muslim',
      },
      {
        id: 'c4',
        title: 'Best Among You',
        arabic: 'خَيْرُكُمْ خَيْرُكُمْ لِأَهْلِهِ',
        translationEn: 'The best of you is the one who is best to his family.',
        translationMl: 'നിങ്ങളിൽ ഏറ്റവും നല്ലവർ കുടുംബത്തോട് ഏറ്റവും നല്ലവരാണ്.',
        reference: 'Jami` at-Tirmidhi',
      },
      {
        id: 'c5',
        title: 'Ease in Religion',
        arabic: 'يَسِّرُوا وَلَا تُعَسِّرُوا',
        translationEn: 'Make things easy and do not make them difficult.',
        translationMl: 'കാര്യങ്ങൾ എളുപ്പമാക്കുക; പ്രയാസപ്പെടുത്തരുത്.',
        reference: 'Sahih al-Bukhari',
      },
    ],
  },
  {
    id: 'mercy',
    label: 'Mercy',
    icon: 'heart-circle-outline',
    color: Colors.emerald[300],
    hadiths: [
      {
        id: 'mr1',
        title: 'Mercy',
        arabic: 'الرَّاحِمُونَ يَرْحَمُهُمُ الرَّحْمٰنُ',
        translationEn: 'The merciful will be shown mercy by the Most Merciful.',
        translationMl: 'കരുണ കാണിക്കുന്നവർക്കു അർ-റഹ്മാൻ കരുണ കാണിക്കും.',
        reference: 'Jami` at-Tirmidhi',
      },
      {
        id: 'mr2',
        title: 'Gratitude',
        arabic: 'مَنْ لَا يَشْكُرِ النَّاسَ لَا يَشْكُرِ اللَّهَ',
        translationEn: 'Whoever does not thank people does not thank Allah.',
        translationMl: 'മനുഷ്യരോട് നന്ദി പറയാത്തവർ അല്ലാഹുവിനോടും നന്ദി പറയുന്നില്ല.',
        reference: 'Sunan Abi Dawud',
      },
      {
        id: 'mr3',
        title: 'Patience',
        arabic: 'وَمَا أُعْطِيَ أَحَدٌ عَطَاءً خَيْرًا وَأَوْسَعَ مِنَ الصَّبْرِ',
        translationEn: 'No one has been given a gift better and more comprehensive than patience.',
        translationMl: 'ക്ഷമയെക്കാൾ ശ്രേഷ്ഠമായൊരു അനുഗ്രഹം ആരും ലഭിച്ചിട്ടില്ല.',
        reference: 'Sahih al-Bukhari',
      },
    ],
  },
  {
    id: 'knowledge',
    label: 'Knowledge',
    icon: 'book-outline',
    color: Colors.gold[300],
    hadiths: [
      {
        id: 'k1',
        title: 'Seeking Knowledge',
        arabic: 'طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ',
        translationEn: 'Seeking knowledge is an obligation upon every Muslim.',
        translationMl: 'വിദ്യ അന്വേഷിക്കുന്നത് ഓരോ മുസ്ലിമിനും നിർബന്ധമാണ്.',
        reference: 'Sunan Ibn Majah',
      },
    ],
  },
  {
    id: 'purity',
    label: 'Purity',
    icon: 'water-outline',
    color: Colors.emerald[400],
    hadiths: [
      {
        id: 'pu1',
        title: 'Cleanliness',
        arabic: 'الطُّهُورُ شَطْرُ الْإِيمَانِ',
        translationEn: 'Cleanliness is half of faith.',
        translationMl: 'ശുചിത്വം ഈമാനിന്റെ പാതിയാണ്.',
        reference: 'Sahih Muslim',
      },
    ],
  },
];

export default function HadithScreen() {
  const { theme } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState<string>('faith');
  const [selectedHadith, setSelectedHadith] = useState<Hadith | null>(null);
  const [lang, setLang] = useState<LangCode>('ml');
  const [search, setSearch] = useState('');

  const category = useMemo(
    () => HADITH_CATEGORIES.find((c) => c.id === selectedCategory) ?? HADITH_CATEGORIES[0],
    [selectedCategory],
  );

  const filteredHadiths = useMemo(() => {
    if (!search.trim()) return category.hadiths;
    const q = search.toLowerCase();
    return category.hadiths.filter(
      (h) =>
        h.title.toLowerCase().includes(q) ||
        h.translationEn.toLowerCase().includes(q) ||
        h.translationMl.includes(q) ||
        h.reference.toLowerCase().includes(q),
    );
  }, [category, search]);

  return (
    <SafeAreaView style={[s.container, { backgroundColor: theme.bg }]}>
      {/* Header */}
      <View style={s.header}>
        <View>
          <Text style={[s.title, { color: theme.textPrimary }]}>Hadith</Text>
          <Text style={[s.subtitle, { color: theme.textMuted }]}>🌙 Beautiful Hadith Collection</Text>
        </View>
        <View style={[s.langToggle, { backgroundColor: theme.card, borderColor: theme.border }]}>
          {LANG_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.code}
              onPress={() => setLang(opt.code)}
              style={[s.langBtn, lang === opt.code && { backgroundColor: Colors.emerald[700] }]}
            >
              <Text style={[s.langBtnText, { color: lang === opt.code ? Colors.emerald[300] : theme.textMuted }]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Search */}
      <View style={[s.searchBar, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Ionicons name="search-outline" size={16} color={theme.textMuted} />
        <TextInput
          style={[s.searchInput, { color: theme.textPrimary }]}
          placeholder="Search hadith…"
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

      {/* Category chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.categories}
      >
        {HADITH_CATEGORIES.map((cat) => {
          const active = cat.id === selectedCategory;
          return (
            <TouchableOpacity
              key={cat.id}
              onPress={() => { setSelectedCategory(cat.id); setSearch(''); }}
              style={[
                s.chip,
                { backgroundColor: active ? 'rgba(16,185,129,0.15)' : theme.card, borderColor: active ? Colors.emerald[600] : theme.border },
              ]}
            >
              <Ionicons name={cat.icon} size={14} color={active ? Colors.emerald[400] : theme.textMuted} />
              <Text style={[s.chipText, { color: active ? Colors.emerald[400] : theme.textMuted }]}>{cat.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Hadith list */}
      <FlatList
        data={filteredHadiths}
        keyExtractor={(item) => item.id}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="search-outline" size={40} color={theme.textMuted} />
            <Text style={[s.emptyText, { color: theme.textMuted }]}>No hadith found</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[s.hadithCard, { backgroundColor: theme.card, borderColor: theme.border }]}
            onPress={() => setSelectedHadith(item)}
            activeOpacity={0.8}
          >
            <View style={s.hadithCardHeader}>
              <Text style={[s.hadithTitle, { color: theme.textPrimary }]}>{item.title}</Text>
              <View style={[s.refBadge, { backgroundColor: 'rgba(251,191,36,0.1)' }]}>
                <Text style={s.refText}>{item.reference}</Text>
              </View>
            </View>
            <Text style={s.hadithArabic} numberOfLines={2}>{item.arabic}</Text>
            <Text style={[s.hadithTranslation, { color: theme.textSecondary }]} numberOfLines={2}>
              {lang === 'ml' ? item.translationMl : item.translationEn}
            </Text>
            <View style={s.readMore}>
              <Text style={s.readMoreText}>Read full hadith</Text>
              <Ionicons name="chevron-forward" size={14} color={Colors.emerald[400]} />
            </View>
          </TouchableOpacity>
        )}
      />

      {/* Detail Modal */}
      <Modal visible={!!selectedHadith} animationType="slide" transparent onRequestClose={() => setSelectedHadith(null)}>
        <Pressable style={s.modalOverlay} onPress={() => setSelectedHadith(null)} />
        <View style={[s.modalSheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {selectedHadith && (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.modalContent}>
              {/* Handle */}
              <View style={[s.handle, { backgroundColor: theme.border }]} />

              {/* Title row */}
              <View style={s.modalHeader}>
                <Text style={[s.modalTitle, { color: theme.textPrimary }]}>{selectedHadith.title}</Text>
                <TouchableOpacity onPress={() => setSelectedHadith(null)}>
                  <Ionicons name="close-circle" size={26} color={theme.textMuted} />
                </TouchableOpacity>
              </View>

              {/* Reference */}
              <View style={[s.refBadge, { backgroundColor: 'rgba(251,191,36,0.1)', alignSelf: 'flex-start', marginBottom: Spacing.xl }]}>
                <Ionicons name="library-outline" size={12} color={Colors.gold[400]} />
                <Text style={s.refText}>{selectedHadith.reference}</Text>
              </View>

              {/* Arabic */}
              <View style={[s.arabicBox, { backgroundColor: 'rgba(16,185,129,0.06)', borderColor: 'rgba(16,185,129,0.2)' }]}>
                <Text style={s.arabicText}>{selectedHadith.arabic}</Text>
              </View>

              {/* Meaning label */}
              <Text style={[s.sectionLabel, { color: theme.textMuted }]}>
                Meaning ({lang === 'ml' ? 'Malayalam' : 'English'})
              </Text>
              <Text style={[s.translationText, { color: theme.textPrimary }]}>
                {lang === 'ml' ? `"${selectedHadith.translationMl}"` : `"${selectedHadith.translationEn}"`}
              </Text>

              {/* Lang toggle inside modal */}
              <View style={[s.langToggle, { backgroundColor: theme.card, borderColor: theme.border, alignSelf: 'center', marginTop: Spacing.xl }]}>
                {LANG_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt.code}
                    onPress={() => setLang(opt.code)}
                    style={[s.langBtn, lang === opt.code && { backgroundColor: Colors.emerald[700] }]}
                  >
                    <Text style={[s.langBtnText, { color: lang === opt.code ? Colors.emerald[300] : theme.textMuted }]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.xl, paddingTop: Spacing.base, paddingBottom: Spacing.md,
  },
  title: { fontSize: Typography['2xl'], fontWeight: '700' },
  subtitle: { fontSize: Typography.xs, marginTop: 2 },
  langToggle: { flexDirection: 'row', borderRadius: BorderRadius.lg, borderWidth: 1, overflow: 'hidden' },
  langBtn: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, minWidth: 72, alignItems: 'center' },
  langBtnText: { fontSize: Typography.xs, fontWeight: '600' },
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: Spacing.xl, marginBottom: Spacing.md,
    borderRadius: BorderRadius.lg, borderWidth: 1,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, gap: Spacing.sm,
  },
  searchInput: { flex: 1, fontSize: Typography.sm },
  categories: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing.md, gap: Spacing.sm },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: Spacing.md, height: 34,
    borderRadius: BorderRadius.full, borderWidth: 1,
  },
  chipText: { fontSize: Typography.xs, fontWeight: '600' },
  list: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing['2xl'], gap: Spacing.md },
  hadithCard: { borderRadius: BorderRadius.xl, padding: Spacing.lg, borderWidth: 1, gap: Spacing.sm },
  hadithCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: Spacing.sm },
  hadithTitle: { flex: 1, fontSize: Typography.base, fontWeight: '700' },
  refBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: BorderRadius.full, paddingHorizontal: Spacing.sm, paddingVertical: 3,
  },
  refText: { fontSize: Typography.xs, color: Colors.gold[400], fontWeight: '600' },
  hadithArabic: { fontSize: 20, color: Colors.gold[300], textAlign: 'right', lineHeight: 36 },
  hadithTranslation: { fontSize: Typography.sm, lineHeight: 20, fontStyle: 'italic' },
  readMore: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: Spacing.xs },
  readMoreText: { fontSize: Typography.xs, color: Colors.emerald[400], fontWeight: '600' },
  empty: { alignItems: 'center', paddingTop: 60, gap: Spacing.md },
  emptyText: { fontSize: Typography.base },
  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalSheet: {
    borderTopLeftRadius: BorderRadius['2xl'], borderTopRightRadius: BorderRadius['2xl'],
    borderWidth: 1, borderBottomWidth: 0,
    maxHeight: '80%',
  },
  modalContent: { padding: Spacing.xl, paddingBottom: Spacing['3xl'] },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: Spacing.lg },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.md },
  modalTitle: { flex: 1, fontSize: Typography.lg, fontWeight: '700', paddingRight: Spacing.md },
  arabicBox: {
    borderRadius: BorderRadius.xl, borderWidth: 1,
    padding: Spacing.xl, marginBottom: Spacing.xl,
  },
  arabicText: { fontSize: 26, color: Colors.gold[300], textAlign: 'center', lineHeight: 48 },
  sectionLabel: { fontSize: Typography.xs, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: Spacing.sm },
  translationText: { fontSize: Typography.base, lineHeight: 26, fontStyle: 'italic' },
});
