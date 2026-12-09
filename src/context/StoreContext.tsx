import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  LanguageMode,
  MuskFragrance,
  CollectionItem,
  StoreOrder,
  StoreSettings,
} from '../types';
import { MUSK_COLLECTION, EXTENDED_COLLECTIONS } from '../data/perfumes';

interface StoreContextValue {
  language: LanguageMode;
  setLanguage: (lang: LanguageMode) => void;
  isRTL: boolean;
  isBilingual: boolean;
  musks: MuskFragrance[];
  collections: CollectionItem[];
  orders: StoreOrder[];
  settings: StoreSettings;
  // CRUD & Admin operations
  addProduct: (item: CollectionItem) => void;
  updateProduct: (item: CollectionItem) => void;
  deleteProduct: (id: string) => void;
  updateMusk: (musk: MuskFragrance) => void;
  addOrder: (order: Omit<StoreOrder, 'id' | 'orderNumber' | 'createdAt'>) => StoreOrder;
  updateOrderStatus: (id: string, status: StoreOrder['status']) => void;
  updateSettings: (partial: Partial<StoreSettings>) => void;
  resetStoreDemoData: () => void;
  // WhatsApp generator
  buildWhatsAppUrl: (params: {
    productName: string;
    arabicName?: string;
    price: number;
    volume?: string;
    engraving?: string;
  }) => string;
  buildCartWhatsAppUrl: (items: { name: string; arabicName?: string; price: number; engraving?: string }[], total: number) => string;
}

const STORAGE_KEYS = {
  LANG: 'ldm_lang_mode_v1',
  MUSKS: 'ldm_musks_data_v1',
  COLLECTIONS: 'ldm_collections_data_v1',
  ORDERS: 'ldm_orders_data_v1',
  SETTINGS: 'ldm_settings_data_v1',
};

const DEFAULT_SETTINGS: StoreSettings = {
  brandLatinName: 'LA DOLCE MAISON',
  whatsappNumber: '218910000000', // Ready to customize in Admin Panel
  currencySymbol: '€',
  whatsappGreetingEn: 'Hello LA DOLCE MAISON, I would like to order:',
  whatsappGreetingAr: 'مرحباً LA DOLCE MAISON، أود الاستفسار وطلب المنتج التالي:',
  dbConnectionMode: 'local_sandbox',
  dbEndpointUrl: 'https://your-project.supabase.co',
  enablePortalIntro: true,
};

const SAMPLE_ORDERS: StoreOrder[] = [
  {
    id: 'ord-101',
    orderNumber: 'LDM-894210',
    customerName: 'Amira Al-Mansouri',
    customerPhone: '+218 91 234 5678',
    customerCity: 'Tripoli — Hay Al Andalus',
    items: [
      { id: 'grenade', name: 'Royal Pomegranate Musk', arabicName: 'مسك حب الرمان الملكي', price: 135, engraving: 'A.M • 2026' },
      { id: 'mkp-1', name: 'Ruby Velvet Matte Lipstick', arabicName: 'أحمر شفاه مخملي ياقوتي', price: 92 },
    ],
    total: 227,
    channel: 'whatsapp',
    status: 'confirmed',
    createdAt: '2026-12-09 08:40',
  },
  {
    id: 'ord-102',
    orderNumber: 'LDM-894211',
    customerName: 'Nadia Benali',
    customerPhone: '+218 92 876 5432',
    customerCity: 'Benghazi',
    items: [
      { id: 'collector-12', name: 'The Celestial IBRAQ Circle (12 Flacons)', arabicName: 'المجموعة الفلكية الكاملة إبراق', price: 490 },
    ],
    total: 490,
    channel: 'online',
    status: 'shipped',
    createdAt: '2026-12-08 19:15',
  },
  {
    id: 'ord-103',
    orderNumber: 'LDM-894212',
    customerName: 'Salma El-Fassi',
    customerPhone: '+218 91 555 9012',
    customerCity: 'Tripoli',
    items: [
      { id: 'skin-1', name: '24K Gold & Rose Cellular Serum & Cream', arabicName: 'سيروم وكريم الإكسير الخلوي بالذهب', price: 195 },
      { id: 'hair-1', name: 'Golden Rose Hair Mist & Silk Argan Set', arabicName: 'معطر الشعر بالورد الذهبي', price: 105 },
    ],
    total: 300,
    channel: 'whatsapp',
    status: 'pending',
    createdAt: '2026-12-09 09:30',
  },
];

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Default to 'bilingual' so client immediately sees the signature Dual Design (Latin luxury + Arabic clarity)
  const [language, setLanguageState] = useState<LanguageMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LANG);
    if (saved === 'en' || saved === 'ar' || saved === 'bilingual') return saved;
    return 'bilingual';
  });

  const [musks, setMusks] = useState<MuskFragrance[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MUSKS);
      return saved ? JSON.parse(saved) : MUSK_COLLECTION;
    } catch {
      return MUSK_COLLECTION;
    }
  });

  const [collections, setCollections] = useState<CollectionItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.COLLECTIONS);
      return saved ? JSON.parse(saved) : EXTENDED_COLLECTIONS;
    } catch {
      return EXTENDED_COLLECTIONS;
    }
  });

  const [orders, setOrders] = useState<StoreOrder[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
      return saved ? JSON.parse(saved) : SAMPLE_ORDERS;
    } catch {
      return SAMPLE_ORDERS;
    }
  });

  const [settings, setSettings] = useState<StoreSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const setLanguage = (lang: LanguageMode) => {
    setLanguageState(lang);
    localStorage.setItem(STORAGE_KEYS.LANG, lang);
  };

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MUSKS, JSON.stringify(musks));
  }, [musks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.COLLECTIONS, JSON.stringify(collections));
  }, [collections]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  // Update HTML dir attribute only when pure Arabic mode is active;
  // in 'bilingual' and 'en', keep LTR architectural luxury framing while rendering Arabic subtitles cleanly
  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language === 'ar' ? 'ar' : 'en';
  }, [language]);

  const addProduct = (item: CollectionItem) => {
    setCollections((prev) => [item, ...prev]);
  };

  const updateProduct = (updated: CollectionItem) => {
    setCollections((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const deleteProduct = (id: string) => {
    setCollections((prev) => prev.filter((p) => p.id !== id));
  };

  const updateMusk = (updated: MuskFragrance) => {
    setMusks((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
  };

  const addOrder = (orderInput: Omit<StoreOrder, 'id' | 'orderNumber' | 'createdAt'>): StoreOrder => {
    const newOrder: StoreOrder = {
      ...orderInput,
      id: `ord-${Date.now()}`,
      orderNumber: `LDM-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };
    setOrders((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  const updateOrderStatus = (id: string, status: StoreOrder['status']) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  };

  const updateSettings = (partial: Partial<StoreSettings>) => {
    setSettings((prev) => ({
      ...prev,
      ...partial,
      brandLatinName: 'LA DOLCE MAISON', // Always preserved in Latin letters per design specification
    }));
  };

  const resetStoreDemoData = () => {
    setMusks(MUSK_COLLECTION);
    setCollections(EXTENDED_COLLECTIONS);
    setOrders(SAMPLE_ORDERS);
    setSettings(DEFAULT_SETTINGS);
    localStorage.removeItem(STORAGE_KEYS.MUSKS);
    localStorage.removeItem(STORAGE_KEYS.COLLECTIONS);
    localStorage.removeItem(STORAGE_KEYS.ORDERS);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
  };

  const cleanPhone = settings.whatsappNumber.replace(/[^0-9]/g, '');

  const buildWhatsAppUrl = ({
    productName,
    arabicName,
    price,
    volume,
    engraving,
  }: {
    productName: string;
    arabicName?: string;
    price: number;
    volume?: string;
    engraving?: string;
  }) => {
    let msg = '';
    if (language === 'ar') {
      msg = `${settings.whatsappGreetingAr}\n✦ *LA DOLCE MAISON*\n• المنتج: ${arabicName || productName} (${productName})\n• الحجم: ${volume || ''}\n• السعر: ${price} ${settings.currencySymbol}`;
      if (engraving) msg += `\n• نقش خاص: ${engraving}`;
    } else if (language === 'en') {
      msg = `${settings.whatsappGreetingEn}\n✦ *LA DOLCE MAISON*\n• Creation: ${productName}\n• Volume: ${volume || ''}\n• Price: ${price} ${settings.currencySymbol}`;
      if (engraving) msg += `\n• Gold Engraving: ${engraving}`;
    } else {
      // Bilingual prestige message
      msg = `✦ *LA DOLCE MAISON* ✦\n${settings.whatsappGreetingEn}\n${settings.whatsappGreetingAr}\n\n• *${productName}*${arabicName ? ` | ${arabicName}` : ''}\n• ${volume || ''} — *${price} ${settings.currencySymbol}*`;
      if (engraving) msg += `\n• Engraving / نقش: ${engraving}`;
    }
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
  };

  const buildCartWhatsAppUrl = (
    items: { name: string; arabicName?: string; price: number; engraving?: string }[],
    total: number
  ) => {
    const lines = items
      .map(
        (i, idx) =>
          `${idx + 1}. ${i.name}${i.arabicName ? ` (${i.arabicName})` : ''} — ${i.price} ${settings.currencySymbol}${
            i.engraving ? ` [Engraving: ${i.engraving}]` : ''
          }`
      )
      .join('\n');

    const msg =
      language === 'ar'
        ? `مرحباً *LA DOLCE MAISON*، أود تأكيد طلبي الملكي عبر واتساب:\n\n${lines}\n\n*الإجمالي:* ${total} ${settings.currencySymbol}`
        : `✦ *LA DOLCE MAISON — Royal Order* ✦\n\n${lines}\n\n*Total:* ${total} ${settings.currencySymbol}\nيرجى تأكيد الطلب والتوصيل.`;

    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <StoreContext.Provider
      value={{
        language,
        setLanguage,
        isRTL: language === 'ar',
        isBilingual: language === 'bilingual',
        musks,
        collections,
        orders,
        settings,
        addProduct,
        updateProduct,
        deleteProduct,
        updateMusk,
        addOrder,
        updateOrderStatus,
        updateSettings,
        resetStoreDemoData,
        buildWhatsAppUrl,
        buildCartWhatsAppUrl,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
};
