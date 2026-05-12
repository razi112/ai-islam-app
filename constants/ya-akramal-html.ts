export const YA_AKRAMAL_HTML = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>يَا أَكْرَمَ بَيْت</title>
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
    border: 6px solid #38bdf8;
    border-image: repeating-linear-gradient(45deg, #38bdf8, #7dd3fc, #38bdf8 10px) 6;
    margin: 12px;
    border-radius: 8px;
    overflow: hidden;
  }
  .page-inner {
    border: 2px solid rgba(56,189,248,0.4);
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
    border: 2px solid #38bdf8;
    border-radius: 50%;
    width: 36px; height: 36px;
    line-height: 32px;
    text-align: center;
    font-size: 16px;
    color: #38bdf8;
  }
  .title-block {
    text-align: center;
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 2px solid rgba(56,189,248,0.3);
  }
  .title-arabic {
    font-size: 42px;
    background: linear-gradient(135deg, #e91e8c, #38bdf8);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    line-height: 1.3;
    margin-bottom: 4px;
  }
  .refrain-box {
    background: rgba(56,189,248,0.07);
    border: 1px solid rgba(56,189,248,0.3);
    border-radius: 8px;
    padding: 14px 16px;
    margin-bottom: 18px;
    text-align: center;
  }
  .refrain-text {
    font-size: 19px;
    color: #e91e8c;
    line-height: 2;
  }
  .refrain-sub {
    font-size: 17px;
    color: #7dd3fc;
    line-height: 2;
    margin-top: 4px;
  }
  .verse-block {
    padding: 10px 4px;
    border-bottom: 1px solid rgba(255,255,255,0.06);
  }
  .verse-main {
    font-size: 17px;
    color: #e2e8f0;
    line-height: 2;
    text-align: center;
  }
  .verse-refrain {
    font-size: 16px;
    color: #e91e8c;
    line-height: 1.9;
    text-align: center;
    margin-top: 2px;
  }
  .verse-refrain.blue { color: #38bdf8; }
  .closing-box {
    text-align: center;
    margin-top: 20px;
    padding: 16px;
    background: rgba(56,189,248,0.06);
    border-radius: 10px;
    border: 1px solid rgba(56,189,248,0.2);
  }
  .closing-text {
    font-size: 17px;
    color: #7dd3fc;
    line-height: 2;
  }
  .footer {
    text-align: center;
    margin-top: 20px;
    padding-top: 12px;
    border-top: 1px solid rgba(56,189,248,0.3);
  }
  .footer-name {
    font-size: 44px;
    font-weight: 700;
    background: linear-gradient(135deg, #e91e8c, #38bdf8);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    line-height: 1.2;
    margin-bottom: 4px;
  }
  .footer-salawat {
    font-size: 17px;
    color: #38bdf8;
    line-height: 1.8;
  }
  .footer-credit {
    font-family: sans-serif;
    font-size: 11px;
    color: #38bdf8;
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
    text-align: center;
  }
</style>
</head>
<body>

<!-- PAGE 1 -->
<div class="page-border">
<div class="page-inner">
  <div class="page-num"><span>١</span></div>
  <div class="title-block">
    <div class="title-arabic">يَا أَكْرَمَ بَيْت</div>
  </div>

  <div class="refrain-box">
    <div class="refrain-text">مَوْلَايَ صَلِّ وَسَلِّمْ دَائِمًا أَبَدًا ۞</div>
    <div class="refrain-sub">عَلَى حَبِيبِكَ خَيْرِ الْخَلْقِ كُلِّهِمِ</div>
  </div>

  <div class="verse-block">
    <div class="verse-main">يَا أَكْرَمَ الْخَلْقِ مَا لِي مَنْ أَلُوذُ بِهِ</div>
    <div class="verse-refrain">سِوَاكَ عِنْدَ حُلُولِ الْحَادِثِ الْعَمِيمِ</div>
  </div>

  <div class="verse-block">
    <div class="verse-main">وَلَنْ يَضِيقَ رَسُولُ اللَّهِ جَاهُكَ بِي</div>
    <div class="verse-refrain">إِذَا الْكَرِيمُ تَحَلَّى بِاسْمِ مُنْتَقِمِ</div>
  </div>

  <div class="verse-block">
    <div class="verse-main">فَإِنَّ مِنْ جُودِكَ الدُّنْيَا وَضَرَّتَهَا</div>
    <div class="verse-refrain">وَمِنْ عُلُومِكَ عِلْمَ اللَّوْحِ وَالْقَلَمِ</div>
  </div>

  <div class="verse-block">
    <div class="verse-main">يَا نَفْسُ لَا تَقْنَطِي مِنْ زَلَّةٍ عَظُمَتْ</div>
    <div class="verse-refrain">إِنَّ الْكَبَائِرَ فِي الْغُفْرَانِ كَاللَّمَمِ</div>
  </div>

  <div class="verse-block">
    <div class="verse-main">لَعَلَّ رَحْمَةَ رَبِّي حِينَ يَقْسِمُهَا</div>
    <div class="verse-refrain">تَأْتِي عَلَى حَسَبِ الْعِصْيَانِ فِي الْقِسَمِ</div>
  </div>

  <div class="verse-block">
    <div class="verse-main">يَا رَبِّ وَاجْعَلْ رَجَائِي غَيْرَ مُنْعَكِسٍ</div>
    <div class="verse-refrain">لَدَيْكَ وَاجْعَلْ حِسَابِي غَيْرَ مُنْخَرِمِ</div>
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

  <div class="verse-block">
    <div class="verse-main">وَالْطُفْ بِعَبْدِكَ فِي الدَّارَيْنِ إِنَّ لَهُ</div>
    <div class="verse-refrain">صَبْرًا مَتَى تَدْعُهُ الْأَهْوَالُ يَنْهَزِمِ</div>
  </div>

  <div class="verse-block">
    <div class="verse-main">وَأْذَنْ لِسُحْبِ صَلَاةٍ مِنْكَ دَائِمَةٍ</div>
    <div class="verse-refrain blue">عَلَى النَّبِيِّ بِمُنْهَلٍّ وَمُنْسَجِمِ</div>
  </div>

  <div class="verse-block">
    <div class="verse-main">مَا رَنَّحَتْ عَذَبَاتِ الْبَانِ رِيحُ صَبَا</div>
    <div class="verse-refrain">وَأَطْرَبَ الْعِيسَ حَادِي الْعِيسِ بِالتَّغَمِ</div>
  </div>

  <div class="verse-block">
    <div class="verse-main">وَالْآلِ وَالصَّحْبِ ثُمَّ التَّابِعِينَ لَهُمْ</div>
    <div class="verse-refrain">أَهْلِ التُّقَى وَالنَّقَى وَالْحِلْمِ وَالْكَرَمِ</div>
  </div>

  <div class="verse-block">
    <div class="verse-main">ثُمَّ الرِّضَا عَنْ أَبِي بَكْرٍ وَعَنْ عُمَرَ</div>
    <div class="verse-refrain">وَعَنْ عَلِيٍّ وَعَنْ عُثْمَانَ ذِي الْكَرَمِ</div>
  </div>

  <div class="verse-block">
    <div class="verse-main">سَعْدٍ سَعِيدٍ زُبَيْرٍ طَلْحَةٍ وَأَبِي</div>
    <div class="verse-refrain">عُبَيْدَةٍ وَابْنِ عَوْفٍ عَاشِرِ الْكَرَمِ</div>
  </div>

  <div class="verse-block">
    <div class="verse-main">يَا رَبِّ بِالْمُصْطَفَى بَلِّغْ مَقَاصِدَنَا</div>
    <div class="verse-refrain">وَاغْفِرْ لَنَا مَا مَضَى يَا وَاسِعَ الْكَرَمِ</div>
  </div>

  <div class="closing-box">
    <div class="closing-text">
      مَوْلَايَ صَلِّ وَسَلِّمْ دَائِمًا أَبَدًا<br/>
      عَلَى حَبِيبِكَ خَيْرِ الْخَلْقِ كُلِّهِمِ
    </div>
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
