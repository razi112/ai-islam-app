export const ASHRAQA_HTML = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>أشرق البيت</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: #0a1628;
    color: #e2e8f0;
    font-family: 'Noto Naskh Arabic', 'Noto Serif Arabic', 'Arabic Typesetting', 'Traditional Arabic', 'Scheherazade New', sans-serif;
    padding: 0;
    min-height: 100vh;
  }
  .page-border {
    border: 6px solid #b8860b;
    border-image: repeating-linear-gradient(45deg, #d4a017, #f5c842, #d4a017 10px) 6;
    margin: 12px;
    border-radius: 8px;
    overflow: hidden;
  }
  .page-inner {
    border: 2px solid #c0392b;
    margin: 6px;
    border-radius: 4px;
    padding: 20px 16px 28px;
    background: linear-gradient(180deg, #0d1f3c 0%, #0a1628 100%);
  }
  .page-num {
    text-align: center;
    margin-bottom: 16px;
  }
  .page-num span {
    display: inline-block;
    border: 2px solid #888;
    border-radius: 50%;
    width: 36px; height: 36px;
    line-height: 32px;
    text-align: center;
    font-size: 16px;
    color: #ccc;
  }
  .title-block {
    text-align: center;
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 2px solid rgba(212,160,23,0.3);
  }
  .title-arabic {
    font-size: 42px;
    background: linear-gradient(135deg, #e91e8c, #10b981);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    line-height: 1.3;
    margin-bottom: 4px;
  }
  .refrain-box {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0;
    border: 1px solid rgba(212,160,23,0.4);
    border-radius: 6px;
    overflow: hidden;
    margin-bottom: 20px;
  }
  .refrain-cell {
    padding: 10px 14px;
    text-align: center;
    font-size: 17px;
    color: #e91e8c;
    line-height: 1.9;
    border: 0.5px solid rgba(212,160,23,0.3);
  }
  .verses-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0;
  }
  .verse {
    padding: 9px 14px;
    font-size: 16px;
    line-height: 2;
    text-align: center;
    border-bottom: 1px solid rgba(255,255,255,0.06);
  }
  .verse.pink { color: #e91e8c; }
  .verse.green { color: #10b981; }
  .verse.white { color: #e2e8f0; }
  .footer {
    text-align: center;
    margin-top: 20px;
    padding-top: 12px;
    border-top: 1px solid rgba(212,160,23,0.3);
  }
  .footer-name {
    font-size: 44px;
    font-weight: 700;
    background: linear-gradient(135deg, #10b981, #e91e8c);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    line-height: 1.2;
    margin-bottom: 4px;
  }
  .footer-salawat {
    font-size: 17px;
    color: #d4a017;
    line-height: 1.8;
  }
  .footer-credit {
    font-family: sans-serif;
    font-size: 11px;
    color: #10b981;
    letter-spacing: 2px;
    text-transform: uppercase;
    margin-top: 8px;
  }
</style>
</head>
<body>

<!-- PAGE 1 -->
<div class="page-border">
<div class="page-inner">
  <div class="page-num"><span>١</span></div>
  <div class="title-block">
    <div class="title-arabic">أشرق البيت</div>
  </div>

  <div class="refrain-box">
    <div class="refrain-cell">يَا رَسُولُ سَلَامٌ عَلَيْكُمْ<br/>صَلَوَاتُ اللهِ عَلَيْكُمْ</div>
    <div class="refrain-cell">يَا نَبِي سَلَامٌ عَلَيْكُمْ<br/>يَا حَبِيبُ سَلَامٌ عَلَيْكُمْ</div>
  </div>

  <div class="verses-grid">
    <div class="verse white">أَشْرَقَ الْبَدْرُ عَلَيْنَا</div>
    <div class="verse white">فَاخْتَفَتْ مِنْهُ الْبُدُورُ</div>
    <div class="verse white">مِثْلَ حُسْنِكَ مَا رَأَيْنَا</div>
    <div class="verse white">قَطُّ يَا وَجْهَ السُّرُورِ</div>
    <div class="verse white">أَنْتَ شَمْسٌ أَنْتَ بَدْرٌ</div>
    <div class="verse green">أَنْتَ نُورٌ فَوْقَ نُورِ</div>
    <div class="verse white">أَنْتَ إِكْسِيرٌ وَغَالِي</div>
    <div class="verse green">أَنْتَ مِصْبَاحُ الصُّدُورِ</div>
    <div class="verse white">يَا حَبِيبِي يَا مُحَمَّدُ</div>
    <div class="verse white">يَا عَرُوسَ الْخَافِقَيْنِ</div>
    <div class="verse white">يَا مُؤَيَّدُ يَا مُمَجَّدُ</div>
    <div class="verse white">يَا إِمَامَ الْقِبْلَتَيْنِ</div>
    <div class="verse white">مَنْ رَأَى وَجْهَكَ يَسْعَدُ</div>
    <div class="verse pink">يَا كَرِيمَ الْوَالِدَيْنِ</div>
    <div class="verse white">حَوْضُكَ الصَّافِي الْمُبَرَّدُ</div>
    <div class="verse pink">وَرِدْنَا يَوْمَ النُّشُورِ</div>
    <div class="verse white">مَا رَأَيْنَا الْعِيسَ حَنَّتْ</div>
    <div class="verse white">فِي السُّرَى إِلَّا إِلَيْكَ</div>
    <div class="verse white">وَالْغَمَامَةُ قَدْ أَظَلَّتْ</div>
    <div class="verse white">وَالْمَلَا صَلَّوْا عَلَيْكَ</div>
  </div>

  <div class="footer">
    <div class="footer-name">مُحَمَّدٌ</div>
    <div class="footer-salawat">صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ</div>
    <div class="footer-credit">SKSSF CYBERWING</div>
  </div>
</div>
</div>

<!-- PAGE 2 -->
<div class="page-border" style="margin-top:24px">
<div class="page-inner">
  <div class="page-num"><span>٢</span></div>

  <div class="verses-grid">
    <div class="verse white">وَأَتَاكَ الْعُودُ يَبْكِي</div>
    <div class="verse pink">وَتَذَلَّلَ بَيْنَ يَدَيْكَ</div>
    <div class="verse white">وَاسْتَجَارَكَ يَا حَبِيبِي</div>
    <div class="verse pink">عِنْدَكَ الظَّبْيُ التَّفُورُ</div>
    <div class="verse white">حِينَ مَا شَدُّوا الْمَحَامِلَ</div>
    <div class="verse white">وَتَنَادَوْا لِلرَّحِيلِ</div>
    <div class="verse white">جِئْتُهُمْ وَالدَّمْعُ سَائِلُ</div>
    <div class="verse white">قُلْتُ قِفْ لِي يَا دَلِيلُ</div>
    <div class="verse white">وَتَحَمَّلْ لِي رَسَائِلَ</div>
    <div class="verse pink">أَيُّهَا الشَّوْقُ الْجَزِيلُ</div>
    <div class="verse white">نَحْوَ هَاتِلْكَ الْمَنَازِلَ</div>
    <div class="verse pink">فِي الْعَشَايَا وَالْبُكُورِ</div>
    <div class="verse white">كُلُّ مَنْ فِي الْكَوْنِ هَامُوا</div>
    <div class="verse white">فِيكَ يَا بَاهِي الْجَبِينُ</div>
    <div class="verse white">وَلَهُمْ فِيكَ غَرَامُ</div>
    <div class="verse white">وَاشْتِيَاقٌ وَحَنِينُ</div>
    <div class="verse white">فِي مَعَانِيكَ الْأَنَامُ</div>
    <div class="verse white">قَدْ تَبَدَّتْ حَائِرِينَ</div>
    <div class="verse white">أَنْتَ لِلْمَوْلَى شَكُورُ</div>
    <div class="verse white">أَنْتَ لِلرُّسُلِ خِتَامُ</div>
    <div class="verse pink">فَضْلَكَ الْجَمَّ الْغَفِيرُ</div>
    <div class="verse white">عَبْدُكَ الْمِسْكِينُ يَرْجُو</div>
    <div class="verse white">يَا بَشِيرُ يَا نَذِيرُ</div>
    <div class="verse white">فِيكَ قَدْ أَحْسَنْتُ ظَنِّي</div>
    <div class="verse pink">يَا مُجِيرُ مِنَ السَّعِيرِ</div>
    <div class="verse white">فَأَغِثْنِي وَأَجِرْنِي</div>
    <div class="verse pink">فِي مُلِمَّاتِ الْأُمُورِ</div>
    <div class="verse white">يَا غِيَاثِي يَا مَلَاذِي</div>
    <div class="verse white">وَانْجَلَى عَنْهُ الْهُمُومُ</div>
    <div class="verse white">فَازَ عَبْدٌ قَدْ تَمَلَّى</div>
    <div class="verse white">فَلَكَ الْوَصْفُ الْحَسِينُ</div>
    <div class="verse white">فِيكَ يَا بَدْرُ تَجَلَّى</div>
  </div>

  <div class="footer">
    <div class="footer-name">مُحَمَّدٌ</div>
    <div class="footer-salawat">صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ</div>
    <div class="footer-credit">SKSSF CYBERWING</div>
  </div>
</div>
</div>

<!-- PAGE 3 -->
<div class="page-border" style="margin-top:24px">
<div class="page-inner">
  <div class="page-num"><span>٣</span></div>

  <div class="verses-grid">
    <div class="verse white">لَيْسَ أَزْكَى مِنْكَ أَصْلاً</div>
    <div class="verse pink">قَطُّ يَاجَدَّ الْحُسَيْنِ</div>
    <div class="verse white">فَعَلَيْكَ اللهُ صَلَّى</div>
    <div class="verse pink">دَائِمًا طُولَ الدُّهُورِ</div>
    <div class="verse white">يَا وَلِيَّ الْحَسَنَاتِ</div>
    <div class="verse white">يَا رَفِيعَ الدَّرَجَاتِ</div>
    <div class="verse white">كَفِّرَنْ عَنِّي ذُنُوبِي</div>
    <div class="verse white">وَاغْفِرَنْ لِي سَيِّئَاتِي</div>
    <div class="verse white">أَنْتَ غَفَّارُ الْخَطَايَا</div>
    <div class="verse pink">وَالذُّنُوبَ الْمُوبِقَاتِ</div>
    <div class="verse white">أَنْتَ سَتَّارُ الْمَسَاوِي</div>
    <div class="verse pink">وَمُقِيلُ الْعَثَرَاتِ</div>
    <div class="verse white">عَالِمُ السِّرِّ وَأَخْفَى</div>
    <div class="verse white">مُسْتَجِيبُ الدَّعَوَاتِ</div>
    <div class="verse white">رَبَّنَا ارْحَمْنَا جَمِيعًا</div>
    <div class="verse white">بِجَمِيعِ الصَّالِحَاتِ</div>
  </div>

  <div class="footer">
    <div class="footer-name">مُحَمَّدٌ</div>
    <div class="footer-salawat">صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ</div>
    <div class="footer-credit">SKSSF CYBERWING</div>
  </div>
</div>
</div>

</body>
</html>`;
