import { LanguageMode, MuskFragrance, CollectionItem } from '../types';

export function t(lang: LanguageMode, en: string, ar: string, bilingual?: string): string {
  if (lang === 'ar') return ar;
  if (lang === 'en') return en;
  return bilingual ?? `${en} • ${ar}`;
}

export function tAlt(lang: LanguageMode, en: string, ar: string): string {
  return lang === 'ar' ? ar : en;
}

export function getMuskDisplay(musk: MuskFragrance, lang: LanguageMode) {
  if (lang === 'ar') {
    return {
      primaryTitle: musk.arabicName,
      secondaryTitle: musk.nameEn,
      subTitle: musk.subTitleAr,
      description: musk.descriptionAr,
      secondaryDescription: '',
      poeticVerse: musk.poeticVerseAr,
      badge: musk.badgeAr,
      family: musk.familyAr,
      character: musk.characterAr,
      concentration: musk.concentrationAr,
      volume: musk.volumeAr,
      topNotes: musk.topNotesAr,
      heartNotes: musk.heartNotesAr,
      baseNotes: musk.baseNotesAr,
      layeringEffect: musk.layeringEffectAr,
      altText: `${musk.arabicName} — LA DOLCE MAISON`,
    };
  }

  if (lang === 'en') {
    return {
      primaryTitle: musk.nameEn,
      secondaryTitle: '',
      subTitle: musk.subTitleEn,
      description: musk.descriptionEn,
      secondaryDescription: '',
      poeticVerse: musk.poeticVerseEn,
      badge: musk.badgeEn,
      family: musk.familyEn,
      character: musk.characterEn,
      concentration: musk.concentrationEn,
      volume: musk.volume,
      topNotes: musk.topNotesEn,
      heartNotes: musk.heartNotesEn,
      baseNotes: musk.baseNotesEn,
      layeringEffect: musk.layeringEffectEn,
      altText: `${musk.nameEn} — LA DOLCE MAISON`,
    };
  }

  // 'bilingual' — Signature Prestige Dual Mode:
  return {
    primaryTitle: musk.nameEn,
    secondaryTitle: musk.arabicName,
    subTitle: musk.subTitleEn,
    subTitleAr: musk.subTitleAr,
    description: musk.descriptionEn,
    secondaryDescription: musk.descriptionAr,
    poeticVerse: musk.poeticVerseEn,
    poeticVerseAr: musk.poeticVerseAr,
    badge: `${musk.badgeEn} • ${musk.badgeAr}`,
    family: musk.familyEn,
    familyAr: musk.familyAr,
    character: musk.characterEn,
    concentration: musk.concentrationEn,
    volume: musk.volume,
    topNotes: `${musk.topNotesEn} — ${musk.topNotesAr}`,
    heartNotes: `${musk.heartNotesEn} — ${musk.heartNotesAr}`,
    baseNotes: `${musk.baseNotesEn} — ${musk.baseNotesAr}`,
    layeringEffect: `${musk.layeringEffectEn} — ${musk.layeringEffectAr}`,
    altText: `${musk.nameEn} (${musk.arabicName}) — LA DOLCE MAISON`,
  };
}

export function getItemDisplay(item: CollectionItem, lang: LanguageMode) {
  if (lang === 'ar') {
    return {
      primaryTitle: item.arabicName,
      secondaryTitle: item.nameEn,
      categoryLabel: item.categoryNameAr,
      desc: item.descAr,
      secondaryDesc: '',
      notes: item.notesAr,
      tag: item.tagAr,
      volume: item.volumeAr,
      altText: `${item.arabicName} — LA DOLCE MAISON`,
    };
  }

  if (lang === 'en') {
    return {
      primaryTitle: item.nameEn,
      secondaryTitle: '',
      categoryLabel: item.categoryNameEn,
      desc: item.descEn,
      secondaryDesc: '',
      notes: item.notesEn,
      tag: item.tagEn,
      volume: item.volume,
      altText: `${item.nameEn} — LA DOLCE MAISON`,
    };
  }

  return {
    primaryTitle: item.nameEn,
    secondaryTitle: item.arabicName,
    categoryLabel: `${item.categoryNameEn} • ${item.categoryNameAr}`,
    desc: item.descEn,
    secondaryDesc: item.descAr,
    notes: `${item.notesEn} • ${item.notesAr}`,
    tag: `${item.tagEn} | ${item.tagAr}`,
    volume: item.volume,
    altText: `${item.nameEn} (${item.arabicName}) — LA DOLCE MAISON`,
  };
}

export interface QuizQuestionLocalized {
  id: number;
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
  options: {
    labelEn: string;
    labelAr: string;
    detailEn: string;
    detailAr: string;
    muskTarget: string;
  }[];
}

export const LOCALIZED_QUIZ_QUESTIONS: QuizQuestionLocalized[] = [
  {
    id: 1,
    titleEn: 'What olfactory trail do you wish to leave in your wake?',
    titleAr: 'ما هو الأثر العطري الذي ترغب في تركه عند حضورك؟',
    subtitleEn: 'Projection defines the intimate dialogue between your essence and the world.',
    subtitleAr: 'يحدد الفوحان العلاقة الحسية الفريدة بين عطرك والمحيطين بك.',
    options: [
      {
        labelEn: 'An intimate, sacred silk veil',
        labelAr: 'وشاح حريري ناعم ونقي',
        detailEn: 'A milky second-skin softness, pure and immaculate.',
        detailAr: 'نعومة كريمية صافية تلامس البشرة بنقاء مطلق.',
        muskTarget: 'tahara',
      },
      {
        labelEn: 'A voluptuous ruby-fruity caress',
        labelAr: 'لمسة فاكهية ياقوتية فاخرة',
        detailEn: 'Noble pomegranate nectar crowned with royal Taif roses.',
        detailAr: 'رحيق الرمان الفاخر المتوج بورد الطائف الملكي.',
        muskTarget: 'grenade',
      },
      {
        labelEn: 'A crisp ocean & cotton breeze',
        labelAr: 'نسيم بحري وقطن منعش',
        detailEn: 'Luminous powdery cotton and Mediterranean sea spray.',
        detailAr: 'صفاء زهر القطن البودري مع نسيم البحر المنعش.',
        muskTarget: 'power',
      },
      {
        labelEn: 'Warm golden honey & saffron alchemy',
        labelAr: 'سحر الذهب الدافئ والعسل والزعفران',
        detailEn: 'Blazing red saffron wrapped in solar amber resins.',
        detailAr: 'تألق الزعفران الأحمر مع العنبر والعسل الملكي.',
        muskTarget: 'ambre',
      },
    ],
  },
  {
    id: 2,
    titleEn: 'At which hour do your senses feel most awakened?',
    titleAr: 'في أي وقت من اليوم تكون حواسك في قمة تألقها؟',
    subtitleEn: 'Solar light shapes how every fragrance refracts on skin.',
    subtitleAr: 'ينعكس إيقاع النهار والليل على تفتح طبقات العطر.',
    options: [
      {
        labelEn: 'Springtime Dawn',
        labelAr: 'فجر الربيع الندي',
        detailEn: 'Fresh morning dew over crisp orchard apples and fig leaves.',
        detailAr: 'ندى الصباح المنعش فوق أوراق التين والتفاح الأخضر.',
        muskTarget: 'pistache',
      },
      {
        labelEn: 'Sun-drenched Zenith',
        labelAr: 'إشراقة الظهيرة المشمسة',
        detailEn: 'Ripe Sicilian mandarins bathed in golden sunlight.',
        detailAr: 'حمضيات صقلية الناضجة تحت أشعة الشمس الذهبية.',
        muskTarget: 'mandarine',
      },
      {
        labelEn: 'Florentine Twilight',
        labelAr: 'غسق فلورنسا الرومانسي',
        detailEn: 'The velvet hour when peonies and Taif roses bloom.',
        detailAr: 'الساعة المخملية حيث تتفتح الفاوانيا وورود الطائف.',
        muskTarget: 'rose',
      },
      {
        labelEn: 'Midnight in Royal Palaces',
        labelAr: 'هدوء الليل في القصور الملكية',
        detailEn: 'Imperial silence, Cordovan leather, and dark agarwood.',
        detailAr: 'فخامة الجلد الفلورنسي وخشب العود الكمبودي المعتق.',
        muskTarget: 'kaki',
      },
    ],
  },
  {
    id: 3,
    titleEn: 'Which precious texture draws you in irresistibly?',
    titleAr: 'أي ملمس ثمين يجذبك بشكل لا يقاوم؟',
    subtitleEn: 'Tactile luxury translated into olfactory architecture.',
    subtitleAr: 'ترجمة الفخامة الملموسة إلى هرم عطري متكامل.',
    options: [
      {
        labelEn: 'Deep Amethyst Velvet',
        labelAr: 'المخمل الأرجواني العميق',
        detailEn: 'Sumptuous black Florentine iris and imperial orchid.',
        detailAr: 'فخامة السوسن الأسود وزهرة الأوركيد الإمبراطورية.',
        muskTarget: 'violette',
      },
      {
        labelEn: 'Burnished Sterling Silver',
        labelAr: 'الفضة المصقولة واللبان',
        detailEn: 'Cool black pepper, white Omani frankincense, and ebony.',
        detailAr: 'الفلفل الأسود مع اللبان العماني الأبيض وخشب الأبنوس.',
        muskTarget: 'argent',
      },
      {
        labelEn: 'Frosted Celadon Crystal',
        labelAr: 'الكريستال المثلج والنعناع',
        detailEn: 'Invigorating garden spearmint and Kyoto green tea.',
        detailAr: 'انتعاش النعناع البارد والشاي الأخضر النقي.',
        muskTarget: 'menthe',
      },
      {
        labelEn: 'Deep Ocean Sapphire',
        labelAr: 'ياقوت المحيط الأزرق',
        detailEn: 'Mineral ambergris, juniper berry, and blue Atlas cedar.',
        detailAr: 'العنبر البحري مع توت العرعر وأرز الأطلس الأزرق.',
        muskTarget: 'sapphire',
      },
    ],
  },
];

export const RIBBON_OPTIONS_I18N = [
  { id: 'burgundy', nameEn: 'Burgundy Velvet', nameAr: 'مخمل عنابي ملكي', hex: '#68182f' },
  { id: 'gold', nameEn: 'Florentine Gold', nameAr: 'ذهبي فلورنسي', hex: '#d4af37' },
  { id: 'emerald', nameEn: 'Imperial Emerald', nameAr: 'زمردي ملكي', hex: '#064e3b' },
  { id: 'ebony', nameEn: 'Ebony Silk', nameAr: 'حرير أسود أبنوسي', hex: '#18181b' },
];
