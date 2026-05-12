export const SALAM_BAITH_HTML = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>سَلَام بَيْت</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: #0a1628;
    color: #e2e8f0;
    font-family: 'Noto Naskh Arabic', 'Noto Serif Arabic', 'Arabic Typesetting', 'Traditional Arabic', 'Scheherazade New', sans-serif;
    padding: 0 0 40px;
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
    background: linear-gradient(135deg, #d4a017, #10b981);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    line-height: 1.3;
    margin-bottom: 4px;
  }
  .dedication {
    font-size: 15px;
    color: #e91e8c;
    text-align: center;
    margin-bottom: 14px;
    line-height: 1.8;
  }
  .fatiha-box {
    background: rgba(212,160,23,0.07);
    border: 1px solid rgba(212,160,23,0.3);
    border-radius: 8px;
    padding: 14px 16px;
    margin-bottom: 18px;
    text-align: center;
  }
  .fatiha-label {
    font-family: sans-serif;
    font-size: 11px;
    color: #d4a017;
    letter-spacing: 2px;
    text-transform: uppercase;
    margin-bottom: 10px;
  }
  .fatiha-text {
    font-size: 17px;
    color: #fde68a;
    line-height: 2.2;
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
    color: #e2e8f0;
  }
  .verse.gold { color: #d4a017; }
  .verse.green { color: #10b981; }
  .verse.pink { color: #e91e8c; }
  .closing-box {
    text-align: center;
    margin-top: 20px;
    padding: 16px;
    background: rgba(16,185,129,0.06);
    border-radius: 10px;
    border: 1px solid rgba(16,185,129,0.2);
  }
  .closing-text {
    font-size: 18px;
    color: #10b981;
    line-height: 2;
  }
  .closing-dua {
    font-size: 17px;
    color: #d4a017;
    margin-top: 8px;
    line-height: 1.8;
  }
  .footer {
    text-align: center;
    margin-top: 20px;
    padding-top: 12px;
    border-top: 1px solid rgba(212,160,23,0.3);
  }
  .footer-name {
    font-size: 44px;
    font-weight: 700;
    background: linear-gradient(135deg, #d4a017, #10b981);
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
  .layout-credit {
    font-family: sans-serif;
    font-size: 12px;
    color: #888;
    margin-top: 6px;
    font-style: italic;
  }
</style>
</head>
<body>

<!-- PAGE 1 -->
<div class="page-border">
<div class="page-inner">
  <div class="page-num"><span>١</span></div>
  <div class="title-block">
    <div class="title-arabic">سَلَام بَيْت</div>
  </div>
  <div class="dedication">
    إِلَى حَضْرَةِ النَّبِيِّ الْمُصْطَفَى مُحَمَّدٍ ﷺ — اَلْفَاتِحَة
  </div>
  <div class="fatiha-box">
    <div class="fatiha-label">Al-Fatiha · الفاتحة</div>
    <div class="fatiha-text">
      بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ۝ الرَّحْمَٰنِ الرَّحِيمِ ۝
      مَالِكِ يَوْمِ الدِّينِ ۝ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۝
      اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ
      غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ ۝
    </div>
  </div>
  <div class="verses-grid">
    <div class="verse">اَلسَّلَامُ عَلَيْكَ زَيْنَ الْأَنْبِيَاء</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ أَتْقَى الْأَتْقِيَاء</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ أَصْفَى الْأَصْفِيَاء</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ أَزْكَى الْأَزْكِيَاء</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ مِنْ رَبِّ السَّمَاء</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ دَامَ بِلَا انْقِضَاء</div>
    <div class="verse gold">اَلسَّلَامُ عَلَيْكَ أَحْمَدُ يَا حَبِيبِي</div>
    <div class="verse gold">اَلسَّلَامُ عَلَيْكَ طَهَ يَا طَبِيبِي</div>
    <div class="verse gold">اَلسَّلَامُ عَلَيْكَ أَحْمَدُ يَا مُحَمَّد</div>
    <div class="verse gold">اَلسَّلَامُ عَلَيْكَ طَهَ يَا مُمَجَّد</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ يَا كَهْفًا وَمَقْصَد</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ يَا حُسْنًا تَفَرَّد</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ يَا مَاحِي الذُّنُوب</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ يَا جَالِي الْكُرُوب</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ يَا خَيْرَ الْأَنَام</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ يَا بَدْرَ التَّمَام</div>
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
    <div class="verse">اَلسَّلَامُ عَلَيْكَ يَا نُورَ الظَّلَام</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ يَا مُبْرِي السَّقَام</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ يَا ذَا الْمُعْجِزَات</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ يَا هَادِي الْهُدَاة</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ يَا ذُخْرَ الْعُصَاة</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ يَا أَحْسَنَ الصِّفَات</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ يَا رَبَّ السَّمَاح</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ يَا زَيْنَ الْمَلَاح</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ يَا دَاعِي الْفَلَاح</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ يَا نُورَ الصَّبَاح</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ يَا حَيَّ الْفَلَاح</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ يَا رُكْنَ الصَّلَاح</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ يَا خَيْرَ الْأَجَابِر</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ يَا ضَوْءَ الْبَصَابِر</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ يَا عَالِي الْمَفَاخِر</div>
    <div class="verse">اَلسَّلَامُ عَلَيْكَ يَا بَحْرَ الذَّخَابِر</div>
    <div class="verse green">اَلسَّلَامُ عَلَى الْمُقَدَّمِ لِلْإِمَامَة</div>
    <div class="verse green">اَلسَّلَامُ عَلَى الْمُظَلَّلِ بِالْغَمَامَة</div>
    <div class="verse green">اَلسَّلَامُ عَلَى الْخُلَاصَةِ مِنْ تِهَامَة</div>
    <div class="verse green">اَلسَّلَامُ عَلَى الْمُبَشَّرِ بِالسَّلَامَة</div>
    <div class="verse gold">اَلسَّلَامُ عَلَى مُحَمَّدٍ الرَّسُول</div>
    <div class="verse gold">اَلسَّلَامُ عَلَى النَّبِيِّ أَبِي الْبَتُول</div>
    <div class="verse">اَلسَّلَامُ عَلَى الْخَلِيفَةِ مِنْكَ فِينَا</div>
    <div class="verse">أَبِي بَكْرٍ مُبِيدِ الْجَاحِدِينَا</div>
    <div class="verse">كَذَاكَ عُمَرَ وَلِيُّ الصَّالِحِينَا</div>
    <div class="verse">وَذِي النُّورَيْنِ رَأْسِ النَّاسِكِينَا</div>
    <div class="verse">كَذَاكَ عَلِيٍّ السَّامِي يَقِينَا</div>
    <div class="verse">وَآلِكَ كُلِّهِمْ وَالتَّابِعِينَا</div>
    <div class="verse">اَلسَّلَامُ عَلَى صَحَابِكَ أَجْمَعِينَا</div>
    <div class="verse">وَتَابِعِيهِمْ وَتَابِعِي التَّابِعِينَا</div>
  </div>
  <div class="closing-box">
    <div class="closing-text">
      وَصَلَّى اللَّهُ عَلَى سَيِّدِنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ أَجْمَعِين
    </div>
    <div class="closing-dua">بِرَحْمَتِكَ يَا أَرْحَمَ الرَّاحِمِين</div>
  </div>
  <div class="footer">
    <div class="footer-name">مُحَمَّدٌ</div>
    <div class="footer-salawat">صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ</div>
    <div class="footer-credit">SKSSF CYBERWING</div>
  </div>
  <div class="layout-credit">Layout: Mushthaque Edavannappara</div>
</div>
</div>

</body>
</html>`;
