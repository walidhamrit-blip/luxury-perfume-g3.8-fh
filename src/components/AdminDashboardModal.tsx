import React, { useState } from 'react';
import {
  X,
  Shield,
  Package,
  ShoppingBag,
  Database,
  Settings as SettingsIcon,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  MessageCircle,
  RotateCcw,
  Copy,
  Check,
  TrendingUp,
  Layers,
  Upload,
  Loader2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BeautyCategorySlug, CollectionItem, CurrencyCode, MuskFragrance } from '../types';
import { ASSETS } from '../data/perfumes';
import { luxuryAudio } from '../services/audio';
import { t, tAlt } from '../utils/i18n';
import { useAccessibleModal } from '../utils/useAccessibleModal';

interface AdminDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORY_OPTIONS: {
  id: BeautyCategorySlug;
  labelEn: string;
  labelAr: string;
  defaultImg: string;
}[] = [
  {
    id: 'haute-parfumerie',
    labelEn: 'Haute Parfumerie & Extraits',
    labelAr: 'العطور الملكية المركزة',
    defaultImg: ASSETS.extraitFlacon,
  },
  {
    id: 'oud-attars',
    labelEn: 'Royal Oud & Pure Attars',
    labelAr: 'العود الملكي ودهن العطر الصافي',
    defaultImg: ASSETS.oudAttar,
  },
  {
    id: 'maquillage',
    labelEn: 'Haute Couture Makeup',
    labelAr: 'المكياج الفاخر ومستحضرات التجميل',
    defaultImg: ASSETS.makeupLuxe,
  },
  {
    id: 'skincare',
    labelEn: 'Royal Skincare & 24K Serums',
    labelAr: 'العناية الفائقة بالبشرة وسيروم الذهب',
    defaultImg: ASSETS.skincareSerum,
  },
  {
    id: 'cheveux',
    labelEn: 'Hair Mists & Silk Elixirs',
    labelAr: 'عطور الشعر وإكسير الحرير والأرغان',
    defaultImg: ASSETS.hairMist,
  },
  {
    id: 'bain-corps',
    labelEn: 'Bath & Royal Body Rituals',
    labelAr: 'طقوس الاستحمام والعناية بالجسم',
    defaultImg: ASSETS.bathRitual,
  },
  {
    id: 'maison',
    labelEn: 'Home Fragrance & Bakhoor',
    labelAr: 'عطور المنزل والبخور والشموع',
    defaultImg: ASSETS.artMaison,
  },
  {
    id: 'coffrets',
    labelEn: 'VIP Gift & Bridal Coffrets',
    labelAr: 'صناديق الهدايا الملكية والعرائس',
    defaultImg: ASSETS.giftCoffret,
  },
];

const PRESET_IMAGES = [
  { labelEn: 'Couture Lipstick & Cushion', labelAr: 'أحمر شفاه وبودرة مخملية', url: ASSETS.makeupLuxe },
  { labelEn: 'Imperial Gold Palette', labelAr: 'لوحة ظلال العيون الذهبية', url: ASSETS.eyeshadowPalette },
  { labelEn: '24K Cellular Serum & Cream', labelAr: 'سيروم وكريم الذهب عيار ٢٤', url: ASSETS.skincareSerum },
  { labelEn: 'Silk Hair Mist & Argan', labelAr: 'معطر الشعر بالحرير والأرغان', url: ASSETS.hairMist },
  { labelEn: 'Royal Oud Crystal Attar', labelAr: 'دهن العود الملكي الكريستالي', url: ASSETS.oudAttar },
  { labelEn: 'VIP Velvet Gift Trunk', labelAr: 'صندوق الهدايا المخملي الملكي', url: ASSETS.giftCoffret },
  { labelEn: 'Hammam Bath Ritual Set', labelAr: 'مجموعة الحمام الملكي', url: ASSETS.bathRitual },
  { labelEn: 'Keyhole Extrait Flacon', labelAr: 'زجاجة العطر المركز بشعار المفتاح', url: ASSETS.extraitFlacon },
  { labelEn: 'Candle & Bakhoor Ritual', labelAr: 'شمعة ومبخرة البخور الملكي', url: ASSETS.artMaison },
];

const SQL_SCHEMA_SNIPPET = `-- LA DOLCE MAISON — Production PostgreSQL / Neon Schema
CREATE TABLE categories (
  id TEXT PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  sort_order INT DEFAULT 0
);

CREATE TABLE products (
  id TEXT PRIMARY KEY,
  category_id TEXT REFERENCES categories(id),
  name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  stock INT DEFAULT 20,
  volume_en TEXT,
  volume_ar TEXT,
  notes_en TEXT,
  notes_ar TEXT,
  description_en TEXT,
  description_ar TEXT,
  badge_en TEXT,
  badge_ar TEXT,
  image_url TEXT,
  is_featured BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_city TEXT,
  items JSONB NOT NULL,
  total NUMERIC(10,2) NOT NULL,
  channel TEXT CHECK (channel IN ('online', 'whatsapp')),
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now()
);`;

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({ isOpen, onClose }) => {
  const {
    musks,
    collections,
    orders,
    settings,
    formatPrice,
    addProduct,
    updateProduct,
    deleteProduct,
    updateMusk,
    updateOrderStatus,
    updateSettings,
    resetStoreDemoData,
    language,
    setLanguage,
  } = useStore();

  const [activeTab, setActiveTab] = useState<
    'overview' | 'products' | 'musks' | 'orders' | 'settings' | 'database'
  >('overview');

  const [editingItem, setEditingItem] = useState<CollectionItem | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [formState, setFormState] = useState({
    category: 'maquillage' as BeautyCategorySlug,
    nameEn: '',
    arabicName: '',
    price: 120,
    stock: 20,
    volume: '50 ml — Luxury Edition',
    volumeAr: '٥٠ مل — إصدار فاخر',
    notesEn: '',
    notesAr: '',
    descEn: '',
    descAr: '',
    tagEn: 'New Arrival',
    tagAr: 'وصل حديثاً',
    image: ASSETS.makeupLuxe,
  });

  const modalRef = useAccessibleModal(isOpen, onClose);

  if (!isOpen) return null;

  const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);
  const whatsappOrdersCount = orders.filter((o) => o.channel === 'whatsapp').length;
  const totalCatalogCount = musks.length + collections.length;

  const openCreateForm = () => {
    setEditingItem(null);
    setFormState({
      category: 'maquillage',
      nameEn: '',
      arabicName: '',
      price: 120,
      stock: 20,
      volume: '50 ml — Luxury Edition',
      volumeAr: '٥٠ مل — إصدار فاخر',
      notesEn: '24K Gold Pigments, Damask Rose & White Musk',
      notesAr: 'ذهب عيار ٢٤، ورد دمشقي ومسك أبيض',
      descEn: '',
      descAr: '',
      tagEn: 'New Creation',
      tagAr: 'إصدار جديد',
      image: ASSETS.makeupLuxe,
    });
    setShowAddForm(true);
  };

  const openEditForm = (item: CollectionItem) => {
    setEditingItem(item);
    setFormState({
      category: item.category,
      nameEn: item.nameEn,
      arabicName: item.arabicName,
      price: item.price,
      stock: item.stock ?? 15,
      volume: item.volume,
      volumeAr: item.volumeAr,
      notesEn: item.notesEn,
      notesAr: item.notesAr,
      descEn: item.descEn,
      descAr: item.descAr,
      tagEn: item.tagEn,
      tagAr: item.tagAr,
      image: item.image || ASSETS.makeupLuxe,
    });
    setShowAddForm(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    luxuryAudio.playChime(1.3);
    const catMeta = CATEGORY_OPTIONS.find((c) => c.id === formState.category) || CATEGORY_OPTIONS[0];

    const payload: CollectionItem = {
      id: editingItem ? editingItem.id : `prod-${Date.now()}`,
      category: formState.category,
      categoryName: catMeta.labelEn,
      categoryNameEn: catMeta.labelEn,
      categoryNameAr: catMeta.labelAr,
      name: formState.nameEn,
      nameEn: formState.nameEn,
      arabicName: formState.arabicName,
      price: Number(formState.price),
      stock: Number(formState.stock),
      volume: formState.volume,
      volumeAr: formState.volumeAr,
      notes: formState.notesEn,
      notesEn: formState.notesEn,
      notesAr: formState.notesAr,
      desc: formState.descEn,
      descEn: formState.descEn,
      descAr: formState.descAr,
      tag: formState.tagEn,
      tagEn: formState.tagEn,
      tagAr: formState.tagAr,
      image: formState.image,
    };

    if (editingItem) {
      updateProduct(payload);
    } else {
      addProduct(payload);
    }
    setShowAddForm(false);
    setEditingItem(null);
  };

  const handleMuskPriceChange = (musk: MuskFragrance, newPrice: number) => {
    if (isNaN(newPrice) || newPrice <= 0) return;
    updateMusk({ ...musk, price: newPrice });
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SQL_SCHEMA_SNIPPET);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setUploadError(null);

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result || '');
          const commaIdx = result.indexOf(',');
          resolve(commaIdx !== -1 ? result.slice(commaIdx + 1) : result);
        };
        reader.onerror = () => reject(new Error('Read error'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type || 'image/webp',
          dataBase64: base64,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.url) {
        setFormState((prev) => ({ ...prev, image: data.url }));
      } else {
        setUploadError(
          data?.error ||
            t(
              language,
              'Upload unavailable (configure BLOB_READ_WRITE_TOKEN on Vercel).',
              'تعذر رفع الصورة (يرجى ضبط BLOB_READ_WRITE_TOKEN).'
            )
        );
      }
    } catch {
      setUploadError(t(language, 'Image upload failed.', 'فشل رفع الصورة.'));
    } finally {
      setUploadingImage(false);
    }
  };

  return (
    <div
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl p-2 sm:p-5 overflow-hidden"
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label={t(language, 'LA DOLCE MAISON Admin Suite', 'لوحة إدارة LA DOLCE MAISON')}
        tabIndex={-1}
        className="w-full max-w-6xl h-[92vh] rounded-3xl bg-[#120206] border border-gold/45 shadow-[0_0_80px_rgba(212,175,55,0.25)] flex flex-col overflow-hidden"
      >
        {/* Top Admin Header */}
        <div className="px-6 py-4 border-b border-gold/25 bg-burgundy-950/90 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gold/20 border border-gold/50 flex items-center justify-center text-gold">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2" dir="ltr">
                <h2 className="font-cinzel text-base sm:text-lg font-bold text-gold-emboss tracking-[0.18em] uppercase">
                  LA DOLCE MAISON — Admin Suite
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-cinzel uppercase bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                  {t(language, 'Boutique Console', 'لوحة الإدارة')}
                </span>
              </div>
              <p className="text-[11px] text-champagne/65">
                {t(
                  language,
                  'Complete management console (Perfumery & Beauty Catalog, WhatsApp Orders, Languages & Database)',
                  'لوحة تحكم متكاملة (كتالوج العطور والتجميل، طلبات واتساب، اللغات وقاعدة البيانات)'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t(language, 'Close Admin Suite', 'إغلاق لوحة الإدارة')}
            className="p-2 rounded-full border border-gold/30 text-champagne/70 hover:text-gold hover:border-gold transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Layout: Sidebar + Content */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Navigation Sidebar */}
          <aside className="w-full md:w-60 border-b md:border-b-0 md:border-r border-gold/20 bg-burgundy-950/50 p-3 flex md:flex-col gap-1.5 overflow-x-auto md:overflow-y-auto flex-shrink-0">
            {[
              {
                id: 'overview',
                label: t(language, 'Overview', 'نظرة عامة'),
                sub: t(language, 'KPIs & Activity', 'المؤشرات والنشاط'),
                icon: TrendingUp,
              },
              {
                id: 'products',
                label: t(language, 'Beauty & Collections', 'الأقسام والمنتجات'),
                sub: t(language, `${collections.length} items`, `${collections.length} منتجاً`),
                icon: Package,
              },
              {
                id: 'musks',
                label: t(language, '12 IBRAQ Musks', 'مسك إبراق ١٢'),
                sub: t(language, 'Prices & Stock', 'الأسعار والمخزون'),
                icon: Layers,
              },
              {
                id: 'orders',
                label: t(language, 'Orders & WhatsApp', 'الطلبات وواتساب'),
                sub: t(language, `${orders.length} received`, `${orders.length} طلبات`),
                icon: ShoppingBag,
              },
              {
                id: 'settings',
                label: t(language, 'Boutique & WhatsApp', 'المتجر وواتساب'),
                sub: t(language, 'Currencies & Number', 'العملات والرقم'),
                icon: SettingsIcon,
              },
              {
                id: 'database',
                label: t(language, 'Database (SQL)', 'قاعدة البيانات'),
                sub: t(language, 'Schema & Status', 'المخطط والحالة'),
                icon: Database,
              },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id as typeof activeTab)}
                  className={`flex items-center gap-3 px-3.5 py-3 rounded-2xl text-left transition-all flex-shrink-0 ${
                    active
                      ? 'bg-gradient-to-r from-gold/25 to-gold/10 border border-gold text-white shadow-md'
                      : 'text-champagne/75 hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-gold' : 'text-gold/60'}`} />
                  <div>
                    <div className="font-cinzel text-xs font-bold tracking-wide">{item.label}</div>
                    <div className="text-[10px] text-champagne/50 hidden md:block">{item.sub}</div>
                  </div>
                </button>
              );
            })}

            <div className="mt-auto pt-4 hidden md:block border-t border-gold/15">
              <button
                type="button"
                onClick={resetStoreDemoData}
                className="w-full py-2 px-3 rounded-xl border border-rose-500/30 text-rose-300/80 hover:bg-rose-950/50 text-[11px] flex items-center justify-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t(language, 'Reset Catalog Defaults', 'إعادة ضبط البيانات')}</span>
              </button>
            </div>
          </aside>

          {/* Main Tab Content */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
            {/* TAB 1: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="glass-panel p-4 rounded-2xl border border-gold/30">
                    <div className="text-[10px] font-cinzel uppercase text-gold tracking-widest">
                      {t(language, 'Recorded Revenue', 'إجمالي المبيعات المسجلة')}
                    </div>
                    <div className="font-cinzel text-2xl font-bold text-gold-emboss mt-1">
                      {formatPrice(totalRevenue)}
                    </div>
                    <div className="text-[11px] text-emerald-400 mt-1">
                      {t(language, `${orders.length} orders`, `${orders.length} طلبات`)}
                    </div>
                  </div>

                  <div className="glass-panel p-4 rounded-2xl border border-gold/30">
                    <div className="text-[10px] font-cinzel uppercase text-gold tracking-widest">
                      {t(language, 'Active Catalog', 'إجمالي منتجات الكتالوج')}
                    </div>
                    <div className="font-cinzel text-2xl font-bold text-white mt-1">
                      {t(language, `${totalCatalogCount} Products`, `${totalCatalogCount} منتجاً`)}
                    </div>
                    <div className="text-[11px] text-champagne/60 mt-1">
                      {t(language, '9 Perfumery & Beauty Departments', '٩ أقسام عطور وتجميل')}
                    </div>
                  </div>

                  <div className="glass-panel p-4 rounded-2xl border border-emerald-500/35">
                    <div className="text-[10px] font-cinzel uppercase text-emerald-400 tracking-widest">
                      {t(language, 'WhatsApp Leads & Orders', 'طلبات واستفسارات واتساب')}
                    </div>
                    <div className="font-cinzel text-2xl font-bold text-emerald-300 mt-1">
                      {t(language, `${whatsappOrdersCount} Direct`, `${whatsappOrdersCount} مباشر`)}
                    </div>
                    <div className="text-[11px] text-champagne/60 mt-1">
                      {settings.whatsappNumber
                        ? `+${settings.whatsappNumber}`
                        : t(language, 'WhatsApp Not Configured', 'واتساب غير مفعّل')}
                    </div>
                  </div>

                  <div className="glass-panel p-4 rounded-2xl border border-gold/30">
                    <div className="text-[10px] font-cinzel uppercase text-gold tracking-widest">
                      {t(language, 'Database Status', 'حالة قاعدة البيانات')}
                    </div>
                    <div className="font-cinzel text-sm font-bold text-amber-300 mt-1.5 uppercase">
                      {settings.dbConnectionMode === 'local_sandbox'
                        ? t(language, 'Local Mode', 'وضع محلي')
                        : t(language, 'PostgreSQL Ready', 'جاهز لقاعدة البيانات')}
                    </div>
                    <div className="text-[11px] text-champagne/60 mt-1">
                      {t(language, 'Neon PostgreSQL Architecture', 'بنية Neon PostgreSQL')}
                    </div>
                  </div>
                </div>

                {/* Quick Language Mode Tester */}
                <div className="glass-panel-glow p-5 rounded-2xl border border-gold/35">
                  <h3 className="font-cinzel text-sm uppercase tracking-widest text-gold font-bold mb-2">
                    {t(
                      language,
                      'Live Preview of 3 Language Modes ("LA DOLCE MAISON" preserved in Latin)',
                      'معاينة فورية لأوضاع اللغة الثلاثة (مع حفظ LA DOLCE MAISON بالأحرف اللاتينية)'
                    )}
                  </h3>
                  <p className="text-xs text-champagne/75 mb-4">
                    {t(
                      language,
                      'Switch instantly to preview how each language mode renders across the boutique:',
                      'بدّل فوراً لمعاينة مظهر المتجر بكل وضع لغوي:'
                    )}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      {
                        id: 'bilingual',
                        title: t(language, '1. Bilingual Prestige (Recommended)', '١. الوضع المزدوج الفاخر'),
                        desc: t(
                          language,
                          'Primary Latin luxury titles + Arabic explanatory subtitles',
                          'عناوين لاتينية في المرتبة الأولى + شرح عربي واضح'
                        ),
                      },
                      {
                        id: 'en',
                        title: t(language, '2. English Editorial', '٢. الإنجليزية الكاملة'),
                        desc: t(
                          language,
                          '100% international luxury English presentation',
                          'واجهة إنجليزية عالمية بالكامل'
                        ),
                      },
                      {
                        id: 'ar',
                        title: t(language, '3. Full Arabic (RTL)', '٣. العربية الكاملة (RTL)'),
                        desc: t(
                          language,
                          'Full Arabic RTL interface + LA DOLCE MAISON in Latin letters',
                          'واجهة عربية متكاملة مع بقاء LA DOLCE MAISON باللاتينية'
                        ),
                      },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setLanguage(m.id as 'bilingual' | 'en' | 'ar')}
                        className={`p-3.5 rounded-xl border text-left transition-all ${
                          language === m.id
                            ? 'bg-gold/20 border-gold text-white shadow-md'
                            : 'bg-burgundy-950/60 border-gold/20 text-champagne/75 hover:border-gold/50'
                        }`}
                      >
                        <div className="font-cinzel text-xs font-bold text-gold-light">{m.title}</div>
                        <div className="text-[11px] text-champagne/65 mt-1">{m.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Recent Orders Preview */}
                <div className="glass-panel p-5 rounded-2xl border border-gold/25">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-cinzel text-xs uppercase tracking-widest text-gold font-bold">
                      {t(language, 'Latest Boutique & WhatsApp Orders', 'أحدث طلبات المتجر وواتساب')}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-xs text-gold hover:underline font-cinzel"
                    >
                      {t(language, 'View All →', 'عرض الكل ←')}
                    </button>
                  </div>
                  {orders.length === 0 ? (
                    <p className="text-xs text-champagne/55 py-4 text-center">
                      {t(language, 'No orders recorded yet.', 'لا توجد طلبات مسجلة حتى الآن.')}
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {orders.slice(0, 3).map((ord) => (
                        <div
                          key={ord.id}
                          className="p-3 rounded-xl bg-burgundy-950/70 border border-gold/15 flex flex-wrap items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <span className="font-cinzel text-gold font-bold">{ord.orderNumber}</span>
                            <span className="mx-2 text-champagne/40">•</span>
                            <span className="text-white font-medium">{ord.customerName}</span>
                            <span className="ml-2 text-champagne/50 text-[11px]">({ord.customerCity})</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                ord.channel === 'whatsapp'
                                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                                  : 'bg-gold/20 text-gold border border-gold/40'
                              }`}
                            >
                              {ord.channel === 'whatsapp'
                                ? 'WhatsApp'
                                : t(language, 'Web Bag', 'سلة الموقع')}
                            </span>
                            <span className="font-cinzel font-bold text-gold-light">
                              {formatPrice(ord.total)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: BEAUTY & PERFUMERY PRODUCTS CRUD */}
            {activeTab === 'products' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-cinzel text-base font-bold text-white">
                      {t(
                        language,
                        `Beauty & Perfumery Catalog (${collections.length} products)`,
                        `إدارة أقسام العطور والتجميل (${collections.length} منتجاً)`
                      )}
                    </h3>
                    <p className="text-xs text-champagne/65">
                      {t(
                        language,
                        'Create, edit or remove items (Makeup, 24K Skincare, Hair Mists, Oud, Coffrets). Updates reflect immediately.',
                        'أضف أو عدّل أو احذف المنتجات (المكياج، العناية بالذهب، معطرات الشعر، العود، الصناديق).'
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openCreateForm}
                    className="px-4 py-2.5 rounded-full bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-lg"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{t(language, 'New Beauty / Perfume Item', 'إضافة منتج جديد')}</span>
                  </button>
                </div>

                {/* Add / Edit Product Form */}
                {showAddForm && (
                  <form
                    onSubmit={handleSaveProduct}
                    className="glass-panel-glow p-5 rounded-2xl border border-gold/50 space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-gold/20 pb-2">
                      <h4 className="font-cinzel text-sm font-bold text-gold uppercase">
                        {editingItem
                          ? t(language, 'Edit Product', 'تعديل المنتج')
                          : t(language, 'Add New Bilingual Product', 'إضافة منتج ثنائي اللغة جديد')}
                      </h4>
                      <button
                        type="button"
                        onClick={() => setShowAddForm(false)}
                        className="text-xs text-champagne/60 hover:text-white"
                      >
                        {t(language, 'Close ✕', 'إغلاق ✕')}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="text-[10px] font-cinzel uppercase text-gold block mb-1">
                          {t(language, 'Department / Category *', 'القسم / الفئة *')}
                        </label>
                        <select
                          value={formState.category}
                          onChange={(e) => {
                            const slug = e.target.value as BeautyCategorySlug;
                            const found = CATEGORY_OPTIONS.find((c) => c.id === slug);
                            setFormState({
                              ...formState,
                              category: slug,
                              image: found ? found.defaultImg : formState.image,
                            });
                          }}
                          className="w-full bg-burgundy-950 border border-gold/35 rounded-xl px-3 py-2 text-xs text-white"
                        >
                          {CATEGORY_OPTIONS.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.labelEn} — {c.labelAr}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-cinzel uppercase text-gold block mb-1">
                          {t(language, 'Base Price (EUR) *', 'السعر الأساسي (EUR) *')}
                        </label>
                        <input
                          required
                          type="number"
                          value={formState.price}
                          onChange={(e) => setFormState({ ...formState, price: Number(e.target.value) })}
                          className="w-full bg-burgundy-950 border border-gold/35 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-cinzel uppercase text-gold block mb-1">
                          {t(language, 'High-Resolution Visual', 'صورة المنتج عالية الدقة')}
                        </label>
                        <div className="space-y-1.5">
                          <select
                            value={formState.image}
                            onChange={(e) => setFormState({ ...formState, image: e.target.value })}
                            className="w-full bg-burgundy-950 border border-gold/35 rounded-xl px-3 py-2 text-xs text-white"
                          >
                            {PRESET_IMAGES.map((img) => (
                              <option key={img.url} value={img.url}>
                                {language === 'ar' ? img.labelAr : img.labelEn}
                              </option>
                            ))}
                            {!PRESET_IMAGES.some((p) => p.url === formState.image) && (
                              <option value={formState.image}>
                                {t(language, 'Uploaded Custom Image', 'صورة مرفوعة مخصصة')}
                              </option>
                            )}
                          </select>
                          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gold/40 text-[10px] font-cinzel uppercase text-gold hover:bg-gold/15 cursor-pointer">
                            {uploadingImage ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Upload className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {t(language, 'Upload Image (Vercel Blob)', 'رفع صورة سحابية')}
                            </span>
                            <input
                              type="file"
                              accept="image/webp,image/jpeg,image/png"
                              onChange={(e) => void handleImageFileUpload(e)}
                              className="hidden"
                            />
                          </label>
                          {uploadError && (
                            <p className="text-[10px] text-rose-300">{uploadError}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-cinzel uppercase text-gold block mb-1">
                          {t(language, 'English / Latin Name (Primary) *', 'الاسم الإنجليزي / اللاتيني *')}
                        </label>
                        <input
                          required
                          type="text"
                          placeholder="e.g. Imperial Gold Mascara & Lash Serum"
                          value={formState.nameEn}
                          onChange={(e) => setFormState({ ...formState, nameEn: e.target.value })}
                          className="w-full bg-burgundy-950 border border-gold/35 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-cinzel uppercase text-gold block mb-1">
                          {t(language, 'Arabic Name *', 'الاسم العربي *')}
                        </label>
                        <input
                          required
                          dir="rtl"
                          type="text"
                          placeholder="مثال: ماسكارا وسيروم الرموش بالذهب الملكي"
                          value={formState.arabicName}
                          onChange={(e) => setFormState({ ...formState, arabicName: e.target.value })}
                          className="w-full bg-burgundy-950 border border-gold/35 rounded-xl px-3 py-2 text-xs text-white font-arabic-ui"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-cinzel uppercase text-gold block mb-1">
                          {t(language, 'Description (English) *', 'الوصف بالإنجليزية *')}
                        </label>
                        <textarea
                          required
                          rows={2}
                          value={formState.descEn}
                          onChange={(e) => setFormState({ ...formState, descEn: e.target.value })}
                          className="w-full bg-burgundy-950 border border-gold/35 rounded-xl p-2.5 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-cinzel uppercase text-gold block mb-1">
                          {t(language, 'Description (Arabic) *', 'الوصف بالعربية *')}
                        </label>
                        <textarea
                          required
                          dir="rtl"
                          rows={2}
                          value={formState.descAr}
                          onChange={(e) => setFormState({ ...formState, descAr: e.target.value })}
                          className="w-full bg-burgundy-950 border border-gold/35 rounded-xl p-2.5 text-xs text-white font-arabic-ui"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setShowAddForm(false)}
                        className="px-4 py-2 rounded-full border border-white/20 text-xs text-champagne"
                      >
                        {t(language, 'Cancel', 'إلغاء')}
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-2 rounded-full bg-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-wider"
                      >
                        {editingItem
                          ? t(language, 'Save Changes', 'حفظ التعديلات')
                          : t(language, 'Publish to Boutique', 'نشر في المتجر')}
                      </button>
                    </div>
                  </form>
                )}

                {/* Products Table */}
                <div className="space-y-2.5">
                  {collections.map((item) => (
                    <div
                      key={item.id}
                      className="glass-panel p-3.5 rounded-2xl border border-gold/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3.5">
                        <img
                          src={item.image}
                          alt={tAlt(language, item.nameEn, item.arabicName)}
                          width={112}
                          height={112}
                          loading="lazy"
                          decoding="async"
                          className="w-14 h-14 rounded-xl object-cover border border-gold/35 flex-shrink-0"
                        />
                        <div>
                          <div className="text-[10px] font-cinzel uppercase text-gold">
                            {item.categoryNameEn} • {item.categoryNameAr}
                          </div>
                          <div className="font-cinzel text-xs sm:text-sm font-bold text-white">
                            {item.nameEn}
                          </div>
                          <div className="font-arabic-ui text-xs text-gold-light/85">
                            {item.arabicName}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3">
                        <div className="text-right">
                          <div className="font-cinzel text-sm font-bold text-gold-emboss">
                            {formatPrice(item.price)}
                          </div>
                          <div className="text-[10px] text-champagne/50">
                            {t(language, `Stock: ${item.stock ?? 15}`, `المخزون: ${item.stock ?? 15}`)}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => openEditForm(item)}
                          aria-label={t(language, 'Edit item', 'تعديل المنتج')}
                          className="p-2 rounded-xl border border-gold/30 text-gold hover:bg-gold hover:text-burgundy-950 transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteProduct(item.id)}
                          aria-label={t(language, 'Delete item', 'حذف المنتج')}
                          className="p-2 rounded-xl border border-rose-500/30 text-rose-400 hover:bg-rose-950 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: 12 MUSKS IBRAQ QUICK PRICE & STOCK EDITOR */}
            {activeTab === 'musks' && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-cinzel text-base font-bold text-white">
                    {t(
                      language,
                      'Signature 12 IBRAQ Musks Collection',
                      'مجموعة عطور المسك الملكي إبراق الـ ١٢'
                    )}
                  </h3>
                  <p className="text-xs text-champagne/65">
                    {t(
                      language,
                      'Adjust base EUR pricing and stock levels for each 100 ml flacon.',
                      'عدّل السعر الأساسي والمخزون لكل زجاجة بحجم ١٠٠ مل.'
                    )}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {musks.map((m) => (
                    <div
                      key={m.id}
                      className="glass-panel p-3.5 rounded-2xl border border-gold/20 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-8 h-10 rounded-lg border border-white/30 flex-shrink-0"
                          style={{ backgroundColor: m.colorHex }}
                        />
                        <div>
                          <div className="font-cinzel text-xs font-bold text-white">{m.nameEn}</div>
                          <div className="font-arabic-ui text-xs text-gold-light">{m.arabicName}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={m.price}
                          onChange={(e) => handleMuskPriceChange(m, Number(e.target.value))}
                          className="w-20 bg-burgundy-950 border border-gold/40 rounded-lg px-2.5 py-1.5 text-xs text-gold font-cinzel font-bold text-right"
                        />
                        <span className="text-xs font-cinzel text-champagne/70">EUR</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: ORDERS & WHATSAPP LEADS */}
            {activeTab === 'orders' && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-cinzel text-base font-bold text-white">
                    {t(
                      language,
                      `Boutique Orders & WhatsApp Requests (${orders.length})`,
                      `متابعة طلبات المتجر وواتساب (${orders.length})`
                    )}
                  </h3>
                  <p className="text-xs text-champagne/65">
                    {t(
                      language,
                      'Every confirmed checkout or WhatsApp order is logged here.',
                      'يُسجل هنا كل طلب مباشر من السلة أو عبر واتساب.'
                    )}
                  </p>
                </div>

                {orders.length === 0 ? (
                  <p className="text-xs text-champagne/55 py-8 text-center">
                    {t(language, 'No orders yet.', 'لا توجد طلبات مسجلة حالياً.')}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {orders.map((ord) => (
                      <div
                        key={ord.id}
                        className="glass-panel p-4 rounded-2xl border border-gold/25 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gold/15 pb-2.5">
                          <div className="flex items-center gap-2.5">
                            <span className="font-cinzel text-xs font-bold text-gold">
                              {ord.orderNumber}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase flex items-center gap-1 ${
                                ord.channel === 'whatsapp'
                                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                                  : 'bg-gold/20 text-gold border border-gold/40'
                              }`}
                            >
                              {ord.channel === 'whatsapp' && <MessageCircle className="w-3 h-3" />}
                              <span>
                                {ord.channel === 'whatsapp'
                                  ? t(language, 'WhatsApp Direct', 'واتساب مباشر')
                                  : t(language, 'Web Bag', 'سلة الموقع')}
                              </span>
                            </span>
                            <span className="text-[11px] text-champagne/50">{ord.createdAt}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              value={ord.status}
                              onChange={(e) =>
                                updateOrderStatus(ord.id, e.target.value as typeof ord.status)
                              }
                              className="bg-burgundy-950 border border-gold/40 rounded-lg px-2.5 py-1 text-xs text-champagne font-cinzel uppercase"
                            >
                              <option value="pending">{t(language, 'Pending', 'قيد الانتظار')}</option>
                              <option value="confirmed">{t(language, 'Confirmed', 'مؤكد')}</option>
                              <option value="shipped">{t(language, 'Shipped', 'تم الشحن')}</option>
                              <option value="delivered">{t(language, 'Delivered', 'تم التسليم')}</option>
                            </select>
                          </div>
                        </div>

                        <div className="flex flex-wrap justify-between gap-4 text-xs">
                          <div>
                            <div className="text-white font-semibold">{ord.customerName}</div>
                            <div className="text-champagne/65">
                              {ord.customerPhone} — {ord.customerCity}
                            </div>
                          </div>
                          <div className="space-y-1">
                            {ord.items.map((it, i) => (
                              <div key={i} className="text-champagne/85">
                                • {it.name} {it.arabicName ? `(${it.arabicName})` : ''} —{' '}
                                <span className="text-gold">{formatPrice(it.price)}</span>
                              </div>
                            ))}
                          </div>
                          <div className="font-cinzel text-base font-bold text-gold-emboss">
                            {t(language, 'Total:', 'الإجمالي:')} {formatPrice(ord.total)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: BOUTIQUE & WHATSAPP CONFIGURATION */}
            {activeTab === 'settings' && (
              <div className="space-y-5 max-w-2xl">
                <div>
                  <h3 className="font-cinzel text-base font-bold text-white">
                    {t(
                      language,
                      'Boutique Identity, Currencies & WhatsApp Number',
                      'إعدادات المتجر والعملات ورقم واتساب'
                    )}
                  </h3>
                  <p className="text-xs text-champagne/65">
                    {t(
                      language,
                      'Configure the commercial WhatsApp number and exchange rates applied across all product cards and shopping bag.',
                      'اضبط رقم واتساب التجاري وأسعار الصرف المطبقة تلقائياً على جميع البطاقات والسلة.'
                    )}
                  </p>
                </div>

                <div className="glass-panel p-5 rounded-2xl border border-gold/30 space-y-4">
                  <div>
                    <label className="text-[10px] font-cinzel uppercase text-gold block mb-1">
                      {t(
                        language,
                        'Official Maison Name (Locked in Latin Letters)',
                        'الاسم الرسمي للدار (محفوظ بالأحرف اللاتينية)'
                      )}
                    </label>
                    <input
                      disabled
                      dir="ltr"
                      value="LA DOLCE MAISON"
                      className="w-full bg-burgundy-950/60 border border-gold/30 rounded-xl px-4 py-2.5 text-sm font-cinzel tracking-[0.25em] text-gold font-bold opacity-80 cursor-not-allowed"
                    />
                    <span className="text-[10px] text-champagne/55 mt-1 block">
                      {t(
                        language,
                        'Preserved in Latin characters across all languages (EN, AR, Bilingual) to protect brand identity.',
                        'محفوظ بالأحرف اللاتينية في جميع اللغات للحفاظ على الهوية البصرية الملكية.'
                      )}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-cinzel uppercase text-emerald-400 block mb-1 font-bold">
                        {t(
                          language,
                          'Commercial WhatsApp Number (digits only, no +)',
                          'رقم واتساب التجاري (أرقام فقط بدون +)'
                        )}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={settings.whatsappNumber}
                        onChange={(e) => updateSettings({ whatsappNumber: e.target.value })}
                        placeholder="e.g. country code + digits"
                        className="w-full bg-burgundy-950 border border-emerald-500/45 rounded-xl px-4 py-2.5 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-cinzel uppercase text-gold block mb-1 font-bold">
                        {t(language, 'Displayed Currency', 'العملة المعروضة')}
                      </label>
                      <select
                        value={settings.currency}
                        onChange={(e) => updateSettings({ currency: e.target.value as CurrencyCode })}
                        className="w-full bg-burgundy-950 border border-gold/40 rounded-xl px-4 py-2.5 text-xs text-white"
                      >
                        <option value="EUR">Euro (EUR — Base 1.0)</option>
                        <option value="USD">US Dollar (USD)</option>
                        <option value="LYD">Libyan Dinar (LYD)</option>
                        <option value="AED">UAE Dirham (AED)</option>
                        <option value="SAR">Saudi Riyal (SAR)</option>
                      </select>
                    </div>
                  </div>

                  {/* Editable Exchange Rates */}
                  <div>
                    <label className="text-[10px] font-cinzel uppercase text-gold block mb-1.5 font-bold">
                      {t(
                        language,
                        'Exchange Rates (relative to 1 EUR base)',
                        'أسعار الصرف (مقابل ١ يورو أساسي)'
                      )}
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2" dir="ltr">
                      {(['EUR', 'USD', 'LYD', 'AED', 'SAR'] as CurrencyCode[]).map((code) => (
                        <div key={code} className="bg-burgundy-950 border border-gold/25 rounded-xl p-2">
                          <span className="text-[10px] font-cinzel text-gold block">{code}</span>
                          <input
                            type="number"
                            step="0.01"
                            disabled={code === 'EUR'}
                            value={settings.rates[code]}
                            onChange={(e) =>
                              updateSettings({
                                rates: { ...settings.rates, [code]: Number(e.target.value) || 1 },
                              })
                            }
                            className="w-full bg-transparent text-xs text-white font-bold focus:outline-none disabled:opacity-50"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-cinzel uppercase text-gold block mb-1">
                      {t(language, 'WhatsApp Greeting Message (Arabic)', 'رسالة الترحيب التلقائية في واتساب (عربي)')}
                    </label>
                    <input
                      dir="rtl"
                      type="text"
                      value={settings.whatsappGreetingAr}
                      onChange={(e) => updateSettings({ whatsappGreetingAr: e.target.value })}
                      className="w-full bg-burgundy-950 border border-gold/35 rounded-xl px-4 py-2.5 text-xs text-white font-arabic-ui"
                    />
                  </div>

                  <div className="flex items-center gap-2 text-xs text-emerald-400 pt-1">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {t(
                        language,
                        'Settings are saved automatically and applied across all product cards.',
                        'يتم حفظ التعديلات تلقائياً وتطبيقها على جميع بطاقات المنتجات.'
                      )}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: DATABASE ARCHITECTURE */}
            {activeTab === 'database' && (
              <div className="space-y-5">
                <div className="glass-panel-glow p-5 rounded-2xl border border-gold/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Database className="w-5 h-5 text-gold" />
                      <h3 className="font-cinzel text-base font-bold text-white">
                        {t(
                          language,
                          'PostgreSQL Database Architecture',
                          'بنية قاعدة البيانات PostgreSQL'
                        )}
                      </h3>
                    </div>
                    <span className="px-3 py-1 rounded-full text-[10px] font-cinzel uppercase bg-amber-500/20 text-amber-300 border border-amber-400/40">
                      {t(language, 'Neon Serverless', 'Neon Serverless')}
                    </span>
                  </div>
                  <p className="text-xs text-champagne/75 leading-relaxed">
                    {t(
                      language,
                      'Production persistence is powered by Neon Serverless PostgreSQL and Vercel /api endpoints with httpOnly session cookies.',
                      'يعتمد التخزين السحابي للإنتاج على قاعدة بيانات Neon PostgreSQL وواجهات /api المؤمنة بجلسات httpOnly.'
                    )}
                  </p>
                </div>

                {/* SQL Schema Ready to Copy */}
                <div className="glass-panel p-5 rounded-2xl border border-gold/25 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-cinzel text-xs uppercase text-gold font-bold">
                      {t(
                        language,
                        'Production SQL Schema (Categories, Bilingual Products & Orders)',
                        'مخطط SQL للإنتاج (الفئات، المنتجات ثنائية اللغة والطلبات)'
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopySql}
                      className="px-3 py-1.5 rounded-lg bg-gold/20 hover:bg-gold text-gold hover:text-burgundy-950 text-xs font-cinzel uppercase flex items-center gap-1.5 transition-colors"
                    >
                      {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>
                        {copiedSql
                          ? t(language, 'Copied!', 'تم النسخ!')
                          : t(language, 'Copy SQL', 'نسخ SQL')}
                      </span>
                    </button>
                  </div>
                  <pre
                    dir="ltr"
                    className="bg-black/70 border border-gold/20 rounded-xl p-4 text-[11px] text-emerald-300/90 overflow-x-auto font-mono leading-relaxed"
                  >
                    {SQL_SCHEMA_SNIPPET}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
