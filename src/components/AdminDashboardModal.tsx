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
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BeautyCategorySlug, CollectionItem, CurrencyCode, MuskFragrance } from '../types';
import { ASSETS } from '../data/perfumes';
import { luxuryAudio } from '../services/audio';

interface AdminDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORY_OPTIONS: { id: BeautyCategorySlug; labelEn: string; labelAr: string; defaultImg: string }[] = [
  { id: 'haute-parfumerie', labelEn: 'Haute Parfumerie & Extraits', labelAr: 'العطور الملكية المركزة', defaultImg: ASSETS.extraitFlacon },
  { id: 'oud-attars', labelEn: 'Royal Oud & Pure Attars', labelAr: 'العود الملكي ودهن العطر الصافي', defaultImg: ASSETS.oudAttar },
  { id: 'maquillage', labelEn: 'Haute Couture Makeup', labelAr: 'المكياج الفاخر ومستحضرات التجميل', defaultImg: ASSETS.makeupLuxe },
  { id: 'skincare', labelEn: 'Royal Skincare & 24K Serums', labelAr: 'العناية الفائقة بالبشرة وسيروم الذهب', defaultImg: ASSETS.skincareSerum },
  { id: 'cheveux', labelEn: 'Hair Mists & Silk Elixirs', labelAr: 'عطور الشعر وإكسير الحرير والأرغان', defaultImg: ASSETS.hairMist },
  { id: 'bain-corps', labelEn: 'Bath & Royal Body Rituals', labelAr: 'طقوس الاستحمام والعناية بالجسم', defaultImg: ASSETS.bathRitual },
  { id: 'maison', labelEn: 'Home Fragrance & Bakhoor', labelAr: 'عطور المنزل والبخور والشموع', defaultImg: ASSETS.artMaison },
  { id: 'coffrets', labelEn: 'VIP Gift & Bridal Coffrets', labelAr: 'صناديق الهدايا الملكية والعرائس', defaultImg: ASSETS.giftCoffret },
];

const PRESET_IMAGES = [
  { label: 'Couture Lipstick & Cushion', url: ASSETS.makeupLuxe },
  { label: 'Imperial Gold Palette', url: ASSETS.eyeshadowPalette },
  { label: '24K Cellular Serum & Cream', url: ASSETS.skincareSerum },
  { label: 'Silk Hair Mist & Argan', url: ASSETS.hairMist },
  { label: 'Royal Oud Crystal Attar', url: ASSETS.oudAttar },
  { label: 'VIP Velvet Gift Trunk', url: ASSETS.giftCoffret },
  { label: 'Hammam Bath Ritual Set', url: ASSETS.bathRitual },
  { label: 'Keyhole Extrait Flacon', url: ASSETS.extraitFlacon },
  { label: 'Candle & Bakhoor Ritual', url: ASSETS.artMaison },
];

const SQL_SCHEMA_SNIPPET = `-- LA DOLCE MAISON — Production PostgreSQL / Supabase Schema
CREATE TABLE categories (
  id TEXT PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  sort_order INT DEFAULT 0
);

CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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

  // Product Form State (Create / Edit)
  const [editingItem, setEditingItem] = useState<CollectionItem | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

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

  return (
    <div
      dir="ltr"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl p-2 sm:p-5 overflow-hidden"
    >
      <div className="w-full max-w-6xl h-[92vh] rounded-3xl bg-[#120206] border border-gold/45 shadow-[0_0_80px_rgba(212,175,55,0.25)] flex flex-col overflow-hidden">
        
        {/* Top Admin Header */}
        <div className="px-6 py-4 border-b border-gold/25 bg-burgundy-950/90 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gold/20 border border-gold/50 flex items-center justify-center text-gold">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-cinzel text-base sm:text-lg font-bold text-gold-emboss tracking-[0.18em] uppercase">
                  LA DOLCE MAISON — Admin Suite
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-cinzel uppercase bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                  v1.0 Boutique Ready
                </span>
              </div>
              <p className="text-[11px] text-champagne/65">
                Panneau de gestion complet (Catalogue Beauté & Parfums, Commandes WhatsApp, Langues & Préparation Base de Données)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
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
              { id: 'overview', label: 'Vue d’ensemble', sub: 'KPIs & Activité', icon: TrendingUp },
              { id: 'products', label: 'Beauté & Collections', sub: `${collections.length} articles`, icon: Package },
              { id: 'musks', label: 'Les 12 Muscs IBRAQ', sub: 'Prix & Stock', icon: Layers },
              { id: 'orders', label: 'Commandes & WhatsApp', sub: `${orders.length} reçues`, icon: ShoppingBag },
              { id: 'settings', label: 'Boutique & WhatsApp', sub: 'Langues & Numéro', icon: SettingsIcon },
              { id: 'database', label: 'Base de Données (SQL)', sub: 'Prêt à connecter', icon: Database },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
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
                onClick={resetStoreDemoData}
                className="w-full py-2 px-3 rounded-xl border border-rose-500/30 text-rose-300/80 hover:bg-rose-950/50 text-[11px] flex items-center justify-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Réinitialiser Démo</span>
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
                      Chiffre d’Affaires Simulé
                    </div>
                    <div className="font-cinzel text-2xl font-bold text-gold-emboss mt-1">
                      {totalRevenue} {settings.currencySymbol}
                    </div>
                    <div className="text-[11px] text-emerald-400 mt-1">+18% cette semaine</div>
                  </div>

                  <div className="glass-panel p-4 rounded-2xl border border-gold/30">
                    <div className="text-[10px] font-cinzel uppercase text-gold tracking-widest">
                      Catalogue Total Actif
                    </div>
                    <div className="font-cinzel text-2xl font-bold text-white mt-1">
                      {totalCatalogCount} Produits
                    </div>
                    <div className="text-[11px] text-champagne/60 mt-1">
                      9 Rayons Parfumerie & Beauté
                    </div>
                  </div>

                  <div className="glass-panel p-4 rounded-2xl border border-emerald-500/35">
                    <div className="text-[10px] font-cinzel uppercase text-emerald-400 tracking-widest">
                      Leads & Commandes WhatsApp
                    </div>
                    <div className="font-cinzel text-2xl font-bold text-emerald-300 mt-1">
                      {whatsappOrdersCount} Directs
                    </div>
                    <div className="text-[11px] text-champagne/60 mt-1">
                      Connecté au +{settings.whatsappNumber}
                    </div>
                  </div>

                  <div className="glass-panel p-4 rounded-2xl border border-gold/30">
                    <div className="text-[10px] font-cinzel uppercase text-gold tracking-widest">
                      État Base de Données
                    </div>
                    <div className="font-cinzel text-sm font-bold text-amber-300 mt-1.5 uppercase">
                      {settings.dbConnectionMode === 'local_sandbox'
                        ? 'Sandbox Local Actif'
                        : 'Prêt Production SQL'}
                    </div>
                    <div className="text-[11px] text-champagne/60 mt-1">
                      Liaison DB prête après accord client
                    </div>
                  </div>
                </div>

                {/* Quick Language Mode Tester right inside Admin */}
                <div className="glass-panel-glow p-5 rounded-2xl border border-gold/35">
                  <h3 className="font-cinzel text-sm uppercase tracking-widest text-gold font-bold mb-2">
                    Aperçu En Direct des 3 Modes Linguistiques (Nom « LA DOLCE MAISON » préservé en Latin)
                  </h3>
                  <p className="text-xs text-champagne/75 mb-4">
                    Basculez instantanément pour présenter au client l'impact visuel de chaque mode sur la boutique :
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      {
                        id: 'bilingual',
                        title: '1. Prestige Bilingue (Recommandé)',
                        desc: 'Titres Latins en 1er rang + Arabe explicatif en 2nd rang',
                      },
                      {
                        id: 'en',
                        title: '2. English Editorial',
                        desc: 'Affichage 100% anglais international de luxe',
                      },
                      {
                        id: 'ar',
                        title: '3. Arabe Complet (RTL)',
                        desc: 'Interface arabe intégrale + LA DOLCE MAISON en lettres latines',
                      },
                    ].map((m) => (
                      <button
                        key={m.id}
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
                      Dernières Commandes Boutique & WhatsApp
                    </h3>
                    <button
                      onClick={() => setActiveTab('orders')}
                      className="text-xs text-gold hover:underline font-cinzel"
                    >
                      Voir tout →
                    </button>
                  </div>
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
                            {ord.channel === 'whatsapp' ? 'WhatsApp' : 'Panier Web'}
                          </span>
                          <span className="font-cinzel font-bold text-gold-light">
                            {ord.total} {settings.currencySymbol}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: BEAUTY & PERFUMERY PRODUCTS CRUD */}
            {activeTab === 'products' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-cinzel text-base font-bold text-white">
                      Gestion des Catégories Beauté & Parfumerie ({collections.length} produits)
                    </h3>
                    <p className="text-xs text-champagne/65">
                      Ajoutez, modifiez ou supprimez des articles (Maquillage, Soins 24K, Brumes Cheveux, Oud, Coffrets...). Changements visibles immédiatement en boutique.
                    </p>
                  </div>
                  <button
                    onClick={openCreateForm}
                    className="px-4 py-2.5 rounded-full bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-lg"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Nouvel Article Beauté / Parfum</span>
                  </button>
                </div>

                {/* Add / Edit Product Modal Drawer inline */}
                {showAddForm && (
                  <form
                    onSubmit={handleSaveProduct}
                    className="glass-panel-glow p-5 rounded-2xl border border-gold/50 space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-gold/20 pb-2">
                      <h4 className="font-cinzel text-sm font-bold text-gold uppercase">
                        {editingItem ? 'Modifier le Produit' : 'Ajouter un Nouveau Produit Bilingue'}
                      </h4>
                      <button
                        type="button"
                        onClick={() => setShowAddForm(false)}
                        className="text-xs text-champagne/60 hover:text-white"
                      >
                        Fermer ✕
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="text-[10px] font-cinzel uppercase text-gold block mb-1">
                          Catégorie Beauté *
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
                          Prix ({settings.currencySymbol}) *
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
                          Visuel Haute Résolution
                        </label>
                        <select
                          value={formState.image}
                          onChange={(e) => setFormState({ ...formState, image: e.target.value })}
                          className="w-full bg-burgundy-950 border border-gold/35 rounded-xl px-3 py-2 text-xs text-white"
                        >
                          {PRESET_IMAGES.map((img) => (
                            <option key={img.url} value={img.url}>
                              {img.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-cinzel uppercase text-gold block mb-1">
                          Nom Anglais / Latin (1er rang design) *
                        </label>
                        <input
                          required
                          type="text"
                          placeholder="Ex: Imperial Gold Mascara & Lash Serum"
                          value={formState.nameEn}
                          onChange={(e) => setFormState({ ...formState, nameEn: e.target.value })}
                          className="w-full bg-burgundy-950 border border-gold/35 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-cinzel uppercase text-gold block mb-1">
                          Nom Arabe (Compréhension client) *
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
                          Description (English) *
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
                          Description (العربية) *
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
                        Annuler
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-2 rounded-full bg-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-wider"
                      >
                        {editingItem ? 'Enregistrer les modifications' : 'Publier en Boutique'}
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
                          alt={item.nameEn}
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
                            {item.price} {settings.currencySymbol}
                          </div>
                          <div className="text-[10px] text-champagne/50">
                            Stock: {item.stock ?? 15}
                          </div>
                        </div>

                        <button
                          onClick={() => openEditForm(item)}
                          className="p-2 rounded-xl border border-gold/30 text-gold hover:bg-gold hover:text-burgundy-950 transition-colors"
                          title="Modifier"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => deleteProduct(item.id)}
                          className="p-2 rounded-xl border border-rose-500/30 text-rose-400 hover:bg-rose-950 transition-colors"
                          title="Supprimer"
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
                    Collection Signature des 12 Muscs IBRAQ
                  </h3>
                  <p className="text-xs text-champagne/65">
                    Ajustez les tarifs en direct pour chaque flacon de 100 ml.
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
                        <span className="text-xs font-cinzel text-champagne/70">
                          {settings.currencySymbol}
                        </span>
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
                    Suivi des Commandes Boutique & Demandes WhatsApp ({orders.length})
                  </h3>
                  <p className="text-xs text-champagne/65">
                    Chaque clic sur le bouton WhatsApp d'une carte produit ou validation du panier enregistre la commande ici.
                  </p>
                </div>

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
                            <span>{ord.channel === 'whatsapp' ? 'WhatsApp Direct' : 'Web Checkout'}</span>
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
                            <option value="pending">En attente (Pending)</option>
                            <option value="confirmed">Confirmée</option>
                            <option value="shipped">Expédiée</option>
                            <option value="delivered">Livrée</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex flex-wrap justify-between gap-4 text-xs">
                        <div>
                          <div className="text-white font-semibold">{ord.customerName}</div>
                          <div className="text-champagne/65">{ord.customerPhone} — {ord.customerCity}</div>
                        </div>
                        <div className="space-y-1">
                          {ord.items.map((it, i) => (
                            <div key={i} className="text-champagne/85">
                              • {it.name} {it.arabicName ? `(${it.arabicName})` : ''} —{' '}
                              <span className="text-gold">{it.price} {settings.currencySymbol}</span>
                            </div>
                          ))}
                        </div>
                        <div className="font-cinzel text-base font-bold text-gold-emboss">
                          Total: {ord.total} {settings.currencySymbol}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: BOUTIQUE & WHATSAPP CONFIGURATION */}
            {activeTab === 'settings' && (
              <div className="space-y-5 max-w-2xl">
                <div>
                  <h3 className="font-cinzel text-base font-bold text-white">
                    Paramètres Boutique, Identité & Numéro WhatsApp
                  </h3>
                  <p className="text-xs text-champagne/65">
                    Configurez le numéro WhatsApp lié automatiquement à toutes les cartes produits et au panier.
                  </p>
                </div>

                <div className="glass-panel p-5 rounded-2xl border border-gold/30 space-y-4">
                  <div>
                    <label className="text-[10px] font-cinzel uppercase text-gold block mb-1">
                      Nom Officiel de la Maison (Verrouillé en Lettres Latines)
                    </label>
                    <input
                      disabled
                      value="LA DOLCE MAISON"
                      className="w-full bg-burgundy-950/60 border border-gold/30 rounded-xl px-4 py-2.5 text-sm font-cinzel tracking-[0.25em] text-gold font-bold opacity-80 cursor-not-allowed"
                    />
                    <span className="text-[10px] text-champagne/55 mt-1 block">
                      Préservé en caractères latins dans toutes les langues (EN, AR, Bilingue) pour protéger l'identité visuelle.
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-cinzel uppercase text-emerald-400 block mb-1 font-bold">
                        Numéro WhatsApp Commercial (sans +)
                      </label>
                      <input
                        type="text"
                        value={settings.whatsappNumber}
                        onChange={(e) => updateSettings({ whatsappNumber: e.target.value })}
                        placeholder="e.g. country code + digits"
                        className="w-full bg-burgundy-950 border border-emerald-500/45 rounded-xl px-4 py-2.5 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-cinzel uppercase text-gold block mb-1 font-bold">
                        Devise Affichée (Currency)
                      </label>
                      <select
                        value={settings.currency}
                        onChange={(e) => updateSettings({ currency: e.target.value as CurrencyCode })}
                        className="w-full bg-burgundy-950 border border-gold/40 rounded-xl px-4 py-2.5 text-xs text-white"
                      >
                        <option value="EUR">Euro (EUR — Base 1.0)</option>
                        <option value="USD">US Dollar (USD)</option>
                        <option value="LYD">Dinar Libyen (LYD)</option>
                        <option value="AED">Dirham (AED)</option>
                        <option value="SAR">Riyal (SAR)</option>
                      </select>
                    </div>
                  </div>

                  {/* Editable Exchange Rates */}
                  <div>
                    <label className="text-[10px] font-cinzel uppercase text-gold block mb-1.5 font-bold">
                      Taux de Change (par rapport à 1 EUR de base)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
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
                      Message d’accueil WhatsApp (Arabe)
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
                    <span>Modifications sauvegardées automatiquement et actives sur toutes les cartes produits.</span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: DATABASE ARCHITECTURE (READY FOR CLIENT APPROVAL) */}
            {activeTab === 'database' && (
              <div className="space-y-5">
                <div className="glass-panel-glow p-5 rounded-2xl border border-gold/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Database className="w-5 h-5 text-gold" />
                      <h3 className="font-cinzel text-base font-bold text-white">
                        Architecture Base de Données (Prête pour Liaison Ultérieure)
                      </h3>
                    </div>
                    <span className="px-3 py-1 rounded-full text-[10px] font-cinzel uppercase bg-amber-500/20 text-amber-300 border border-amber-400/40">
                      En attente accord client
                    </span>
                  </div>
                  <p className="text-xs text-champagne/75 leading-relaxed">
                    Actuellement, toutes vos opérations d'administration (ajout de produits beauté, édition des prix, commandes WhatsApp) sont persistées localement pour la démonstration client. Dès validation, basculez le connecteur ci-dessous vers <strong>Supabase PostgreSQL</strong> ou une API REST/Prisma avec le schéma SQL prêt à l'emploi.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div>
                      <label className="text-[10px] font-cinzel uppercase text-gold block mb-1">
                        Mode de Persistance
                      </label>
                      <select
                        value={settings.dbConnectionMode}
                        onChange={(e) =>
                          updateSettings({
                            dbConnectionMode: e.target.value as typeof settings.dbConnectionMode,
                          })
                        }
                        className="w-full bg-burgundy-950 border border-gold/35 rounded-xl px-3 py-2 text-xs text-white"
                      >
                        <option value="local_sandbox">1. Démo Interactive (LocalStorage Persisté)</option>
                        <option value="supabase_ready">2. Supabase PostgreSQL (Après accord client)</option>
                        <option value="postgresql_api">3. Custom Node/PostgreSQL API</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-cinzel uppercase text-gold block mb-1">
                        URL Endpoint / Projet Base de Données
                      </label>
                      <input
                        type="text"
                        value={settings.dbEndpointUrl}
                        onChange={(e) => updateSettings({ dbEndpointUrl: e.target.value })}
                        className="w-full bg-burgundy-950 border border-gold/35 rounded-xl px-3 py-2 text-xs text-champagne"
                      />
                    </div>
                  </div>
                </div>

                {/* SQL Schema Ready to Copy */}
                <div className="glass-panel p-5 rounded-2xl border border-gold/25 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-cinzel text-xs uppercase text-gold font-bold">
                      Schéma SQL Production (Catégories, Produits Bilingues & Commandes WhatsApp)
                    </span>
                    <button
                      onClick={handleCopySql}
                      className="px-3 py-1.5 rounded-lg bg-gold/20 hover:bg-gold text-gold hover:text-burgundy-950 text-xs font-cinzel uppercase flex items-center gap-1.5 transition-colors"
                    >
                      {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedSql ? 'Copié !' : 'Copier le SQL'}</span>
                    </button>
                  </div>
                  <pre className="bg-black/70 border border-gold/20 rounded-xl p-4 text-[11px] text-emerald-300/90 overflow-x-auto font-mono leading-relaxed">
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
