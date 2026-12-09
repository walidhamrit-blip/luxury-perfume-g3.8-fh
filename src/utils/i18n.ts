import { LanguageMode, MuskFragrance, CollectionItem } from '../types';

/**
 * Helper to return text depending on LanguageMode:
 * - 'en': English luxury copy
 * - 'ar': Pure Arabic luxury copy
 * - 'bilingual': Primary luxury English/Latin line (and callers can also render the Arabic companion line for comprehension)
 */
export function pickText(lang: LanguageMode, en: string, ar: string): string {
  if (lang === 'ar') return ar;
  return en; // In both 'en' and 'bilingual', primary editorial line uses Latin script
}

export function getMuskDisplay(musk: MuskFragrance, lang: LanguageMode) {
  if (lang === 'ar') {
    return {
      primaryTitle: musk.arabicName,
      secondaryTitle: musk.nameEn, // subtle Latin subtitle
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
    };
  }

  // 'bilingual' — Signature Prestige Dual Mode:
  // Preserves LA DOLCE MAISON & Latin Cinzel editorial hierarchy in first rank,
  // with clear, legible Arabic right underneath for immediate comprehension.
  return {
    primaryTitle: musk.nameEn,
    secondaryTitle: musk.arabicName,
    subTitle: `${musk.subTitleEn}`,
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
    };
  }

  // 'bilingual'
  return {
    primaryTitle: item.nameEn,
    secondaryTitle: item.arabicName,
    categoryLabel: `${item.categoryNameEn} • ${item.categoryNameAr}`,
    desc: item.descEn,
    secondaryDesc: item.descAr,
    notes: `${item.notesEn} • ${item.notesAr}`,
    tag: `${item.tagEn} | ${item.tagAr}`,
    volume: item.volume,
  };
}
