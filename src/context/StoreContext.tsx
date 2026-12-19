import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  LanguageMode,
  CurrencyCode,
  BeautyCategorySlug,
  MuskFragrance,
  CollectionItem,
  StoreOrder,
  StoreSettings,
} from '../types';
import { MUSK_COLLECTION, EXTENDED_COLLECTIONS } from '../data/perfumes';
import catalogOverrides from '../data/generated/catalog-overrides.json';

const applyCatalogOverrides = <T extends { id: string; price?: number; stock?: number }>(items: T[]): T[] => {
  const overrides = new Map(catalogOverrides.map((item) => [item.id, item]));
  return items.map((item) => {
    const override = overrides.get(item.id);
    return override ? { ...item, ...(override.price !== undefined ? { price: override.price } : {}), ...(override.stock !== undefined ? { stock: override.stock } : {}) } : item;
  });
};
const BUILD_MUSKS = applyCatalogOverrides(MUSK_COLLECTION);
const BUILD_COLLECTIONS = applyCatalogOverrides(EXTENDED_COLLECTIONS);

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  EUR: '€',
  USD: '$',
  LYD: 'LYD',
  AED: 'AED',
  SAR: 'SAR',
};

export interface CreateServerOrderPayload {
  customerName: string;
  customerPhone: string;
  customerCity?: string;
  channel: 'online' | 'whatsapp';
  samples?: string[];
  items: {
    productId: string;
    nameEn: string;
    arabicName?: string;
    unitPriceEur: number;
    quantity: number;
    engraving?: string;
    ribbonColor?: string;
  }[];
}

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
  catalogSyncedWithDb: boolean;
  refreshCatalogFromApi: () => Promise<void>;
  refreshAdminOrdersFromApi: () => Promise<void>;
  // Currency helpers
  convertPrice: (basePriceEur: number) => number;
  formatPrice: (basePriceEur: number) => string;
  setCurrency: (code: CurrencyCode) => void;
  // CRUD & Admin operations
  addProduct: (item: CollectionItem) => Promise<void>;
  updateProduct: (item: CollectionItem) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  updateMusk: (musk: MuskFragrance) => Promise<void>;
  submitOrder: (payload: CreateServerOrderPayload) => Promise<StoreOrder>;
  addOrder: (order: Omit<StoreOrder, 'id' | 'orderNumber' | 'createdAt'>) => StoreOrder;
  updateOrderStatus: (id: string, status: StoreOrder['status']) => Promise<void>;
  updateSettings: (partial: Partial<StoreSettings>) => Promise<void>;
  resetStoreDemoData: () => void;
  // WhatsApp generator
  buildWhatsAppUrl: (params: {
    productName: string;
    arabicName?: string;
    price: number; // base price in EUR
    volume?: string;
    engraving?: string;
    orderNumber?: string;
  }) => string | null;
  buildCartWhatsAppUrl: (
    items: { name: string; arabicName?: string; price: number; quantity?: number; engraving?: string }[],
    totalBaseEur: number,
    orderNumber?: string
  ) => string | null;
}

const STORAGE_KEYS = {
  LANG: 'ldm_lang_mode_v1',
  CURRENCY_PREF: 'ldm_currency_pref_v1',
  MUSKS: 'ldm_musks_data_v1',
  COLLECTIONS: 'ldm_collections_data_v1',
  ORDERS: 'ldm_orders_data_v2',
  SETTINGS: 'ldm_settings_data_v2',
};

const DEFAULT_SETTINGS: StoreSettings = {
  brandLatinName: 'LA DOLCE MAISON',
  // Public contact number for the static GitHub Pages storefront; can be overridden at build time.
  whatsappNumber: (import.meta.env.VITE_PUBLIC_WHATSAPP_NUMBER as string | undefined)?.trim() || '218913442640',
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

interface ApiProductRow {
  id: string;
  product_kind: 'musk' | 'collection' | 'collector';
  category_id: string | null;
  name_en: string;
  name_ar: string;
  subtitle_en: string | null;
  subtitle_ar: string | null;
  price: number;
  stock: number;
  is_featured: boolean;
  volume_en: string;
  volume_ar: string;
  notes_en: string | null;
  notes_ar: string | null;
  description_en: string;
  description_ar: string;
  badge_en: string | null;
  badge_ar: string | null;
  image_url: string | null;
  metadata: Record<string, unknown>;
}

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
      return saved ? (JSON.parse(saved) as MuskFragrance[]) : BUILD_MUSKS;
    } catch {
      return BUILD_MUSKS;
    }
  });

  const [collections, setCollections] = useState<CollectionItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.COLLECTIONS);
      return saved ? (JSON.parse(saved) as CollectionItem[]) : BUILD_COLLECTIONS;
    } catch {
      return BUILD_COLLECTIONS;
    }
  });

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
          whatsappNumber: parsed.whatsappNumber?.trim() || DEFAULT_SETTINGS.whatsappNumber,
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

  const [catalogSyncedWithDb, setCatalogSyncedWithDb] = useState<boolean>(false);

  const refreshCatalogFromApi = useCallback(async () => {
    try {
      const res = await fetch('/api/catalog', { headers: { Accept: 'application/json' } });
      if (!res.ok) return;
      const data = await res.json();
      if (!data?.ok || !Array.isArray(data.products)) return;

      const dbMusks: MuskFragrance[] = [];
      const dbCollections: CollectionItem[] = [];

      for (const row of data.products as ApiProductRow[]) {
        if (row.product_kind === 'musk') {
          const fallbackMusk = MUSK_COLLECTION.find((m) => m.id === row.id) || MUSK_COLLECTION[0];
          const meta = row.metadata || {};
          dbMusks.push({
            ...fallbackMusk,
            id: row.id,
            name: row.name_en,
            nameEn: row.name_en,
            arabicName: row.name_ar,
            subTitle: row.subtitle_en || fallbackMusk.subTitleEn,
            subTitleEn: row.subtitle_en || fallbackMusk.subTitleEn,
            subTitleAr: row.subtitle_ar || fallbackMusk.subTitleAr,
            price: Number(row.price),
            stock: Number(row.stock),
            featured: Boolean(row.is_featured),
            volume: row.volume_en,
            volumeAr: row.volume_ar,
            image: row.image_url || fallbackMusk.image,
            isCustomImage: Boolean(row.image_url || meta.isCustomImage),
            colorHex: (meta.colorHex as string) || fallbackMusk.colorHex,
            glowHex: (meta.glowHex as string) || fallbackMusk.glowHex,
            gradient: (meta.gradient as string) || fallbackMusk.gradient,
            glassColor: (meta.glassColor as string | undefined) || fallbackMusk.glassColor,
            concentrationEn: (meta.concentrationEn as string) || fallbackMusk.concentrationEn,
            concentrationAr: (meta.concentrationAr as string) || fallbackMusk.concentrationAr,
            familyEn: (meta.familyEn as string) || fallbackMusk.familyEn,
            familyAr: (meta.familyAr as string) || fallbackMusk.familyAr,
            characterEn: (meta.characterEn as string) || fallbackMusk.characterEn,
            characterAr: (meta.characterAr as string) || fallbackMusk.characterAr,
            topNotesEn: (meta.topNotesEn as string) || row.notes_en || fallbackMusk.topNotesEn,
            topNotesAr: (meta.topNotesAr as string) || row.notes_ar || fallbackMusk.topNotesAr,
            heartNotesEn: (meta.heartNotesEn as string) || fallbackMusk.heartNotesEn,
            heartNotesAr: (meta.heartNotesAr as string) || fallbackMusk.heartNotesAr,
            baseNotesEn: (meta.baseNotesEn as string) || fallbackMusk.baseNotesEn,
            baseNotesAr: (meta.baseNotesAr as string) || fallbackMusk.baseNotesAr,
            poeticVerseEn: (meta.poeticVerseEn as string) || fallbackMusk.poeticVerseEn,
            poeticVerseAr: (meta.poeticVerseAr as string) || fallbackMusk.poeticVerseAr,
            description: row.description_en,
            descriptionEn: row.description_en,
            descriptionAr: row.description_ar,
            badge: row.badge_en || fallbackMusk.badgeEn,
            badgeEn: row.badge_en || fallbackMusk.badgeEn,
            badgeAr: row.badge_ar || fallbackMusk.badgeAr,
          });
        } else if (row.product_kind === 'collection') {
          const catSlug = (row.category_id || 'haute-parfumerie') as BeautyCategorySlug;
          dbCollections.push({
            id: row.id,
            category: catSlug,
            categoryName: row.subtitle_en || catSlug,
            categoryNameEn: row.subtitle_en || catSlug,
            categoryNameAr: row.subtitle_ar || catSlug,
            name: row.name_en,
            nameEn: row.name_en,
            arabicName: row.name_ar,
            price: Number(row.price),
            stock: Number(row.stock),
            featured: Boolean(row.is_featured),
            volume: row.volume_en,
            volumeAr: row.volume_ar,
            notes: row.notes_en || '',
            notesEn: row.notes_en || '',
            notesAr: row.notes_ar || '',
            desc: row.description_en,
            descEn: row.description_en,
            descAr: row.description_ar,
            tag: row.badge_en || '',
            tagEn: row.badge_en || '',
            tagAr: row.badge_ar || '',
            image: row.image_url || undefined,
          });
        }
      }

      if (dbMusks.length > 0) setMusks(dbMusks);
      if (dbCollections.length > 0) setCollections(dbCollections);

      if (data.settings) {
        let userCurrencyPref: CurrencyCode | null = null;
        try {
          const c = localStorage.getItem(STORAGE_KEYS.CURRENCY_PREF);
          if (c === 'EUR' || c === 'USD' || c === 'LYD' || c === 'AED' || c === 'SAR') {
            userCurrencyPref = c;
          }
        } catch {
          // ignore
        }

        setSettings((prev) => {
          const nextCur =
            userCurrencyPref ||
            (data.settings.defaultCurrency as CurrencyCode | undefined) ||
            prev.currency;
          return {
            ...prev,
            brandLatinName: 'LA DOLCE MAISON',
            whatsappNumber:
              typeof data.settings.whatsappNumber === 'string' && data.settings.whatsappNumber
                ? data.settings.whatsappNumber
                : prev.whatsappNumber,
            currency: nextCur,
            currencySymbol: CURRENCY_SYMBOLS[nextCur],
            rates: {
              ...prev.rates,
              ...(data.settings.rates || {}),
            },
            whatsappGreetingEn: data.settings.whatsappGreetingEn || prev.whatsappGreetingEn,
            whatsappGreetingAr: data.settings.whatsappGreetingAr || prev.whatsappGreetingAr,
            dbConnectionMode: 'postgresql_api',
          };
        });
      }

      setCatalogSyncedWithDb(true);
    } catch {
      // Offline or local dev without Neon configured: seamlessly keep bundled static catalog
    }
  }, []);

  const refreshAdminOrdersFromApi = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/orders', { credentials: 'include' });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.ok && Array.isArray(data.orders)) {
        setOrders(data.orders);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    void refreshCatalogFromApi();
  }, [refreshCatalogFromApi]);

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
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENCY_PREF, code);
    } catch {
      // ignore
    }
    setSettings((prev) => ({
      ...prev,
      currency: code,
      currencySymbol: CURRENCY_SYMBOLS[code],
    }));
  };

  const addProduct = async (item: CollectionItem) => {
    setCollections((prev) => [item, ...prev]);
    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: item.id,
          productKind: 'collection',
          categoryId: item.category,
          nameEn: item.nameEn,
          nameAr: item.arabicName,
          subtitleEn: item.categoryNameEn,
          subtitleAr: item.categoryNameAr,
          price: item.price,
          stock: item.stock ?? 20,
          isFeatured: Boolean(item.featured),
          volumeEn: item.volume,
          volumeAr: item.volumeAr,
          notesEn: item.notesEn,
          notesAr: item.notesAr,
          descriptionEn: item.descEn,
          descriptionAr: item.descAr,
          badgeEn: item.tagEn,
          badgeAr: item.tagAr,
          imageUrl: item.image ?? null,
        }),
      });
      if (res.ok) {
        await refreshCatalogFromApi();
      }
    } catch {
      // local state already updated
    }
  };

  const updateProduct = async (updated: CollectionItem) => {
    setCollections((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    try {
      const res = await fetch('/api/admin/products', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: updated.id,
          productKind: 'collection',
          categoryId: updated.category,
          nameEn: updated.nameEn,
          nameAr: updated.arabicName,
          subtitleEn: updated.categoryNameEn,
          subtitleAr: updated.categoryNameAr,
          price: updated.price,
          stock: updated.stock ?? 20,
          isFeatured: Boolean(updated.featured),
          volumeEn: updated.volume,
          volumeAr: updated.volumeAr,
          notesEn: updated.notesEn,
          notesAr: updated.notesAr,
          descriptionEn: updated.descEn,
          descriptionAr: updated.descAr,
          badgeEn: updated.tagEn,
          badgeAr: updated.tagAr,
          imageUrl: updated.image ?? null,
        }),
      });
      if (res.ok) {
        await refreshCatalogFromApi();
      }
    } catch {
      // local state already updated
    }
  };

  const deleteProduct = async (id: string) => {
    setCollections((prev) => prev.filter((p) => p.id !== id));
    try {
      await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
    } catch {
      // local state already updated
    }
  };

  const updateMusk = async (updated: MuskFragrance) => {
    setMusks((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
    try {
      await fetch('/api/admin/products', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: updated.id,
          productKind: 'musk',
          categoryId: 'musk-ibraq',
          nameEn: updated.nameEn,
          nameAr: updated.arabicName,
          subtitleEn: updated.subTitleEn,
          subtitleAr: updated.subTitleAr,
          price: updated.price,
          stock: updated.stock ?? 20,
          isFeatured: Boolean(updated.featured),
          volumeEn: updated.volume,
          volumeAr: updated.volumeAr,
          notesEn: updated.topNotesEn,
          notesAr: updated.topNotesAr,
          descriptionEn: updated.descriptionEn,
          descriptionAr: updated.descriptionAr,
          badgeEn: updated.badgeEn,
          badgeAr: updated.badgeAr,
          imageUrl: updated.image ?? null,
        }),
      });
    } catch {
      // local state already updated
    }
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

  // Server-first order recording (used BEFORE opening WhatsApp and for direct boutique checkout)
  const submitOrder = async (payload: CreateServerOrderPayload): Promise<StoreOrder> => {
    const fallbackTotalEur = payload.items.reduce(
      (sum, it) => sum + it.unitPriceEur * it.quantity,
      0
    );

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: payload.customerName,
          customerPhone: payload.customerPhone,
          customerCity: payload.customerCity || '',
          currency: settings.currency,
          channel: payload.channel,
          samples: payload.samples || [],
          items: payload.items.map((it) => ({
            productId: it.productId,
            quantity: it.quantity,
            engraving: it.engraving || '',
            ribbonColor: it.ribbonColor || '',
          })),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data?.ok && data.order) {
          const created: StoreOrder = {
            id: data.order.id,
            orderNumber: data.order.orderNumber,
            customerName: payload.customerName,
            customerPhone: payload.customerPhone,
            customerCity: payload.customerCity || '',
            items: payload.items.map((it) => ({
              id: it.productId,
              name: `${it.quantity}x ${it.nameEn}`,
              arabicName: it.arabicName,
              price: it.unitPriceEur * it.quantity,
              engraving: it.engraving,
            })),
            total: data.order.totalEur ?? fallbackTotalEur,
            channel: payload.channel,
            status: 'pending',
            createdAt: new Date(data.order.createdAt || Date.now())
              .toISOString()
              .slice(0, 16)
              .replace('T', ' '),
          };
          setOrders((prev) => [created, ...prev]);
          void refreshCatalogFromApi();
          return created;
        }
      }
    } catch {
      // Fallback to local recording if DB is unconfigured in local preview
    }

    return addOrder({
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      customerCity: payload.customerCity,
      items: payload.items.map((it) => ({
        id: it.productId,
        name: `${it.quantity}x ${it.nameEn}`,
        arabicName: it.arabicName,
        price: it.unitPriceEur * it.quantity,
        engraving: it.engraving,
      })),
      total: fallbackTotalEur,
      channel: payload.channel,
      status: 'pending',
    });
  };

  const updateOrderStatus = async (id: string, status: StoreOrder['status']) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    try {
      await fetch('/api/admin/orders', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
    } catch {
      // ignore
    }
  };

  const updateSettings = async (partial: Partial<StoreSettings>) => {
    let nextSnapshot: StoreSettings = settings;
    setSettings((prev) => {
      const nextCurrency = partial.currency ?? prev.currency;
      nextSnapshot = {
        ...prev,
        ...partial,
        currency: nextCurrency,
        currencySymbol: CURRENCY_SYMBOLS[nextCurrency],
        rates: partial.rates ? { ...prev.rates, ...partial.rates } : prev.rates,
        brandLatinName: 'LA DOLCE MAISON',
      };
      return nextSnapshot;
    });

    try {
      await fetch('/api/admin/settings', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          whatsappNumber:
            partial.whatsappNumber !== undefined ? partial.whatsappNumber : undefined,
          defaultCurrency: partial.currency,
          rates: partial.rates ? { ...settings.rates, ...partial.rates } : undefined,
          whatsappGreetingEn: partial.whatsappGreetingEn,
          whatsappGreetingAr: partial.whatsappGreetingAr,
        }),
      });
    } catch {
      // ignore
    }
  };

  const resetStoreDemoData = () => {
    setMusks(BUILD_MUSKS);
    setCollections(BUILD_COLLECTIONS);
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

  const cleanPhone = (settings.whatsappNumber || '').replace(/[^0-9]/g, '');
  const hasValidWhatsApp = cleanPhone.length >= 8;

  const buildWhatsAppUrl = ({
    productName,
    arabicName,
    price,
    volume,
    engraving,
    orderNumber,
  }: {
    productName: string;
    arabicName?: string;
    price: number;
    volume?: string;
    engraving?: string;
    orderNumber?: string;
  }): string | null => {
    if (!hasValidWhatsApp) return null;

    const priceDisplay = formatPrice(price);
    const refLineEn = orderNumber ? `\n• Order Ref: ${orderNumber}` : '';
    const refLineAr = orderNumber ? `\n• رقم الطلب: ${orderNumber}` : '';

    let msg = '';
    if (language === 'ar') {
      msg = `${settings.whatsappGreetingAr}\n✦ *LA DOLCE MAISON*${refLineAr}\n• المنتج: ${arabicName || productName} (${productName})\n• الحجم: ${volume || ''}\n• السعر: ${priceDisplay}`;
      if (engraving) msg += `\n• نقش خاص: ${engraving}`;
    } else if (language === 'en') {
      msg = `${settings.whatsappGreetingEn}\n✦ *LA DOLCE MAISON*${refLineEn}\n• Creation: ${productName}\n• Volume: ${volume || ''}\n• Price: ${priceDisplay}`;
      if (engraving) msg += `\n• Gold Engraving: ${engraving}`;
    } else {
      msg = `✦ *LA DOLCE MAISON* ✦${refLineEn}\n${settings.whatsappGreetingEn}\n${settings.whatsappGreetingAr}\n\n• *${productName}*${arabicName ? ` | ${arabicName}` : ''}\n• ${volume || ''} — *${priceDisplay}*`;
      if (engraving) msg += `\n• Engraving / نقش: ${engraving}`;
    }
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
  };

  const buildCartWhatsAppUrl = (
    items: { name: string; arabicName?: string; price: number; quantity?: number; engraving?: string }[],
    totalBaseEur: number,
    orderNumber?: string
  ): string | null => {
    if (!hasValidWhatsApp) return null;

    const lines = items
      .map((i, idx) => {
        const qty = i.quantity && i.quantity > 1 ? `${i.quantity}x ` : '';
        const linePrice = formatPrice(i.price * (i.quantity || 1));
        return `${idx + 1}. ${qty}${i.name}${i.arabicName ? ` (${i.arabicName})` : ''} — ${linePrice}${
          i.engraving ? ` [Engraving: ${i.engraving}]` : ''
        }`;
      })
      .join('\n');

    const totalDisplay = formatPrice(totalBaseEur);
    const refAr = orderNumber ? `\n*رقم المرجع:* ${orderNumber}` : '';
    const refEn = orderNumber ? `\n*Order Ref:* ${orderNumber}` : '';

    const msg =
      language === 'ar'
        ? `مرحباً *LA DOLCE MAISON*، أود تأكيد طلبي الملكي عبر واتساب:${refAr}\n\n${lines}\n\n*الإجمالي:* ${totalDisplay}`
        : `✦ *LA DOLCE MAISON — Royal Order* ✦${refEn}\n\n${lines}\n\n*Total:* ${totalDisplay}\nيرجى تأكيد الطلب والتوصيل.`;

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
        catalogSyncedWithDb,
        refreshCatalogFromApi,
        refreshAdminOrdersFromApi,
        convertPrice,
        formatPrice,
        setCurrency,
        addProduct,
        updateProduct,
        deleteProduct,
        updateMusk,
        submitOrder,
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
