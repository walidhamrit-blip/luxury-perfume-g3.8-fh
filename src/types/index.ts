export type LanguageMode = 'bilingual' | 'en' | 'ar';

export type BeautyCategorySlug =
  | 'haute-parfumerie'
  | 'oud-attars'
  | 'maquillage'
  | 'skincare'
  | 'cheveux'
  | 'bain-corps'
  | 'maison'
  | 'coffrets';

export interface MuskFragrance {
  id: string;
  name: string;
  nameEn: string;
  arabicName: string;
  subTitle: string;
  subTitleEn: string;
  subTitleAr: string;
  colorHex: string;
  glowHex: string;
  gradient: string;
  glassColor?: string;
  image?: string;
  isCustomImage?: boolean;
  price: number;
  stock?: number;
  featured?: boolean;
  volume: string;
  volumeAr: string;
  concentration: string;
  concentrationEn: string;
  concentrationAr: string;
  family: string;
  familyEn: string;
  familyAr: string;
  character: string;
  characterEn: string;
  characterAr: string;
  topNotes: string;
  topNotesEn: string;
  topNotesAr: string;
  heartNotes: string;
  heartNotesEn: string;
  heartNotesAr: string;
  baseNotes: string;
  baseNotesEn: string;
  baseNotesAr: string;
  description: string;
  descriptionEn: string;
  descriptionAr: string;
  poeticVerse: string;
  poeticVerseEn: string;
  poeticVerseAr: string;
  badge: string;
  badgeEn: string;
  badgeAr: string;
  pairingWith: string; // ID of ideal companion musk for layering
  layeringEffect: string;
  layeringEffectEn: string;
  layeringEffectAr: string;
}

export interface CollectionItem {
  id: string;
  category: BeautyCategorySlug;
  categoryName: string;
  categoryNameEn: string;
  categoryNameAr: string;
  name: string;
  nameEn: string;
  arabicName: string;
  price: number;
  stock?: number;
  featured?: boolean;
  volume: string;
  volumeAr: string;
  notes: string;
  notesEn: string;
  notesAr: string;
  desc: string;
  descEn: string;
  descAr: string;
  tag: string;
  tagEn: string;
  tagAr: string;
  image?: string;
}

export interface CollectorCarouselSet {
  id: string;
  name: string;
  nameEn: string;
  arabicName: string;
  subTitle: string;
  subTitleEn: string;
  subTitleAr: string;
  price: number;
  stock: number;
  volume: string;
  volumeAr: string;
  description: string;
  descriptionEn: string;
  descriptionAr: string;
  image: string;
}

export type PurchasableItem = MuskFragrance | CollectionItem | CollectorCarouselSet;

export function isMuskFragrance(item: PurchasableItem): item is MuskFragrance {
  return 'topNotes' in item && 'colorHex' in item;
}

export function isCollectorSet(item: PurchasableItem): item is CollectorCarouselSet {
  return 'subTitleEn' in item && !('topNotes' in item);
}

export interface CartItem {
  cartId: number;
  id: string;
  name: string;
  nameEn?: string;
  price: number; // base price in EUR
  quantity: number;
  maxStock?: number;
  volume: string;
  image?: string;
  engraving?: string;
  ribbonColor?: string;
  colorHex?: string;
  arabicName?: string;
  isCollectorSet?: boolean;
}

export interface StoreOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerCity?: string;
  items: {
    id: string;
    name: string;
    arabicName?: string;
    price: number;
    engraving?: string;
  }[];
  total: number;
  channel: 'online' | 'whatsapp';
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered';
  createdAt: string;
}

export type CurrencyCode = 'EUR' | 'USD' | 'LYD' | 'AED' | 'SAR';

export interface StoreSettings {
  brandLatinName: string; // Always preserved as LA DOLCE MAISON
  whatsappNumber: string;
  currency: CurrencyCode;
  currencySymbol: string;
  rates: Record<CurrencyCode, number>;
  whatsappGreetingEn: string;
  whatsappGreetingAr: string;
  dbConnectionMode: 'local_sandbox' | 'supabase_ready' | 'postgresql_api';
  dbEndpointUrl: string;
  enablePortalIntro: boolean;
}
