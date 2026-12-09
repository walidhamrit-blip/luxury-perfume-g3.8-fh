export interface MuskFragrance {
  id: string;
  name: string;
  arabicName: string;
  subTitle: string;
  colorHex: string;
  glowHex: string;
  gradient: string;
  glassColor?: string;
  image?: string;
  isCustomImage?: boolean;
  price: number;
  volume: string;
  concentration: string;
  family: string;
  character: string;
  topNotes: string;
  heartNotes: string;
  baseNotes: string;
  description: string;
  poeticVerse: string;
  badge: string;
  pairingWith: string; // ID of ideal companion musk for layering
  layeringEffect: string;
}

export interface CollectionItem {
  id: string;
  category: 'haute-parfumerie' | 'maison' | 'soins';
  categoryName: string;
  name: string;
  price: number;
  volume: string;
  notes: string;
  desc: string;
  tag: string;
  image?: string;
}

export interface CartItem {
  cartId: number;
  id: string;
  name: string;
  price: number;
  volume: string;
  image?: string;
  engraving?: string;
  ribbonColor?: string;
  colorHex?: string;
  arabicName?: string;
  isCollectorSet?: boolean;
}
