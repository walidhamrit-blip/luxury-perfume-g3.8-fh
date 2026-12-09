import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  ShoppingBag,
  Feather,
  Crown,
  Key,
  CheckCircle2,
  ArrowRight,
  Eye,
} from 'lucide-react';
import {
  MuskFragrance,
  CollectionItem,
  CartItem,
  PurchasableItem,
  isMuskFragrance,
  isCollectorSet,
} from './types';
import { ASSETS, COLLECTOR_CAROUSEL_SET } from './data/perfumes';
import { luxuryAudio } from './services/audio';
import { StoreProvider, useStore } from './context/StoreContext';
import { getMuskDisplay, t, tAlt } from './utils/i18n';

// Modular Components
import { GoldenDustCanvas } from './components/GoldenDustCanvas';
import { PerfumeBottleVisual } from './components/PerfumeBottleVisual';
import { KeyholePortal } from './components/KeyholePortal';
import { CircularCarousel } from './components/CircularCarousel';
import { OlfactoryPyramid } from './components/OlfactoryPyramid';
import { LayeringRitual } from './components/LayeringRitual';
import { ProductCatalog } from './components/ProductCatalog';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { EngravingModal } from './components/EngravingModal';
import { FragranceQuiz } from './components/FragranceQuiz';
import { DiscoveryModal } from './components/DiscoveryModal';
import { QuickViewModal } from './components/QuickViewModal';
import { PrivateConciergeModal } from './components/PrivateConciergeModal';
const AdminRouteView = React.lazy(() => import('./components/AdminRouteView'));
import { WhatsAppProductButton } from './components/WhatsAppProductButton';

const PORTAL_SESSION_KEY = 'ldm_portal_unlocked_v1';

const BoutiqueShell: React.FC = () => {
  const { language, musks, formatPrice } = useStore();

  // Global App States — portal persisted in sessionStorage
  const [portalUnlocked, setPortalUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(PORTAL_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [selectedMuskId, setSelectedMuskId] = useState<string>(musks[0]?.id || 'grenade');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const selectedMusk = musks.find((m) => m.id === selectedMuskId) || musks[0];
  const heroDisp = getMuskDisplay(selectedMusk, language);

  // Cart & Drawers
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  // Modals
  const [engravingMusk, setEngravingMusk] = useState<MuskFragrance | null>(null);
  const [isQuizOpen, setIsQuizOpen] = useState<boolean>(false);
  const [isDiscoveryModalOpen, setIsDiscoveryModalOpen] = useState<boolean>(false);
  const [quickViewItem, setQuickViewItem] = useState<MuskFragrance | CollectionItem | null>(null);
  const [isConciergeOpen, setIsConciergeOpen] = useState<boolean>(false);

  const isAdminPath =
    typeof window !== 'undefined' &&
    (window.location.pathname === '/admin' || window.location.pathname.startsWith('/admin/'));

  // Toggle Sound State
  const handleToggleSound = () => {
    const newState = !soundEnabled;
    setSoundEnabled(newState);
    luxuryAudio.setMuted(!newState);
    if (newState) {
      luxuryAudio.playChime(1.0);
    }
  };

  const getCartQtyForId = (id: string): number =>
    cart.filter((c) => c.id === id).reduce((sum, c) => sum + c.quantity, 0);

  // Add Item to Cart with strict stock check
  const handleAddToCart = (
    item: PurchasableItem,
    engravingText: string = '',
    ribbonColor: string = ''
  ) => {
    const availableStock = item.stock ?? 20;
    const currentQty = getCartQtyForId(item.id);
    if (availableStock <= 0 || currentQty >= availableStock) {
      return;
    }

    luxuryAudio.playSpray();

    const isCollector = isCollectorSet(item);
    const isMusk = isMuskFragrance(item);

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (line) =>
          line.id === item.id &&
          (line.engraving || '') === engravingText &&
          (line.ribbonColor || '') === ribbonColor
      );

      if (existingIndex !== -1) {
        const existing = prev[existingIndex];
        if (existing.quantity >= availableStock) return prev;
        const next = [...prev];
        next[existingIndex] = {
          ...existing,
          quantity: Math.min(availableStock, existing.quantity + 1),
          maxStock: availableStock,
        };
        return next;
      }

      const newItem: CartItem = {
        cartId: Date.now() + Math.random(),
        id: item.id,
        name: item.name,
        nameEn: item.nameEn,
        price: item.price,
        quantity: 1,
        maxStock: availableStock,
        volume: item.volume,
        image: item.image,
        colorHex: isMusk ? item.colorHex : undefined,
        arabicName: item.arabicName,
        engraving: engravingText,
        ribbonColor: ribbonColor,
        isCollectorSet: isCollector,
      };

      return [...prev, newItem];
    });

    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (cartId: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((line) => {
          if (line.cartId !== cartId) return line;
          const max = line.maxStock ?? 20;
          const totalOtherSameProduct = prev
            .filter((other) => other.id === line.id && other.cartId !== cartId)
            .reduce((s, o) => s + o.quantity, 0);
          const maxAllowedForLine = Math.max(0, max - totalOtherSameProduct);
          const nextQty = Math.min(maxAllowedForLine, line.quantity + delta);
          return { ...line, quantity: nextQty };
        })
        .filter((line) => line.quantity > 0)
    );
  };

  const handleRemoveFromCart = (cartId: number) => {
    setCart((prev) => prev.filter((item) => item.cartId !== cartId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleUnlockPortal = () => {
    setPortalUnlocked(true);
    try {
      sessionStorage.setItem(PORTAL_SESSION_KEY, '1');
    } catch {
      // ignore
    }
  };

  const handleLockPortal = () => {
    luxuryAudio.playChime(0.8);
    setPortalUnlocked(false);
    try {
      sessionStorage.removeItem(PORTAL_SESSION_KEY);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    luxuryAudio.setMuted(!soundEnabled);
  }, [soundEnabled]);

  if (isAdminPath) {
    return (
      <React.Suspense fallback={<div className="min-h-screen bg-[#0d0104]" />}>
        <AdminRouteView />
      </React.Suspense>
    );
  }

  const beautyDepartments = [
    {
      titleEn: 'Couture Makeup',
      titleAr: 'المكياج الفاخر',
      img: ASSETS.makeupLuxe,
      subEn: '24K Velvet Lipsticks & Cushions',
      subAr: 'أحمر شفاه مخملي وبودرة ذهبية',
    },
    {
      titleEn: '24K Cellular Skincare',
      titleAr: 'العناية بالبشرة ٢٤ قيراط',
      img: ASSETS.skincareSerum,
      subEn: 'Gold & Damask Rose Serums',
      subAr: 'سيروم وكريم الذهب والورد',
    },
    {
      titleEn: 'Royal Oud & Attars',
      titleAr: 'دهن العود الملكي المعتق',
      img: ASSETS.oudAttar,
      subEn: '18-Year Aged Pure Oils',
      subAr: 'زيوت عطرية صافية بدون كحول',
    },
    {
      titleEn: 'Hair Mists & Bath Spa',
      titleAr: 'عطور الشعر والحمام الملكي',
      img: ASSETS.hairMist,
      subEn: 'Silk Argan & Hammam Rituals',
      subAr: 'معطرات الشعر بالحرير والأرغان',
    },
  ];

  const totalCartUnits = cart.reduce((sum, item) => sum + item.quantity, 0);
  const heroSoldOut = (selectedMusk.stock ?? 20) <= 0;
  const heroStockLimit = !heroSoldOut && getCartQtyForId(selectedMusk.id) >= (selectedMusk.stock ?? 20);
  const collectorSoldOut = COLLECTOR_CAROUSEL_SET.stock <= 0;

  return (
    <div className="relative min-h-screen text-[#ece3ce] selection:bg-[#d4af37] selection:text-[#0e0205] overflow-x-hidden">
      
      {/* 60 FPS Golden Dust Floating Specks */}
      <GoldenDustCanvas />

      {/* 1. CINEMATIC OPENING EXPERIENCE (THE KEYHOLE PORTAL) */}
      {!portalUnlocked && (
        <KeyholePortal
          onUnlock={handleUnlockPortal}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />
      )}

      {/* 2. STICKY HAUTE PARFUMERIE & BOUTIQUE NAVIGATION */}
      <Navbar
        cartCount={totalCartUnits}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenQuiz={() => setIsQuizOpen(true)}
        onOpenDiscoveryModal={() => setIsDiscoveryModalOpen(true)}
        onOpenConcierge={() => setIsConciergeOpen(true)}
        onLockPortal={handleLockPortal}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
      />

      <main>
        {/* ============================================================ */}
        {/* 3. HERO CINÉMATOGRAPHIQUE & SPECTRE DES 12 MUSCS IBRAQ */}
        {/* ============================================================ */}
        <section
          id="musk-zodiac"
          className="relative pt-10 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden min-h-[88vh] flex items-center"
        >
          {/* Dynamic background color glow synced with the selected fragrance */}
          <div
            className="absolute -top-36 left-1/2 -translate-x-1/2 w-[850px] h-[850px] rounded-full blur-[160px] pointer-events-none transition-all duration-1000 opacity-40"
            style={{ backgroundColor: selectedMusk.colorHex }}
          />

          <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-20">
            
            {/* Left Column: Preserved Latin Brand Badge + Dual/EN/AR Titles & Actions */}
            <div className="lg:col-span-5 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel border border-gold/30 text-gold text-xs uppercase tracking-[0.22em] font-cinzel" dir="ltr">
                <Sparkles className="w-3.5 h-3.5 text-gold-light" />
                <span>
                  LA DOLCE MAISON • N° {musks.findIndex((m) => m.id === selectedMusk.id) + 1} / {musks.length}
                </span>
              </div>

              <div>
                {/* In Bilingual & EN: Latin Majesty Title in 1st rank, Arabic clarity right beneath */}
                {language === 'ar' ? (
                  <>
                    <div className="font-cinzel text-xs tracking-[0.25em] text-gold/80 uppercase mb-1" dir="ltr">
                      {selectedMusk.nameEn}
                    </div>
                    <h2 className="font-arabic-ui text-4xl sm:text-5xl font-bold text-white mb-2 leading-tight">
                      {selectedMusk.arabicName}
                    </h2>
                    <p className="font-arabic-ui text-xl text-gold-light/95">
                      {selectedMusk.subTitleAr}
                    </p>
                  </>
                ) : language === 'en' ? (
                  <>
                    <h2 className="font-cinzel text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white mb-2 leading-tight">
                      {selectedMusk.nameEn}
                    </h2>
                    <p className="font-cormorant italic text-2xl text-gold-light/90">
                      {selectedMusk.subTitleEn}
                    </p>
                  </>
                ) : (
                  /* BILINGUAL PRESTIGE DESIGN: Latin 1st rank + Arabic 2nd rank */
                  <>
                    <h2 className="font-cinzel text-4xl sm:text-5xl font-bold tracking-tight text-white mb-1.5 leading-tight">
                      {selectedMusk.nameEn}
                    </h2>
                    <div className="font-amiri text-2xl sm:text-3xl text-gold-light font-bold tracking-wide mb-1">
                      {selectedMusk.arabicName}
                    </div>
                    <p className="font-cormorant italic text-xl text-gold-light/85">
                      {selectedMusk.subTitleEn} <span className="text-gold/50 mx-1">•</span>{' '}
                      <span className="font-arabic-ui not-italic text-sm text-champagne/85">
                        {selectedMusk.subTitleAr}
                      </span>
                    </p>
                  </>
                )}
              </div>

              <p className="font-cormorant italic text-base sm:text-lg text-champagne/85 border-l-2 border-gold/60 pl-4 py-1">
                {heroDisp.poeticVerse}
              </p>

              <div className="space-y-1.5">
                <p className="text-champagne/85 text-sm leading-relaxed font-light">
                  {heroDisp.description}
                </p>
                {language === 'bilingual' && heroDisp.secondaryDescription && (
                  <p dir="rtl" className="font-arabic-ui text-xs text-champagne/70 leading-relaxed">
                    {heroDisp.secondaryDescription}
                  </p>
                )}
              </div>

              {/* Olfactory Snapshot Badges */}
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <div className="glass-panel p-2.5 rounded-2xl border border-gold/20 text-center">
                  <div className="text-[10px] uppercase font-cinzel text-gold tracking-wider mb-0.5">
                    {language === 'ar' ? 'العائلة' : 'Family'}
                  </div>
                  <div className="text-xs text-white font-medium truncate">
                    {heroDisp.family}
                  </div>
                </div>
                <div className="glass-panel p-2.5 rounded-2xl border border-gold/20 text-center">
                  <div className="text-[10px] uppercase font-cinzel text-gold tracking-wider mb-0.5">
                    {language === 'ar' ? 'الثبات' : 'Longevity'}
                  </div>
                  <div className="text-xs text-white font-medium">18h — 24h</div>
                </div>
                <div className="glass-panel p-2.5 rounded-2xl border border-gold/20 text-center">
                  <div className="text-[10px] uppercase font-cinzel text-gold tracking-wider mb-0.5">
                    {language === 'ar' ? 'التركيز' : 'Extrait'}
                  </div>
                  <div className="text-xs text-white font-medium truncate">
                    {heroDisp.concentration}
                  </div>
                </div>
              </div>

              {/* Price, Add to Bag, Engraving & Direct WhatsApp */}
              <div className="pt-3 space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <div>
                    <div className="text-3xl sm:text-4xl font-cinzel font-bold text-gold-emboss">
                      {formatPrice(selectedMusk.price)}
                    </div>
                    <span className="text-[11px] text-champagne/60 tracking-wider uppercase font-light">
                      {heroDisp.volume}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={heroSoldOut || heroStockLimit}
                    onClick={() => handleAddToCart(selectedMusk)}
                    className="flex-1 min-w-[180px] py-3.5 px-5 rounded-full bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs uppercase tracking-[0.2em] font-bold shadow-[0_10px_30px_rgba(212,175,55,0.35)] hover:shadow-[0_15px_40px_rgba(212,175,55,0.55)] transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2 disabled:opacity-40 disabled:pointer-events-none"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      {heroSoldOut
                        ? language === 'ar'
                          ? 'نفدت الكمية'
                          : 'Sold Out'
                        : heroStockLimit
                        ? language === 'ar'
                          ? 'الحد الأقصى'
                          : 'Max Stock'
                        : language === 'ar'
                        ? 'أضف إلى الحقيبة'
                        : language === 'en'
                        ? 'Acquire Flacon'
                        : 'Acquire • أضف للحقيبة'}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={heroSoldOut}
                    aria-label={t(
                      language,
                      'Customize with 24K gold engraving',
                      'تخصيص الزجاجة بالنقش الذهبي عيار ٢٤'
                    )}
                    onClick={() => setEngravingMusk(selectedMusk)}
                    className="p-3.5 rounded-full glass-panel-glow border border-gold/40 text-gold hover:border-gold hover:text-white transition-all shadow-md disabled:opacity-40 disabled:pointer-events-none"
                    title="24K Gold Engraving"
                  >
                    <Feather className="w-4 h-4" />
                  </button>
                </div>

                {/* Hero WhatsApp Instant Order */}
                <WhatsAppProductButton
                  productName={selectedMusk.nameEn}
                  arabicName={selectedMusk.arabicName}
                  price={selectedMusk.price}
                  volume={selectedMusk.volume}
                  outOfStock={heroSoldOut}
                  variant="hero"
                  className="w-full"
                />
              </div>
            </div>

            {/* Center Column: Flacon on Florentine Marble Pedestal */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center relative select-none">
              <PerfumeBottleVisual musk={selectedMusk} isHero={true} />

              <div className="w-60 h-8 bg-gradient-to-r from-gold/20 via-gold/55 to-gold/20 rounded-full blur-[2px] border-t border-gold/70 mt-[-15px] shadow-[0_20px_35px_rgba(0,0,0,0.9)]" />
              <div className="text-[11px] font-cinzel uppercase text-gold/80 tracking-[0.25em] mt-3 flex items-center gap-2" dir="ltr">
                <span className="w-6 h-[1px] bg-gold/40" />
                <span>LA DOLCE MAISON • IBRAQ</span>
                <span className="w-6 h-[1px] bg-gold/40" />
              </div>
            </div>

            {/* Right Column: Palette of 12 Swatches & Discovery Set Teaser */}
            <div className="lg:col-span-3 space-y-5">
              <div className="flex items-center justify-between border-b border-gold/20 pb-3">
                <h3 className="font-cinzel text-xs uppercase tracking-[0.18em] text-gold font-bold">
                  {language === 'ar' ? 'ألوان المسك الـ ١٢' : '12 Musk Shades'}
                </h3>
                <button
                  onClick={() => setIsDiscoveryModalOpen(true)}
                  className="text-[10px] font-cinzel text-champagne/70 hover:text-gold uppercase tracking-wider flex items-center gap-1"
                >
                  <span>{language === 'ar' ? 'الصندوق الكامل' : 'Full Set'}</span>
                  <Eye className="w-3 h-3" />
                </button>
              </div>

              {/* 4x3 Interactive Palette Swatches */}
              <div className="grid grid-cols-4 gap-2.5">
                {musks.map((musk, index) => {
                  const isCurrent = musk.id === selectedMusk.id;
                  return (
                    <button
                      key={musk.id}
                      type="button"
                      aria-label={tAlt(language, musk.nameEn, musk.arabicName)}
                      onClick={() => {
                        luxuryAudio.playChime(1 + (index % 4) * 0.1);
                        setSelectedMuskId(musk.id);
                      }}
                      className={`group relative p-2 rounded-xl transition-all duration-300 flex flex-col items-center justify-center border ${
                        isCurrent
                          ? 'border-gold bg-gold/20 shadow-[0_0_18px_rgba(212,175,55,0.5)] scale-105'
                          : 'border-white/10 hover:border-gold/50 bg-burgundy-900/40'
                      }`}
                    >
                      <div
                        className="w-7 h-9 rounded-md shadow-md border border-white/25 transition-transform group-hover:scale-110 flex items-center justify-center relative overflow-hidden"
                        style={{ backgroundColor: musk.colorHex }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-white/40" />
                        <span className="font-amiri text-[10px] text-white font-bold relative z-10">
                          {index + 1}
                        </span>
                      </div>

                      <span className="text-[9px] font-cinzel uppercase text-champagne/80 tracking-tighter mt-1 text-center truncate w-full">
                        {musk.nameEn.replace(' Musk', '').split(' ').slice(-1)[0]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Coffret Cercle Céleste Preview Card */}
              <div className="glass-panel-glow p-4 rounded-2xl border border-gold/30 mt-4 relative overflow-hidden">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-full overflow-hidden border border-gold/50 flex-shrink-0 bg-burgundy-950">
                    <img
                      src={ASSETS.carousel}
                      alt={tAlt(
                        language,
                        'IBRAQ 12-Flacon Celestial Coffret',
                        'صندوق عطور المسك الـ ١٢ إبراق'
                      )}
                      width={800}
                      height={800}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover animate-spin-slow"
                    />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-cinzel text-xs uppercase text-gold font-bold">
                      {language === 'ar' ? 'الصندوق الفلكي ١٢ عطراً' : 'Celestial 12-Set'}
                    </h4>
                    <p className="text-[11px] text-champagne/70 font-light">
                      {language === 'ar'
                        ? 'المنصة الدائرية الكاملة بـ ١٢ زجاجة ٢٥ مل'
                        : 'Complete rotating coffret with 12 x 25 ml elixirs.'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsDiscoveryModalOpen(true)}
                  className="mt-3 w-full py-2 bg-gold/20 hover:bg-gold/30 border border-gold/50 text-gold text-xs font-cinzel uppercase tracking-widest rounded-xl transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>
                    {language === 'ar'
                      ? `استكشف الصندوق — ${formatPrice(COLLECTOR_CAROUSEL_SET.price)}`
                      : `Explore Set — ${formatPrice(COLLECTOR_CAROUSEL_SET.price)}`}
                  </span>
                  <Eye className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>

          </div>
        </section>

        {/* ============================================================ */}
        {/* 3B. NEW LUXURY BEAUTY & PERFUMERY DEPARTMENTS SHOWCASE STRIP */}
        {/* ============================================================ */}
        <section className="py-16 border-t border-gold/20 bg-black/35 relative z-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
              <div>
                <span className="font-cinzel text-xs uppercase tracking-[0.22em] text-gold block mb-1" dir="ltr">
                  LA DOLCE MAISON — HAUTE BEAUTÉ & PARFUMERIE
                </span>
                <h2 className="font-cinzel text-2xl sm:text-3xl font-bold text-white">
                  {language === 'ar'
                    ? 'أقسام الجمال والعطور الملكية المتكاملة'
                    : 'Explore Our Luxury Perfumery & Beauty Universes'}
                </h2>
              </div>
              <a
                href="#catalogue"
                className="text-xs font-cinzel uppercase tracking-widest text-gold hover:text-gold-light flex items-center gap-1.5"
              >
                <span>
                  {language === 'ar' ? 'تصفح جميع المنتجات ←' : 'View Full Boutique Catalog →'}
                </span>
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {beautyDepartments.map((dept, i) => (
                <a
                  key={i}
                  href="#catalogue"
                  className="group relative h-64 rounded-3xl overflow-hidden border border-gold/30 hover:border-gold shadow-xl transition-all duration-500 hover:-translate-y-1"
                >
                  <img
                    src={dept.img}
                    alt={tAlt(
                      language,
                      `${dept.titleEn} — LA DOLCE MAISON`,
                      `${dept.titleAr} — LA DOLCE MAISON`
                    )}
                    width={1408}
                    height={768}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0e0205] via-[#0e0205]/45 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="font-cinzel text-sm font-bold text-white group-hover:text-gold transition-colors">
                      {language === 'ar' ? dept.titleAr : dept.titleEn}
                    </h3>
                    {language === 'bilingual' && (
                      <div className="font-arabic-ui text-xs text-gold-light font-semibold">
                        {dept.titleAr}
                      </div>
                    )}
                    <p className="text-[11px] text-champagne/75 font-light mt-0.5">
                      {language === 'ar' ? dept.subAr : dept.subEn}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 4. COMPLETE BOUTIQUE CATALOG (MOVED HIGH FOR IMMEDIATE SHOPPING) */}
        {/* ============================================================ */}
        <ProductCatalog
          onSelectMusk={(musk) => setSelectedMuskId(musk.id)}
          onAddToCart={(item) => handleAddToCart(item)}
          onOpenEngravingModal={(musk) => setEngravingMusk(musk)}
          onQuickView={(item) => setQuickViewItem(item)}
          getCartQtyForId={getCartQtyForId}
        />

        {/* ============================================================ */}
        {/* 5. CARROUSEL CIRCULAIRE INTERACTIF DES 12 MUSCS (ASTROLABE) */}
        {/* ============================================================ */}
        <CircularCarousel
          selectedMusk={selectedMusk}
          onSelectMusk={(musk) => setSelectedMuskId(musk.id)}
          onAddToCart={(musk) => handleAddToCart(musk)}
          onOpenDiscoveryModal={() => setIsDiscoveryModalOpen(true)}
          onOpenEngravingModal={(musk) => setEngravingMusk(musk)}
        />

        {/* ============================================================ */}
        {/* 6. LE PLATEAU ROYAL : ZOOM SUR LE COFFRET 12 ESSENCES */}
        {/* ============================================================ */}
        <section id="discovery-set" className="py-24 bg-burgundy-texture border-b border-gold/20 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              
              <div className="lg:col-span-6 flex justify-center">
                <div
                  className="relative group cursor-pointer"
                  onClick={() => setIsDiscoveryModalOpen(true)}
                >
                  <div className="absolute -inset-6 bg-gold/20 rounded-full blur-2xl group-hover:bg-gold/35 transition-all duration-700" />
                  <div className="relative z-10 w-72 sm:w-88 md:w-[440px] aspect-square rounded-full p-2.5 bg-gradient-to-tr from-gold/50 via-gold-light/20 to-gold/60 shadow-[0_20px_60px_rgba(0,0,0,0.95)]">
                    <img
                      src={ASSETS.carousel}
                      alt={tAlt(
                        language,
                        'The Celestial IBRAQ Circle 12-Flacon Coffret',
                        'المجموعة الفلكية الكاملة إبراق ١٢ عطراً'
                      )}
                      width={800}
                      height={800}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain rounded-full group-hover:rotate-6 transition-transform duration-1000"
                    />
                  </div>
                  <div className="absolute bottom-4 right-4 bg-burgundy-950/90 border border-gold px-4 py-2 rounded-full font-cinzel text-xs text-gold uppercase tracking-widest shadow-xl flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-gold-light" />
                    <span>Signature Collector</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-5">
                <div className="inline-flex items-center gap-2 text-xs font-cinzel uppercase text-gold tracking-[0.22em]" dir="ltr">
                  <Crown className="w-4 h-4 text-gold-light" />
                  <span>LA DOLCE MAISON — NUMBERED COLLECTOR</span>
                </div>

                <h2 className="font-cinzel text-3xl sm:text-5xl font-bold text-white tracking-wide">
                  {language === 'ar'
                    ? COLLECTOR_CAROUSEL_SET.arabicName
                    : COLLECTOR_CAROUSEL_SET.nameEn}
                </h2>

                {language === 'bilingual' && (
                  <div className="font-arabic-ui text-xl text-gold-light font-semibold">
                    {COLLECTOR_CAROUSEL_SET.arabicName}
                  </div>
                )}

                <p className="text-champagne/80 text-sm leading-relaxed font-light">
                  {language === 'ar'
                    ? COLLECTOR_CAROUSEL_SET.descriptionAr
                    : COLLECTOR_CAROUSEL_SET.descriptionEn}
                </p>

                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center gap-3 text-xs text-champagne/90">
                    <CheckCircle2 className="w-4 h-4 text-gold flex-shrink-0" />
                    <span>
                      {language === 'ar'
                        ? '١٢ زجاجة عطر بحجم ٢٥ مل (إجمالي ٣٠٠ مل من الإكسير النقي)'
                        : '12 individual 25 ml crystal flacons (300 ml total pure elixir)'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-champagne/90">
                    <CheckCircle2 className="w-4 h-4 text-gold flex-shrink-0" />
                    <span>
                      {language === 'ar'
                        ? 'منصة عرض دائرية دوارة من السيراميك الأبيض والنحاس المذهب'
                        : 'Artisanal rotating display stand in white alabaster ceramic & brass'}
                    </span>
                  </div>
                </div>

                <div className="pt-4 space-y-3 max-w-md">
                  <div className="flex items-center gap-6">
                    <div>
                      <div className="text-3xl sm:text-4xl font-cinzel font-bold text-gold-emboss">
                        {formatPrice(COLLECTOR_CAROUSEL_SET.price)}
                      </div>
                      <span className="text-[11px] text-champagne/60 tracking-wider uppercase font-light">
                        VIP Insured Delivery
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={
                        collectorSoldOut ||
                        getCartQtyForId(COLLECTOR_CAROUSEL_SET.id) >= COLLECTOR_CAROUSEL_SET.stock
                      }
                      onClick={() => handleAddToCart(COLLECTOR_CAROUSEL_SET)}
                      className="flex-1 px-6 py-4 bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-[0.18em] rounded-full hover:scale-105 transition-all shadow-lg shadow-gold/20 flex items-center justify-center gap-2 disabled:opacity-40 disabled:pointer-events-none"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>
                        {collectorSoldOut
                          ? language === 'ar'
                            ? 'نفدت الكمية'
                            : 'Sold Out'
                          : language === 'ar'
                          ? 'اطلب الصندوق'
                          : 'Order Coffret'}
                      </span>
                    </button>
                  </div>

                  <WhatsAppProductButton
                    productName={COLLECTOR_CAROUSEL_SET.nameEn}
                    arabicName={COLLECTOR_CAROUSEL_SET.arabicName}
                    price={COLLECTOR_CAROUSEL_SET.price}
                    volume={COLLECTOR_CAROUSEL_SET.volume}
                    outOfStock={collectorSoldOut}
                    variant="hero"
                    className="w-full"
                  />
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 7. PYRAMIDE OLFACTIVE INTERACTIVE */}
        {/* ============================================================ */}
        <OlfactoryPyramid musk={selectedMusk} />

        {/* ============================================================ */}
        {/* 8. LE RITUEL DE LAYERING IMPÉRIAL */}
        {/* ============================================================ */}
        <LayeringRitual
          currentMusk={selectedMusk}
          onSelectMusk={(musk) => setSelectedMuskId(musk.id)}
          onAddToCart={(musk) => handleAddToCart(musk)}
        />

        {/* ============================================================ */}
        {/* 9. L'HISTOIRE DU SANCTUAIRE : LE TROU DE SERRURE EN BRONZE */}
        {/* ============================================================ */}
        <section className="py-24 relative overflow-hidden bg-burgundy-texture border-t border-gold/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              
              <div className="lg:col-span-5 flex justify-center">
                <div className="relative group">
                  <div className="absolute -inset-4 bg-gold/20 rounded-3xl blur-xl" />
                  <div className="relative z-10 w-64 sm:w-72 h-96 sm:h-[430px] rounded-3xl overflow-hidden border-2 border-gold/40 shadow-2xl">
                    <img
                      src={ASSETS.keyholeShield}
                      alt={tAlt(
                        language,
                        'LA DOLCE MAISON Florentine Keyhole Emblem',
                        'شعار المفتاح الذهبي الفلورنسي لدار LA DOLCE MAISON'
                      )}
                      width={1050}
                      height={700}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-burgundy-950 via-transparent to-transparent opacity-60" />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 text-xs font-cinzel uppercase text-gold tracking-widest font-bold" dir="ltr">
                  <Key className="w-4 h-4" />
                  <span>LA DOLCE MAISON — HERITAGE SINCE 1888</span>
                </div>
                <h2 className="font-cinzel text-3xl sm:text-5xl font-bold text-white">
                  {language === 'ar'
                    ? 'سرّ شعار المفتاح الفلورنسي الذهبي'
                    : 'The Secret of the Florentine Golden Keyhole'}
                </h2>
                {language === 'bilingual' && (
                  <p className="font-arabic-ui text-lg text-gold-light font-semibold">
                    إرث يجمع بين أسرار العطور الشرقية وفنون عصر النهضة الإيطالي
                  </p>
                )}
                <p className="text-champagne/80 text-sm leading-relaxed font-light">
                  {language === 'ar'
                    ? 'يرمز شعار ثقب المفتاح البرونزي المذهب إلى الخصوصية الملكية لدار LA DOLCE MAISON، حيث تُعتّق أثمن خلاصات المسك والعود وتُصاغ مستحضرات التجميل بالذهب عيار ٢٤ قيراط.'
                    : 'Since 1888, our ornate bronze keyhole emblem has guarded LA DOLCE MAISON’s slow-macerated royal musks, aged Eastern oud attars, and 24K gold-infused beauty rituals.'}
                </p>

                <div className="pt-2">
                  <button
                    onClick={() => setIsConciergeOpen(true)}
                    className="px-6 py-3 rounded-full border border-gold text-gold hover:bg-gold hover:text-burgundy-950 transition-all font-cinzel text-xs uppercase tracking-widest inline-flex items-center gap-2"
                  >
                    <span>
                      {language === 'ar'
                        ? 'احجز استشارة خاصة في الصالون الملكي'
                        : 'Book a Private VIP Consultation'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

            </div>
          </div>
        </section>
      </main>

      {/* 10. PIED DE PAGE IMPÉRIAL */}
      <Footer />

      {/* ============================================================ */}
      {/* 11. MODALS, CART & FULL STORE ADMIN SUITE */}
      {/* ============================================================ */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={handleClearCart}
      />

      <EngravingModal
        musk={engravingMusk}
        isOpen={!!engravingMusk}
        onClose={() => setEngravingMusk(null)}
        onConfirmEngraving={(musk, text, ribbon) => {
          handleAddToCart(musk, text, ribbon);
        }}
      />

      <FragranceQuiz
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
        onSelectResult={(musk) => {
          setSelectedMuskId(musk.id);
          const heroElem = document.getElementById('musk-zodiac');
          if (heroElem) heroElem.scrollIntoView({ behavior: 'smooth' });
        }}
        onAddToCart={(musk) => handleAddToCart(musk)}
      />

      <DiscoveryModal
        isOpen={isDiscoveryModalOpen}
        onClose={() => setIsDiscoveryModalOpen(false)}
        onAddToCart={(item) => handleAddToCart(item)}
        cartQtyForSet={getCartQtyForId(COLLECTOR_CAROUSEL_SET.id)}
      />

      <QuickViewModal
        item={quickViewItem}
        isOpen={!!quickViewItem}
        onClose={() => setQuickViewItem(null)}
        onAddToCart={(item) => handleAddToCart(item)}
        onOpenEngravingModal={(musk) => setEngravingMusk(musk)}
        cartQtyForItem={quickViewItem ? getCartQtyForId(quickViewItem.id) : 0}
      />

      <PrivateConciergeModal
        isOpen={isConciergeOpen}
        onClose={() => setIsConciergeOpen(false)}
      />

    </div>
  );
};

export const App: React.FC = () => {
  return (
    <StoreProvider>
      <BoutiqueShell />
    </StoreProvider>
  );
};

export default App;
