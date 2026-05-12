export const MANQOOS_HTML = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>Manqoos Moulid</title>
<style>
    background: #0a1628;
    color: #e2e8f0;
    font-family: 'Amiri', 'Georgia', serif;
    padding: 0 0 40px;
    min-height: 100vh;
  }
  .page-border {
    border: 5px solid #b8860b;
    margin: 12px;
    border-radius: 10px;
    overflow: hidden;
  }
  .page-inner {
    border: 2px solid rgba(16,185,129,0.4);
    margin: 6px;
    border-radius: 6px;
    padding: 20px 16px 28px;
    background: linear-gradient(180deg, #0d1f3c 0%, #0a1628 100%);
  }
  .page-num {
    text-align: center;
    margin-bottom: 14px;
  }
  .page-num span {
    display: inline-block;
    border: 2px solid #10b981;
    border-radius: 50%;
    width: 36px; height: 36px;
    line-height: 32px;
    text-align: center;
    font-size: 16px;
    color: #10b981;
  }
  .title-block {
    text-align: center;
    margin-bottom: 18px;
    padding-bottom: 14px;
    border-bottom: 2px solid rgba(16,185,129,0.25);
  }
  .title-main {
    font-size: 36px;
    color: #10b981;
    font-weight: bold;
    line-height: 1.3;
  }
  .title-sub {
    font-size: 13px;
    color: #d4a017;
    letter-spacing: 2px;
    text-transform: uppercase;
    font-family: sans-serif;
    margin-top: 4px;
  }
  .section-label {
    font-family: sans-serif;
    font-size: 11px;
    color: #10b981;
    letter-spacing: 2px;
    text-transform: uppercase;
    text-align: center;
    margin: 16px 0 10px;
    padding: 6px 0;
    border-top: 1px solid rgba(16,185,129,0.2);
    border-bottom: 1px solid rgba(16,185,129,0.2);
  }
  .prose {
    font-size: 17px;
    line-height: 2;
    color: #e2e8f0;
    text-align: justify;
    padding: 0 4px;
  }
  .prose .highlight { color: #d4a017; }
  .prose .green { color: #10b981; }
  .prose .pink { color: #e91e8c; }
  .ayah-box {
    background: rgba(16,185,129,0.07);
    border: 1px solid rgba(16,185,129,0.25);
    border-radius: 8px;
    padding: 14px 16px;
    margin: 14px 0;
    text-align: center;
  }
  .ayah-text {
    font-size: 19px;
    color: #d4a017;
    line-height: 2;
  }
  .ayah-ref {
    font-family: sans-serif;
    font-size: 11px;
    color: #10b981;
    margin-top: 6px;
    letter-spacing: 1px;
  }
  .hadith-box {
    background: rgba(212,160,23,0.06);
    border: 1px solid rgba(212,160,23,0.25);
    border-radius: 8px;
    padding: 14px 16px;
    margin: 14px 0;
  }
  .hadith-text {
    font-size: 17px;
    color: #fde68a;
    line-height: 2;
    text-align: justify;
  }
  .hadith-ref {
    font-family: sans-serif;
    font-size: 11px;
    color: #d4a017;
    margin-top: 6px;
    text-align: left;
    direction: ltr;
  }
  .poetry-section {
    margin-top: 8px;
  }
  .poetry-row {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 0;
    border-bottom: 1px solid rgba(255,255,255,0.05);
  }
  .poetry-half {
    flex: 1;
    font-size: 17px;
    line-height: 1.9;
    text-align: center;
    color: #e2e8f0;
  }
  .poetry-half.refrain {
    color: #10b981;
    font-weight: bold;
  }
  .poetry-half.gold { color: #d4a017; }
  .poetry-half.pink { color: #e91e8c; }
  .salawat-box {
    text-align: center;
    margin: 20px 0 8px;
    padding: 16px;
    background: rgba(233,30,140,0.06);
    border-radius: 10px;
    border: 1px solid rgba(233,30,140,0.2);
  }
  .salawat-text {
    font-size: 20px;
    color: #e91e8c;
    line-height: 1.8;
  }
  .footer {
    text-align: center;
    margin-top: 20px;
    padding-top: 12px;
    border-top: 1px solid rgba(16,185,129,0.2);
  }
  .footer-name {
    font-size: 48px;
    font-weight: 700;
    background: linear-gradient(135deg, #10b981, #e91e8c);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    line-height: 1.2;
    margin-bottom: 4px;
  }
  .footer-salawat {
    font-size: 18px;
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
    <div class="title-main">مَنْقُوص مَوْلِد</div>
    <div class="title-sub">Manqoos Moulid</div>
  </div>

  <div class="section-label">Prose — النثر</div>

  <p class="prose">
    سُبْحَانَ الَّذِي أَطْلَعَ فِي شَهْرِ رَبِيعِ الْأَوَّلِ قَمَرَ نَبِيَّ الْهُدَى
    وَأَوْجَدَ نُورَهُ قَبْلَ خَلْقِ الْعَالَمِ وَسَمَّاهُ <span class="highlight">مُحَمَّدًا</span>
    وَأَخْرَجَهُ فِي آخِرِ الزَّمَانِ كَمَا قَدَّرَ وَأَبْدَى
    وَالْبَسَهُ خِلْعَةَ الْجَمَالِ الَّتِي لَمْ يُلْبِسْهَا أَحَدًا.
  </p>

  <p class="prose" style="margin-top:12px">
    فَوُلِدَ بِوَجْهِ أَخْجَلَ قَمَرًا وَفَرْقَدًا.
    أَلَا هُوَ الَّذِي تَوَسَّلَ بِهِ <span class="green">آدَمُ عَلَيْهِ السَّلَامُ</span> وَافْتَخَرَ بِكَوْنِهِ وَالِدًا،
    وَاسْتَغَاثَ بِهِ <span class="green">نُوحٌ عَلَيْهِ السَّلَامُ</span> فَنَجَى مِنَ الرَّدَى،
    وَكَانَ فِي صُلْبِ <span class="green">إِبْرَاهِيمَ عَلَيْهِ السَّلَامُ</span> حِينَ أُلْقِيَ فِي النَّارِ
    فَعَادَ وَصَارَ لَهْبُهَا مُحْمَدًا.
  </p>

  <p class="prose" style="margin-top:12px">
    وَرَأَتْ أُمُّهُ <span class="highlight">آمِنَةُ</span> حِينَ حَمَلَتْ بِهِ مَلَائِكَةَ السَّمَاءِ مَدَدًا،
    وَدَخَلَ عَلَيْهَا الْأَنْبِيَاءُ وَهُمْ يَقُولُونَ لَهَا:
    إِذَا وَضَعْتِ شَمْسَ الْفَلَاحِ وَالْهُدَى فَسَمِّيهِ <span class="highlight">مُحَمَّدًا</span>.
  </p>

  <div class="ayah-box">
    <div class="ayah-text">
      لَقَدْ جَاءَكُمْ رَسُولٌ مِّنْ أَنفُسِكُمْ عَزِيزٌ عَلَيْهِ مَا عَنِتُّمْ
      حَرِيصٌ عَلَيْكُم بِالْمُؤْمِنِينَ رَءُوفٌ رَّحِيمٌ
    </div>
    <div class="ayah-ref">Quran 9:128</div>
  </div>

  <div class="hadith-box">
    <div class="hadith-text">
      وَرُوِيَ عَنِ النَّبِيِّ ﷺ أَنَّهُ قَالَ:
      كُنْتُ نُورًا بَيْنَ يَدَيِ اللَّهِ عَزَّ وَجَلَّ قَبْلَ أَنْ يَخْلُقَ آدَمَ
      بِأَلْفَيْ عَامٍ يُسَبِّحُ اللَّهَ ذَلِكَ النُّورُ
      وَتُسَبِّحُ الْمَلَائِكَةُ بِتَسْبِيحِهِ.
    </div>
    <div class="hadith-ref">Hadith narration</div>
  </div>

</div>
</div>

<!-- PAGE 2 -->
<div class="page-border" style="margin-top:20px">
<div class="page-inner">
  <div class="page-num"><span>٢</span></div>

  <div class="section-label">Prose continued — النثر تابع</div>

  <p class="prose">
    فَلَمَّا خَلَقَ اللَّهُ تَعَالَى <span class="green">آدَمَ عَلَيْهِ السَّلَامُ</span>
    أَلْقَى ذَلِكَ النُّورَ فِي طِينَتِهِ،
    فَأَهْبَطَنِيَ اللَّهُ فِي صُلْبِ آدَمَ إِلَى الْأَرْضِ،
    وَجَعَلَنِي فِي السَّفِينَةِ فِي صُلْبِ <span class="green">نُوحٍ عَلَيْهِ السَّلَامُ</span>،
    وَجَعَلَنِي فِي صُلْبِ الْخَلِيلِ <span class="green">إِبْرَاهِيمَ عَلَيْهِ السَّلَامُ</span>
    حِينَ قُذِفَ بِهِ فِي النَّارِ.
  </p>

  <p class="prose" style="margin-top:12px">
    وَلَمْ يَزَلْ يَنْقُلُنِي رَبِّي مِنَ الْأَصْلَابِ الْكَرِيمَةِ الْفَاخِرَةِ
    إِلَى الْأَرْحَامِ الزَّكِيَّةِ الطَّاهِرَةِ
    حَتَّى أَخْرَجَنِيَ اللَّهُ مِنْ بَيْنِ أَبَوَيَّ
    وَلَمْ يَلْتَقِيَا عَلَى سِفَاحٍ قَطُّ.
  </p>

  <div class="section-label">Poetry — مَنْظُومَة</div>

  <div class="salawat-box">
    <div class="salawat-text">
      الصَّلَاةُ عَلَى النَّبِيِّ وَالسَّلَامُ عَلَى الرَّسُولِ<br/>
      الشَّفِيعِ الْأَبْطَحِيِّ وَالْحَبِيبِ الْعَرَبِيِّ
    </div>
  </div>

  <div class="poetry-section">

    <div class="poetry-row">
      <div class="poetry-half">أَنْتَ تَطْلُعُ بَيْنَنَا فِي الْكَوَاكِبِ كَالْبُدُورِ</div>
      <div class="poetry-half refrain">مِثْلَ حُسْنِكَ قَطُّ يَا سَيِّدِي خَيْرَ النَّبِي</div>
    </div>

    <div class="poetry-row">
      <div class="poetry-half">أَنْتَ أُمٌّ أَمْ أَبٌ مَا رَأَيْنَا فِيهِمَا</div>
      <div class="poetry-half refrain">بَلْ وَأَشْرَفُ مِنْهُ يَا سَيِّدِي خَيْرَ النَّبِي</div>
    </div>

    <div class="poetry-row">
      <div class="poetry-half">أَنْتَ مُنْجِينَا غَدًا مِنْ شَفَاعَتِكَ الصَّفَا</div>
      <div class="poetry-half refrain">مَنْ لَنَا مِثْلُكَ يَا سَيِّدِي خَيْرَ النَّبِي</div>
    </div>

    <div class="poetry-row">
      <div class="poetry-half">إِرْتَكَبْتُ عَلَى الْخَطَا غَيْرَ حَصْرٍ وَعَدَدْ</div>
      <div class="poetry-half refrain">لَكَ أَشْكُو فِيهِ يَا سَيِّدِي خَيْرَ النَّبِي</div>
    </div>

    <div class="poetry-row">
      <div class="poetry-half">إِنَّنَا نَرْجُو إِلَى كَأْسِ حَوْضِكَ لِلْعَطَشِ</div>
      <div class="poetry-half refrain">يَوْمَ نَشْرِ كِتَابِي يَا سَيِّدِي خَيْرَ النَّبِي</div>
    </div>

    <div class="poetry-row">
      <div class="poetry-half">الشَّفَاعَةَ هَبْ لَنَا فِي الْقِيَامَةِ مُشْفِقًا</div>
      <div class="poetry-half refrain">وَاهُ لَنَا إِنْ ضَاعَ يَا سَيِّدِي خَيْرَ النَّبِي</div>
    </div>

    <div class="poetry-row">
      <div class="poetry-half gold">الصَّلَاةَ عَلَى النَّبِيِّ كُلَّ وَقْتٍ دَائِمًا</div>
      <div class="poetry-half refrain">لَاحَ نَجْمٌ فِي السَّمَا سَيِّدِي خَيْرَ النَّبِي</div>
    </div>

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
