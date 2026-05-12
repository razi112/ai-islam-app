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

interface Dua {
  id: string;
  title: string;
  arabic: string;
  transliteration: string;
  translation: string;
  translationMl: string;
  source: string;
}

interface DuaCategory {
  id: string;
  label: string;
  icon: IoniconName;
  color: string;
  duas: Dua[];
}

const DUA_CATEGORIES: DuaCategory[] = [
  {
    id: 'morning',
    label: 'Morning',
    icon: 'sunny-outline',
    color: Colors.gold[400],
    duas: [
      {
        id: 'm1',
        title: 'Waking Up',
        arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
        transliteration: "Alhamdu lillahil-ladhi ahyana ba'da ma amatana wa ilayhin-nushur",
        translation: 'All praise is for Allah who gave us life after having taken it from us and unto Him is the resurrection.',
        translationMl: 'ഞങ്ങളെ മരിപ്പിച്ചതിനു ശേഷം ജീവിപ്പിച്ച അല്ലാഹുവിന് സ്തുതി, അവനിലേക്കാണ് ഉയിർത്തെഴുന്നേൽപ്പ്.',
        source: 'Bukhari 6312',
      },
      {
        id: 'm2',
        title: 'Morning Remembrance',
        arabic: 'اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ',
        transliteration: 'Allahumma bika asbahna wa bika amsayna wa bika nahya wa bika namutu wa ilaykan-nushur',
        translation: 'O Allah, by You we enter the morning and by You we enter the evening, by You we live and by You we die, and to You is the resurrection.',
        translationMl: 'അല്ലാഹുവേ, നിന്നാൽ ഞങ്ങൾ പ്രഭാതത്തിലേക്ക് പ്രവേശിക്കുന്നു, നിന്നാൽ സന്ധ്യയിലേക്ക്, നിന്നാൽ ജീവിക്കുന്നു, നിന്നാൽ മരിക്കുന്നു, നിന്നിലേക്കാണ് ഉയിർത്തെഴുന്നേൽപ്പ്.',
        source: 'Tirmidhi 3391',
      },
      {
        id: 'm3',
        title: 'Sayyid al-Istighfar (Morning)',
        arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
        transliteration: "Allahumma anta rabbi la ilaha illa anta khalaqtani wa ana abduka wa ana ala ahdika wa wa'dika mastata'tu a'udhu bika min sharri ma sana'tu abu'u laka bini'matika alayya wa abu'u bidhanbi faghfir li fa innahu la yaghfirudh-dhunuba illa ant",
        translation: 'O Allah, You are my Lord. There is no god but You. You created me and I am Your servant, and I am upon Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your blessing upon me and I acknowledge my sin, so forgive me, for none forgives sins except You.',
        translationMl: 'അല്ലാഹുവേ, നീ എന്റെ രക്ഷിതാവാണ്. നിന്നല്ലാതെ ആരാധ്യനില്ല. നീ എന്നെ സൃഷ്ടിച്ചു, ഞാൻ നിന്റെ അടിമയാണ്. ഞാൻ കഴിവിന്റെ പരമാവധി നിന്റെ ഉടമ്പടിയിലും വാഗ്ദാനത്തിലും ഉറച്ചുനിൽക്കുന്നു. ഞാൻ ചെയ്തതിന്റെ തിന്മയിൽ നിന്ന് നിന്നിൽ അഭയം തേടുന്നു. നിന്റെ അനുഗ്രഹം ഞാൻ സ്വീകരിക്കുന്നു, എന്റെ പാപം ഞാൻ ഏറ്റുപറയുന്നു, അതിനാൽ എന്നോട് പൊറുക്കേണമേ, നിന്നല്ലാതെ പാപങ്ങൾ പൊറുക്കുന്നവനില്ല.',
        source: 'Bukhari 6306',
      },
      {
        id: 'm4',
        title: 'Protection in the Morning',
        arabic: 'اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ',
        transliteration: 'Allahumma bika asbahna wa bika amsayna wa bika nahya wa bika namutu wa ilaykal-masir',
        translation: 'O Allah, by You we enter the morning and by You we enter the evening, by You we live and by You we die, and to You is the final return.',
        translationMl: 'അല്ലാഹുവേ, നിന്നാൽ ഞങ്ങൾ പ്രഭാതത്തിലേക്ക് പ്രവേശിക്കുന്നു, നിന്നാൽ സന്ധ്യയിലേക്ക്, നിന്നാൽ ജീവിക്കുന്നു, നിന്നാൽ മരിക്കുന്നു, നിന്നിലേക്കാണ് മടക്കം.',
        source: 'Tirmidhi 3391',
      },
      {
        id: 'm5',
        title: 'Entering the Morning with Faith',
        arabic: 'أَصْبَحْنَا عَلَى فِطْرَةِ الْإِسْلَامِ وَعَلَى كَلِمَةِ الْإِخْلَاصِ وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ',
        transliteration: "Asbahna ala fitratil-islam wa ala kalimati-l-ikhlas wa ala dini nabiyyina Muhammadin wa ala millati abina Ibrahima hanifan wa ma kana minal-mushrikin",
        translation: 'We have entered the morning upon the natural religion of Islam, upon the word of sincerity, upon the religion of our Prophet Muhammad, and upon the way of our father Ibrahim, who was upright and was not of the polytheists.',
        translationMl: 'ഞങ്ങൾ ഇസ്‌ലാമിന്റെ പ്രകൃതിദത്ത മതത്തിലും ഏകത്വത്തിന്റെ വചനത്തിലും ഞങ്ങളുടെ നബി മുഹമ്മദ് (സ) യുടെ ദീനിലും ഞങ്ങളുടെ പിതാവ് ഇബ്‌റാഹീം (അ) ന്റെ മാർഗ്ഗത്തിലും പ്രഭാതത്തിലേക്ക് പ്രവേശിച്ചു.',
        source: 'Ahmad 15369',
      },
      {
        id: 'm6',
        title: 'Morning Dua for Gratitude',
        arabic: 'اللَّهُمَّ مَا أَصْبَحَ بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ',
        transliteration: 'Allahumma ma asbaha bi min ni\'matin aw bi-ahadin min khalqika faminka wahdaka la sharika laka falakal-hamdu wa lakash-shukr',
        translation: 'O Allah, whatever blessing I or any of Your creation have entered the morning with, it is from You alone, You have no partner. So to You belongs all praise and to You belongs all thanks.',
        translationMl: 'അല്ലാഹുവേ, ഞാനോ നിന്റെ സൃഷ്ടികളിൽ ആരെങ്കിലുമോ ഈ പ്രഭാതത്തിൽ ഏതൊരു അനുഗ്രഹത്തോടെ ഉണർന്നാലും അത് നിന്നിൽ നിന്ന് മാത്രമാണ്, നിനക്ക് പങ്കാളിയില്ല. അതിനാൽ നിനക്കാണ് സ്തുതിയും നന്ദിയും.',
        source: 'Abu Dawud 5073',
      },
    ],
  },
  {
    id: 'evening',
    label: 'Evening',
    icon: 'moon-outline',
    color: Colors.emerald[400],
    duas: [
      {
        id: 'e1',
        title: 'Evening Remembrance',
        arabic: 'اللَّهُمَّ بِكَ أَمْسَيْنَا وَبِكَ أَصْبَحْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ',
        transliteration: 'Allahumma bika amsayna wa bika asbahna wa bika nahya wa bika namutu wa ilaykal-masir',
        translation: 'O Allah, by You we enter the evening and by You we enter the morning, by You we live and by You we die, and to You is the final return.',
        translationMl: 'അല്ലാഹുവേ, നിന്നാൽ ഞങ്ങൾ സന്ധ്യയിലേക്ക് പ്രവേശിക്കുന്നു, നിന്നാൽ പ്രഭാതത്തിലേക്ക്, നിന്നാൽ ജീവിക്കുന്നു, നിന്നാൽ മരിക്കുന്നു, നിന്നിലേക്കാണ് മടക്കം.',
        source: 'Tirmidhi 3391',
      },
      {
        id: 'e2',
        title: 'Evening Protection',
        arabic: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
        transliteration: "Amsayna wa amsal-mulku lillahi walhamdu lillahi la ilaha illallahu wahdahu la sharika lahu lahul-mulku wa lahul-hamdu wa huwa ala kulli shay'in qadir",
        translation: 'We have entered the evening and the dominion belongs to Allah. All praise is for Allah. There is no god but Allah, alone, without partner. To Him belongs the dominion and to Him belongs all praise, and He is over all things capable.',
        translationMl: 'ഞങ്ങൾ സന്ധ്യയിലേക്ക് പ്രവേശിച്ചു, ആധിപത്യം അല്ലാഹുവിനാണ്. സ്തുതി അല്ലാഹുവിന്. അല്ലാഹുവല്ലാതെ ആരാധ്യനില്ല, ഏകൻ, പങ്കാളിയില്ലാത്തവൻ. ആധിപത്യം അവനും സ്തുതി അവനും, അവൻ സർവ്വ കാര്യങ്ങളിലും ശക്തനാണ്.',
        source: 'Muslim 2723',
      },
      {
        id: 'e3',
        title: 'Evening Gratitude',
        arabic: 'اللَّهُمَّ مَا أَمْسَى بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ',
        transliteration: "Allahumma ma amsa bi min ni'matin aw bi-ahadin min khalqika faminka wahdaka la sharika laka falakal-hamdu wa lakash-shukr",
        translation: 'O Allah, whatever blessing I or any of Your creation have entered the evening with, it is from You alone, You have no partner. So to You belongs all praise and to You belongs all thanks.',
        translationMl: 'അല്ലാഹുവേ, ഞാനോ നിന്റെ സൃഷ്ടികളിൽ ആരെങ്കിലുമോ ഈ സന്ധ്യയിൽ ഏതൊരു അനുഗ്രഹത്തോടെ ഉണ്ടെങ്കിലും അത് നിന്നിൽ നിന്ന് മാത്രമാണ്. നിനക്കാണ് സ്തുതിയും നന്ദിയും.',
        source: 'Abu Dawud 5073',
      },
      {
        id: 'e4',
        title: 'Before Sleeping',
        arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
        transliteration: 'Bismika Allahumma amutu wa ahya',
        translation: 'In Your name, O Allah, I die and I live.',
        translationMl: 'നിന്റെ നാമത്തിൽ, അല്ലാഹുവേ, ഞാൻ മരിക്കുകയും ജീവിക്കുകയും ചെയ്യുന്നു.',
        source: 'Bukhari 6324',
      },
      {
        id: 'e5',
        title: 'Dua Before Sleep (Al-Kafirun)',
        arabic: 'اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ',
        transliteration: 'Allahumma qini adhabaka yawma tab\'athu ibadak',
        translation: 'O Allah, protect me from Your punishment on the Day You resurrect Your servants.',
        translationMl: 'അല്ലാഹുവേ, നിന്റെ അടിമകളെ ഉയിർത്തെഴുന്നേൽപ്പിക്കുന്ന ദിവസം നിന്റെ ശിക്ষയിൽ നിന്ന് എന്നെ കാക്കേണമേ.',
        source: 'Abu Dawud 5045',
      },
    ],
  },
  {
    id: 'protection',
    label: 'Protection',
    icon: 'shield-checkmark-outline',
    color: Colors.emerald[300],
    duas: [
      {
        id: 'p1',
        title: 'Protection from Evil',
        arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
        transliteration: 'A\'udhu bikalimatillahit-tammati min sharri ma khalaq',
        translation: 'I seek refuge in the perfect words of Allah from the evil of what He has created.',
        translationMl: 'അല്ലാഹു സൃഷ്ടിച്ചതിന്റെ തിന്മയിൽ നിന്ന് അല്ലാഹുവിന്റെ പൂർണ്ണ വചനങ്ങളിൽ ഞാൻ അഭയം തേടുന്നു.',
        source: 'Muslim 2708',
      },
      {
        id: 'p2',
        title: 'Ayat al-Kursi',
        arabic: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ',
        transliteration: 'Allahu la ilaha illa huwal-hayyul-qayyum',
        translation: 'Allah – there is no deity except Him, the Ever-Living, the Sustainer of existence.',
        translationMl: 'അല്ലാഹു - അവനല്ലാതെ ആരാധ്യനില്ല, നിത്യജീവനുള്ളവൻ, സർവ്വത്തെയും നിലനിർത്തുന്നവൻ.',
        source: 'Quran 2:255',
      },
      {
        id: 'p3',
        title: 'Hasbiyallah – Complete Trust in Allah',
        arabic: 'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
        transliteration: 'Hasbiyallahu la ilaha illa huwa alayhi tawakkaltu wa huwa rabbul-arshil-azim',
        translation: 'Allah is sufficient for me. There is no god but Him. I have placed my trust in Him, and He is the Lord of the Magnificent Throne.',
        translationMl: 'അല്ലാഹു എനിക്കു മതിയാകുന്നവൻ. അവനെ അല്ലാതെ ആരാധനാർഹൻ ഇല്ല. ഞാൻ അവനിൽ ആശ്രയിച്ചു. അവൻ മഹത്തായ അർഷിന്റെ രക്ഷിതാവാണ്.',
        source: 'Quran 9:129 • ✨ 7× morning & evening',
      },
      {
        id: 'p4',
        title: 'Protection from All Harm 🛡️',
        arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
        transliteration: 'Bismillahil-ladhi la yadurru ma\'a ismihi shay\'un fil-ardi wa la fis-sama\'i wa huwas-sami\'ul-alim',
        translation: 'In the name of Allah, with whose name nothing on earth or in heaven can cause harm, and He is the All-Hearing, the All-Knowing.',
        translationMl: 'ഭൂമിയിലോ ആകാശത്തിലോ ഒന്നും ദോഷം ചെയ്യാനാവാത്ത അല്ലാഹുവിന്റെ നാമത്തിൽ. അവൻ എല്ലാം കേൾക്കുന്നവനും അറിയുന്നവനും ആകുന്നു.',
        source: 'Abu Dawud 5088 • ✨ 3× morning & evening',
      },
      {
        id: 'p5',
        title: 'Protection from Evil Eye & Envy 👁️',
        arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
        transliteration: 'A\'udhu bikalimatillahit-tammati min sharri ma khalaq',
        translation: 'I seek refuge in the perfect words of Allah from the evil of what He has created.',
        translationMl: 'അല്ലാഹുവിന്റെ പൂർണ്ണമായ വചനങ്ങളാൽ അവൻ സൃഷ്ടിച്ച എല്ലാറ്റിന്റെയും ദോഷത്തിൽ നിന്ന് ഞാൻ അഭയം തേടുന്നു.',
        source: 'Muslim 2708 • ✨ Recite at night',
      },
      {
        id: 'p6',
        title: 'Ayat al-Kursi – Before Sleep 🌌',
        arabic: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ',
        transliteration: 'Allahu la ilaha illa huwal-hayyul-qayyum, la ta\'khudhuhu sinatun wa la nawm, lahu ma fis-samawati wa ma fil-ard',
        translation: 'Allah – there is no deity except Him, the Ever-Living, the Sustainer of existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth.',
        translationMl: 'അല്ലാഹു - അവനല്ലാതെ ആരാധ്യനില്ല, നിത്യജീവനുള്ളവൻ, സർവ്വത്തെയും നിലനിർത്തുന്നവൻ. മയക്കമോ ഉറക്കമോ അവനെ ബാധിക്കില്ല. ആകാശങ്ങളിലും ഭൂമിയിലും ഉള്ളതെല്ലാം അവന്റേതാണ്.',
        source: 'Quran 2:255 • ✨ Recite before sleep for Allah\'s protection all night',
      },
      {
        id: 'p7',
        title: 'Three Quls – Morning & Evening Shield 🛡️🌙',
        arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ قُلْ أَعُوذُ بِرَبِّ النَّاسِ',
        transliteration: 'Qul huwallahu ahad • Qul a\'udhu birabbil-falaq • Qul a\'udhu birabbin-nas',
        translation: 'Surah Al-Ikhlas, Surah Al-Falaq, and Surah An-Nas — the three Quls that form a spiritual shield.',
        translationMl: 'സൂറ അൽ-ഇഖ്‌ലാസ്, സൂറ അൽ-ഫലഖ്, സൂറ അൻ-നാസ് — ഹൃദയത്തിന് ഒരു ആത്മീയ കവചം 🛡️',
        source: 'Abu Dawud 5082 • ✨ 3× each, morning & evening',
      },
    ],
  },
  {
    id: 'travel',
    label: 'Travel',
    icon: 'airplane-outline',
    color: Colors.gold[300],
    duas: [
      {
        id: 't1',
        title: 'Before Travelling',
        arabic: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنقَلِبُونَ',
        transliteration: 'Subhanal-ladhi sakhkhara lana hadha wa ma kunna lahu muqrinin wa inna ila rabbina lamunqalibun',
        translation: 'Glory be to Him who has subjected this to us, and we could not have [otherwise] subdued it. And indeed we, to our Lord, will [surely] return.',
        translationMl: 'ഇതിനെ ഞങ്ങൾക്ക് കീഴ്പ്പെടുത്തിത്തന്ന അവൻ എത്ര പരിശുദ്ധൻ! ഞങ്ങൾക്ക് ഇതിനെ കീഴ്പ്പെടുത്താൻ കഴിയുമായിരുന്നില്ല. ഞങ്ങൾ ഞങ്ങളുടെ രക്ഷിതാവിലേക്ക് തിരിച്ചുപോകുന്നവരാണ്.',
        source: 'Quran 43:13-14',
      },
      {
        id: 't2',
        title: 'Safety During Travel 🛡️',
        arabic: 'اللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هٰذَا الْبِرَّ وَالتَّقْوَىٰ وَمِنَ الْعَمَلِ مَا تَرْضَىٰ',
        transliteration: "Allāhumma innā nas'aluka fī safarinā hādhā al-birra wat-taqwā wa minal-'amali mā tarḍā",
        translation: 'O Allah, we ask You in this journey of ours for righteousness, piety, and deeds that please You.',
        translationMl: 'അല്ലാഹുവേ, ഈ യാത്രയിൽ നന്മയും ഭക്തിയും നിനക്കിഷ്ടമുള്ള പ്രവൃത്തികളും ഞങ്ങൾ നിന്നോട് ചോദിക്കുന്നു.',
        source: 'Muslim 1342',
      },
      {
        id: 't3',
        title: 'Protection from Accidents 🚗✨',
        arabic: 'بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
        transliteration: "Bismillāhi tawakkaltu 'alallāh, wa lā ḥawla wa lā quwwata illā billāh",
        translation: 'In the name of Allah, I place my trust in Allah, and there is no power or strength except with Allah.',
        translationMl: 'അല്ലാഹുവിന്റെ നാമത്തിൽ ഞാൻ യാത്ര തുടങ്ങുന്നു. ഞാൻ അല്ലാഹുവിൽ ആശ്രയിച്ചു. അല്ലാഹുവിന്റെ സഹായമില്ലാതെ യാതൊരു ശക്തിയും കഴിവും ഇല്ല.',
        source: 'Abu Dawud 5095',
      },
      {
        id: 't4',
        title: 'Returning Home 🌙🏠',
        arabic: 'آيِبُونَ تَائِبُونَ عَابِدُونَ لِرَبِّنَا حَامِدُونَ',
        transliteration: "Āyibūna tā'ibūna 'ābidūna lirabbinā ḥāmidūn",
        translation: 'We return, repent, worship, and praise our Lord.',
        translationMl: 'ഞങ്ങൾ മടങ്ങിയെത്തിയവരും, പാപമോചനം തേടുന്നവരും, നമ്മുടെ രക്ഷിതാവിനെ ആരാധിക്കുന്നവരും, അവനെ സ്തുതിക്കുന്നവരുമാണ്.',
        source: 'Muslim 1342',
      },
    ],
  },
  {
    id: 'food',
    label: 'Food',
    icon: 'restaurant-outline',
    color: Colors.gold[400],
    duas: [
      {
        id: 'f1',
        title: 'Before Eating',
        arabic: 'بِسْمِ اللَّهِ',
        transliteration: 'Bismillah',
        translation: 'In the name of Allah.',
        translationMl: 'അല്ലാഹുവിന്റെ നാമത്തിൽ.',
        source: 'Abu Dawud 3767',
      },
      {
        id: 'f2',
        title: 'Forgot to Say Bismillah',
        arabic: 'بِسْمِ اللَّهِ أَوَّلَهُ وَآخِرَهُ',
        transliteration: 'Bismillahi awwalahu wa akhirah',
        translation: 'In the name of Allah at its beginning and at its end.',
        translationMl: 'ആരംഭത്തിലും അവസാനത്തിലും അല്ലാഹുവിന്റെ നാമത്തിൽ.',
        source: 'Abu Dawud 3767',
      },
      {
        id: 'f3',
        title: 'After Eating',
        arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ',
        transliteration: "Alhamdu lillahil-ladhi at'amani hadha wa razaqanihi min ghayri hawlin minni wa la quwwah",
        translation: 'All praise is for Allah who fed me this and provided it for me without any power or strength on my part.',
        translationMl: 'എനിക്ക് ഈ ഭക്ഷണം നൽകിയതും, എന്റെ ശക്തിയാലോ കഴിവാലോ അല്ലാതെ ഉപജീവനമായി നൽകിയതുമായ അല്ലാഹുവിനാണ് സ്തുതി.',
        source: 'Tirmidhi 3458',
      },
      {
        id: 'f4',
        title: 'After Eating at a Host\'s Home',
        arabic: 'اللَّهُمَّ بَارِكْ لَهُمْ فِيمَا رَزَقْتَهُمْ وَاغْفِرْ لَهُمْ وَارْحَمْهُمْ',
        transliteration: 'Allahumma barik lahum fima razaqtahum waghfir lahum warhamhum',
        translation: 'O Allah, bless them in what You have provided for them, forgive them, and have mercy on them.',
        translationMl: 'അല്ലാഹുവേ, നീ അവർക്കു നൽകിയ ഉപജീവനത്തിൽ ബറകത്ത് നൽകേണമേ, അവരെ ക്ഷമിക്കേണമേ, അവരോട് കരുണ കാണിക്കേണമേ.',
        source: 'Muslim 2042',
      },
      {
        id: 'f5',
        title: 'When Drinking Milk 🥛',
        arabic: 'اللَّهُمَّ بَارِكْ لَنَا فِيهِ وَزِدْنَا مِنْهُ',
        transliteration: 'Allahumma barik lana fihi wa zidna minhu',
        translation: 'O Allah, bless us in it and give us more of it.',
        translationMl: 'അല്ലാഹുവേ, ഇതിൽ ബറകത്ത് നൽകുകയും ഇതിനെ വർധിപ്പിക്കുകയും ചെയ്യേണമേ.',
        source: 'Abu Dawud 3730',
      },
      {
        id: 'f6',
        title: 'Breaking the Fast (Iftar) 🌙',
        arabic: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ',
        transliteration: 'Dhahabad-dhama\'u wabtallatil-uruqu wa thabatal-ajru insha\'allah',
        translation: 'The thirst has gone, the veins are moistened, and the reward is confirmed, if Allah wills.',
        translationMl: 'ദാഹം മാറി, നരമ്പുകൾ നനഞ്ഞു, അല്ലാഹു ഇച്ഛിച്ചാൽ പ്രതിഫലം ഉറപ്പായി.',
        source: 'Abu Dawud 2357',
      },
    ],
  },
  {
    id: 'general',
    label: 'General',
    icon: 'hand-left-outline',
    color: Colors.emerald[400],
    duas: [
      {
        id: 'g1',
        title: 'Best of Both Worlds',
        arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
        transliteration: 'Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina \'adhaban-nar',
        translation: 'Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.',
        translationMl: 'ഞങ്ങളുടെ രക്ഷിതാവേ, ഇഹലോകത്ത് ഞങ്ങൾക്ക് നന്മ നൽകേണമേ, പരലോകത്തും നന്മ നൽകേണമേ, നരകശിക്ഷയിൽ നിന്ന് ഞങ്ങളെ കാക്കേണമേ.',
        source: 'Quran 2:201',
      },
      {
        id: 'g2',
        title: 'Increase in Knowledge',
        arabic: 'رَبِّ زِدْنِي عِلْمًا',
        transliteration: 'Rabbi zidni \'ilma',
        translation: 'My Lord, increase me in knowledge.',
        translationMl: 'എന്റെ രക്ഷിതാവേ, എനിക്ക് അറിവ് വർദ്ധിപ്പിച്ചുതരേണമേ.',
        source: 'Quran 20:114',
      },
      {
        id: 'g3',
        title: 'Seeking Well-being',
        arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ',
        transliteration: 'Allahumma inni as\'alukal-\'afiyah',
        translation: 'O Allah, I ask You for well-being.',
        translationMl: 'അല്ലാഹുവേ, ഞാൻ നിന്നോട് ആരോഗ്യം ചോദിക്കുന്നു.',
        source: 'Abu Dawud 5074',
      },
    ],
  },
];

export default function DuaScreen() {
  const { theme } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState<string>('general');
  const [selectedDua, setSelectedDua] = useState<Dua | null>(null);
  const [lang, setLang] = useState<LangCode>('en');
  const [search, setSearch] = useState('');

  const category = useMemo(
    () => DUA_CATEGORIES.find((c) => c.id === selectedCategory) ?? DUA_CATEGORIES[0],
    [selectedCategory],
  );

  const filteredDuas = useMemo(() => {
    if (!search.trim()) return category.duas;
    const q = search.toLowerCase();
    return category.duas.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.translation.toLowerCase().includes(q) ||
        d.transliteration.toLowerCase().includes(q),
    );
  }, [category, search]);

  return (
    <SafeAreaView style={[s.container, { backgroundColor: theme.bg }]}>
      {/* Header */}
      <View style={s.header}>
        <Text style={[s.title, { color: theme.textPrimary }]}>Duas</Text>
        <View style={[s.langToggle, { backgroundColor: theme.card, borderColor: theme.border }]}>
          {LANG_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.code}
              onPress={() => setLang(opt.code)}
              style={[
                s.langBtn,
                lang === opt.code && { backgroundColor: Colors.emerald[700] },
              ]}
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
          placeholder="Search duas…"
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
        {DUA_CATEGORIES.map((cat) => {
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

      {/* Dua list */}
      <FlatList
        data={filteredDuas}
        keyExtractor={(item) => item.id}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="search-outline" size={40} color={theme.textMuted} />
            <Text style={[s.emptyText, { color: theme.textMuted }]}>No duas found</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[s.duaCard, { backgroundColor: theme.card, borderColor: theme.border }]}
            onPress={() => setSelectedDua(item)}
            activeOpacity={0.8}
          >
            <View style={s.duaCardHeader}>
              <Text style={[s.duaTitle, { color: theme.textPrimary }]}>{item.title}</Text>
              <View style={[s.sourceBadge, { backgroundColor: 'rgba(16,185,129,0.1)', alignSelf: 'flex-start' }]}>
                <Text style={s.sourceText}>{item.source}</Text>
              </View>
            </View>
            <Text style={s.duaArabic} numberOfLines={2}>{item.arabic}</Text>
            <Text style={[s.duaTranslation, { color: theme.textSecondary }]} numberOfLines={2}>
              {lang === 'ml' ? item.translationMl : item.translation}
            </Text>
            <View style={s.readMore}>
              <Text style={s.readMoreText}>Read full dua</Text>
              <Ionicons name="chevron-forward" size={14} color={Colors.emerald[400]} />
            </View>
          </TouchableOpacity>
        )}
      />

      {/* Detail Modal */}
      <Modal visible={!!selectedDua} animationType="slide" transparent onRequestClose={() => setSelectedDua(null)}>
        <Pressable style={s.modalOverlay} onPress={() => setSelectedDua(null)} />
        <View style={[s.modalSheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {selectedDua && (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.modalContent}>
              {/* Handle */}
              <View style={[s.handle, { backgroundColor: theme.border }]} />

              {/* Title row */}
              <View style={s.modalHeader}>
                <Text style={[s.modalTitle, { color: theme.textPrimary }]}>{selectedDua.title}</Text>
                <TouchableOpacity onPress={() => setSelectedDua(null)}>
                  <Ionicons name="close-circle" size={26} color={theme.textMuted} />
                </TouchableOpacity>
              </View>

              {/* Source */}
              <View style={[s.sourceBadge, { backgroundColor: 'rgba(16,185,129,0.1)', alignSelf: 'flex-start', marginBottom: Spacing.xl }]}>
                <Text style={s.sourceText}>{selectedDua.source}</Text>
              </View>

              {/* Arabic */}
              <View style={[s.arabicBox, { backgroundColor: 'rgba(16,185,129,0.06)', borderColor: 'rgba(16,185,129,0.2)' }]}>
                <Text style={s.arabicText}>{selectedDua.arabic}</Text>
              </View>

              {/* Transliteration */}
              <Text style={[s.sectionLabel, { color: theme.textMuted }]}>Transliteration</Text>
              <Text style={[s.transliterationText, { color: theme.textSecondary }]}>{selectedDua.transliteration}</Text>

              {/* Translation */}
              <Text style={[s.sectionLabel, { color: theme.textMuted }]}>
                Translation ({lang === 'ml' ? 'Malayalam' : 'English'})
              </Text>
              <Text style={[s.translationText, { color: theme.textPrimary }]}>
                {lang === 'ml' ? selectedDua.translationMl : selectedDua.translation}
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
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.xl, paddingTop: Spacing.base, paddingBottom: Spacing.md },
  title: { fontSize: Typography['2xl'], fontWeight: '700' },
  langToggle: { flexDirection: 'row', borderRadius: BorderRadius.lg, borderWidth: 1, overflow: 'hidden' },
  langBtn: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, minWidth: 72, alignItems: 'center' },
  langBtnText: { fontSize: Typography.xs, fontWeight: '600' },
  searchBar: { flexDirection: 'row', alignItems: 'center', marginHorizontal: Spacing.xl, marginBottom: Spacing.md, borderRadius: BorderRadius.lg, borderWidth: 1, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, gap: Spacing.sm },
  searchInput: { flex: 1, fontSize: Typography.sm },
  categories: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing.md, gap: Spacing.sm },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: Spacing.md, height: 34, borderRadius: BorderRadius.full, borderWidth: 1 },
  chipText: { fontSize: Typography.xs, fontWeight: '600' },
  list: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing['2xl'], gap: Spacing.md },
  duaCard: { borderRadius: BorderRadius.xl, padding: Spacing.lg, borderWidth: 1, gap: Spacing.sm },
  duaCardHeader: { gap: Spacing.xs },
  duaTitle: { fontSize: Typography.base, fontWeight: '700' },
  sourceBadge: { borderRadius: BorderRadius.full, paddingHorizontal: Spacing.sm, paddingVertical: 3 },
  sourceText: { fontSize: Typography.xs, color: Colors.emerald[400], fontWeight: '600' },
  duaArabic: { fontSize: Typography.arabicSm, color: Colors.gold[300], textAlign: 'right', lineHeight: 34 },
  duaTranslation: { fontSize: Typography.sm, lineHeight: 20 },
  readMore: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-end' },
  readMoreText: { fontSize: Typography.xs, color: Colors.emerald[400], fontWeight: '600' },
  empty: { alignItems: 'center', paddingTop: Spacing['4xl'], gap: Spacing.md },
  emptyText: { fontSize: Typography.base },
  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalSheet: { borderTopLeftRadius: BorderRadius['2xl'], borderTopRightRadius: BorderRadius['2xl'], borderWidth: 1, maxHeight: '80%' },
  modalContent: { padding: Spacing.xl, paddingBottom: Spacing['3xl'] },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: Spacing.lg },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  modalTitle: { fontSize: Typography.lg, fontWeight: '700', flex: 1 },
  arabicBox: { borderRadius: BorderRadius.xl, padding: Spacing.xl, borderWidth: 1, marginBottom: Spacing.xl },
  arabicText: { fontSize: Typography.arabicLg, color: Colors.gold[300], textAlign: 'right', lineHeight: 52 },
  sectionLabel: { fontSize: Typography.xs, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginBottom: Spacing.sm },
  transliterationText: { fontSize: Typography.sm, fontStyle: 'italic', lineHeight: 22, marginBottom: Spacing.xl },
  translationText: { fontSize: Typography.base, lineHeight: 26 },
});
