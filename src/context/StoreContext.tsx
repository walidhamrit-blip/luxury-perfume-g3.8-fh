import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  LanguageMode,
  CurrencyCode,
  MuskFragrance,
  CollectionItem,
  StoreOrder,
  StoreSettings,
} from '../types';
import { MUSK_COLLECTION, EXTENDED_COLLECTIONS } from '../data/perfumes';

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  EUR: '€',
  USD: '$',
  LYD: 'LYD',
  AED: 'AED',
  SAR: 'SAR',
};

interface StoreContextValue {
  language: LanguageMode;
  setLanguage: (lang: LanguageMode) => void;
  isRTL: boolean;
  isBilingual: boolean;
  musks: MuskFragrance[];
  collections: CollectionItem[];
  orders: StoreOrder[];
  settings: StoreSettings;
  hasValidWhatsApp: boolean;
  // Currency helpers
  convertPrice: (basePriceEur: number) => number;
  formatPrice: (basePriceEur: number) => string;
  setCurrency: (code: CurrencyCode) => void;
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
    price: number; // base price in EUR
    volume?: string;
    engraving?: string;
  }) => string | null;
  buildCartWhatsAppUrl: (
    items: { name: string; arabicName?: string; price: number; quantity?: number; engraving?: string }[],
    totalBaseEur: number
  ) => string | null;
}

const STORAGE_KEYS = {
  LANG: 'ldm_lang_mode_v1',
  MUSKS: 'ldm_musks_data_v1',
  COLLECTIONS: 'ldm_collections_data_v1',
  ORDERS: 'ldm_orders_data_v2',
  SETTINGS: 'ldm_settings_data_v2',
};

const DEFAULT_SETTINGS: StoreSettings = {
  brandLatinName: 'LA DOLCE MAISON',
  whatsappNumber: (import.meta.env.VITE_PUBLIC_WHATSAPP_NUMBER as string | undefined)?.trim() || '',
  currency: 'EUR',
  currencySymbol: '€',
  rates: {
    EUR: 1,
    USD: 1.08,
    LYD: 5.25,
    AED: 3.97,
    SAR: 4.05,
  },
  whatsappGreetingEn: 'Hello LA DOLCE MAISON, I would like to order:',
  whatsappGreetingAr: 'مرحباً LA DOLCE MAISON، أود الاستفسار وطلب المنتج التالي:',
  dbConnectionMode: 'local_sandbox',
  dbEndpointUrl: '',
  enablePortalIntro: true,
};

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LANG);
      if (saved === 'en' || saved === 'ar' || saved === 'bilingual') return saved;
    } catch {
      // ignore storage errors
    }
    return 'bilingual';
  });

  const [musks, setMusks] = useState<MuskFragrance[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MUSKS);
      return saved ? (JSON.parse(saved) as MuskFragrance[]) : MUSK_COLLECTION;
    } catch {
      return MUSK_COLLECTION;
    }
  });

  const [collections, setCollections] = useState<CollectionItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.COLLECTIONS);
      return saved ? (JSON.parse(saved) as CollectionItem[]) : EXTENDED_COLLECTIONS;
    } catch {
      return EXTENDED_COLLECTIONS;
    }
  });

  // Orders start strictly empty (no fake SAMPLE_ORDERS)
  const [orders, setOrders] = useState<StoreOrder[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
      return saved ? (JSON.parse(saved) as StoreOrder[]) : [];
    } catch {
      return [];
    }
  });

  const [settings, setSettings] = useState<StoreSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<StoreSettings>;
        return {
          ...DEFAULT_SETTINGS,
          ...parsed,
          rates: {
            ...DEFAULT_SETTINGS.rates,
            ...(parsed.rates || {}),
          },
          brandLatinName: 'LA DOLCE MAISON',
        };
      }
      return DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const setLanguage = (lang: LanguageMode) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEYS.LANG, lang);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MUSKS, JSON.stringify(musks));
    } catch {
      // ignore
    }
  }, [musks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.COLLECTIONS, JSON.stringify(collections));
    } catch {
      // ignore
    }
  }, [collections]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language === 'ar' ? 'ar' : 'en';
  }, [language]);

  const convertPrice = (basePriceEur: number): number => {
    const rate = settings.rates[settings.currency] ?? 1;
    return Math.round(basePriceEur * rate);
  };

  const formatPrice = (basePriceEur: number): string => {
    const converted = convertPrice(basePriceEur);
    const symbol = CURRENCY_SYMBOLS[settings.currency] || settings.currencySymbol;
    return `${converted} ${symbol}`;
  };

  const setCurrency = (code: CurrencyCode) => {
    setSettings((prev) => ({
      ...prev,
      currency: code,
      currencySymbol: CURRENCY_SYMBOLS[code],
    }));
  };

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
    setSettings((prev) => {
      const nextCurrency = partial.currency ?? prev.currency;
      return {
        ...prev,
        ...partial,
        currency: nextCurrency,
        currencySymbol: CURRENCY_SYMBOLS[nextCurrency],
        rates: partial.rates ? { ...prev.rates, ...partial.rates } : prev.rates,
        brandLatinName: 'LA DOLCE MAISON',
      };
    });
  };

  const resetStoreDemoData = () => {
    setMusks(MUSK_COLLECTION);
    setCollections(EXTENDED_COLLECTIONS);
    setOrders([]);
    setSettings(DEFAULT_SETTINGS);
    try {
      localStorage.removeItem(STORAGE_KEYS.MUSKS);
      localStorage.removeItem(STORAGE_KEYS.COLLECTIONS);
      localStorage.removeItem(STORAGE_KEYS.ORDERS);
      localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    } catch {
      // ignore
    }
  };

  const cleanPhone = settings.whatsappNumber.replace(/[^0-9]/g, '');
  const hasValidWhatsApp = cleanPhone.length >= 8;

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
  }): string | null => {
    if (!hasValidWhatsApp) return null;
    const formattedPrice = formatPrice(price);
    let msg = '';
    if (language === 'ar') {
      msg = `${settings.whatsappGreetingAr}\n✦ *LA DOLCE MAISON*\n• المنتج: ${arabicName || productName} (${productName})\n• الحجم: ${volume || ''}\n• السعر: ${formattedPrice}`;
      if (engraving) msg += `\n• نقش خاص: ${engraving}`;
    } else if (language === 'en') {
      msg = `${settings.whatsappGreetingEn}\n✦ *LA DOLCE MAISON*\n• Creation: ${productName}\n• Volume: ${volume || ''}\n• Price: ${formattedPrice}`;
      if (engraving) msg += `\n• Gold Engraving: ${engraving}`;
    } else {
      msg = `✦ *LA DOLCE MAISON* ✦\n${settings.whatsappGreetingEn}\n${settings.whatsappGreetingAr}\n\n• *${productName}*${arabicName ? ` | ${arabicName}` : ''}\n• ${volume || ''} — *${formattedPrice}*`;
      if (engraving) msg += `\n• Engraving / نقش: ${engraving}`;
    }
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
  };

  const buildCartWhatsAppUrl = (
    items: { name: string; arabicName?: string; price: number; quantity?: number; engraving?: string }[],
    totalBaseEur: number
  ): string | null => {
    if (!hasValidWhatsApp) return null;
    const lines = items
      .map((i, idx) => {
        const qty = i.quantity ?? 1;
        return `${idx + 1}. ${qty}x ${i.name}${i.arabicName ? ` (${i.arabicName})` : ''} — ${formatPrice(
          i.price * qty
        )}${i.engraving ? ` [Engraving: ${i.engraving}]` : ''}`;
      })
      .join('\n');

    const totalFormatted = formatPrice(totalBaseEur);
    const msg =
      language === 'ar'
        ? `مرحباً *LA DOLCE MAISON*، أود تأكيد طلبي الملكي عبر واتساب:\n\n${lines}\n\n*الإجمالي:* ${totalFormatted}`
        : `✦ *LA DOLCE MAISON — Royal Order* ✦\n\n${lines}\n\n*Total:* ${totalFormatted}`;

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
        hasValidWhatsApp,
        convertPrice,
        formatPrice,
        setCurrency,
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
