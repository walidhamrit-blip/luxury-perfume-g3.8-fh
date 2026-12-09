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
import { MuskFragrance, CollectionItem, CartItem } from './types';
import { MUSK_COLLECTION, ASSETS, COLLECTOR_CAROUSEL_SET } from './data/perfumes';
import { luxuryAudio } from './services/audio';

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

export const App: React.FC = () => {
  // Global App States
  const [portalUnlocked, setPortalUnlocked] = useState<boolean>(false);
  const [selectedMusk, setSelectedMusk] = useState<MuskFragrance>(MUSK_COLLECTION[0]);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Cart & Drawers
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  // Modals
  const [engravingMusk, setEngravingMusk] = useState<MuskFragrance | null>(null);
  const [isQuizOpen, setIsQuizOpen] = useState<boolean>(false);
  const [isDiscoveryModalOpen, setIsDiscoveryModalOpen] = useState<boolean>(false);
  const [quickViewItem, setQuickViewItem] = useState<MuskFragrance | CollectionItem | null>(null);
  const [isConciergeOpen, setIsConciergeOpen] = useState<boolean>(false);

  // Toggle Sound State
  const handleToggleSound = () => {
    const newState = !soundEnabled;
    setSoundEnabled(newState);
    luxuryAudio.setMuted(!newState);
    if (newState) {
      luxuryAudio.playChime(1.0);
    }
  };

  // Add Item to Cart
  const handleAddToCart = (
    item: MuskFragrance | CollectionItem | typeof COLLECTOR_CAROUSEL_SET,
    engravingText: string = '',
    ribbonColor: string = ''
  ) => {
    luxuryAudio.playSpray();

    const isCollector = 'id' in item && item.id === COLLECTOR_CAROUSEL_SET.id;
    const isMusk = 'arabicName' in item;

    const newItem: CartItem = {
      cartId: Date.now() + Math.random(),
      id: item.id,
      name: item.name,
      price: item.price,
      volume: item.volume,
      image: 'image' in item && item.image ? item.image : undefined,
      colorHex: isMusk ? (item as MuskFragrance).colorHex : undefined,
      arabicName: isMusk ? (item as MuskFragrance).arabicName : undefined,
      engraving: engravingText,
      ribbonColor: ribbonColor,
      isCollectorSet: isCollector,
    };

    setCart((prev) => [...prev, newItem]);
    setIsCartOpen(true);
  };

  const handleRemoveFromCart = (cartId: number) => {
    setCart((prev) => prev.filter((item) => item.cartId !== cartId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  // Keyhole Lock & Unlock
  const handleUnlockPortal = () => {
    setPortalUnlocked(true);
  };

  const handleLockPortal = () => {
    luxuryAudio.playChime(0.8);
    setPortalUnlocked(false);
  };

  // Synchronize audio engine on mount
  useEffect(() => {
    luxuryAudio.setMuted(!soundEnabled);
  }, [soundEnabled]);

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

      {/* 2. STICKY HAUTE PARFUMERIE NAVIGATION */}
      <Navbar
        cartCount={cart.length}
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
          className="relative pt-12 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden min-h-[92vh] flex items-center"
        >
          {/* Dynamic background color glow synced with the selected fragrance */}
          <div
            className="absolute -top-36 left-1/2 -translate-x-1/2 w-[850px] h-[850px] rounded-full blur-[160px] pointer-events-none transition-all duration-1000 opacity-40"
            style={{ backgroundColor: selectedMusk.colorHex }}
          />

          <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-20">
            
            {/* Left Column: Poetry, Titles, Accords & Actions */}
            <div className="lg:col-span-5 text-left space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel border border-gold/30 text-gold text-xs uppercase tracking-[0.25em] font-cinzel">
                <Sparkles className="w-3.5 h-3.5 text-gold-light" />
                <span>
                  Nuance N° {MUSK_COLLECTION.findIndex((m) => m.id === selectedMusk.id) + 1} / 12 —{' '}
                  {selectedMusk.badge}
                </span>
              </div>

              <div>
                <div className="font-amiri text-3xl sm:text-4xl text-gold-light/95 mb-1 font-bold tracking-wider">
                  {selectedMusk.arabicName}
                </div>
                <h2 className="font-cinzel text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white mb-2 leading-tight">
                  {selectedMusk.name}
                </h2>
                <p className="font-cormorant italic text-2xl text-gold-light/90">
                  {selectedMusk.subTitle}
                </p>
              </div>

              <p className="font-cormorant italic text-base sm:text-lg text-champagne/80 border-l-2 border-gold/60 pl-4 py-1">
                {selectedMusk.poeticVerse}
              </p>

              <p className="text-champagne/80 text-sm leading-relaxed font-light">
                {selectedMusk.description}
              </p>

              {/* Olfactory Snapshot Badges */}
              <div className="grid grid-cols-3 gap-3 pt-1">
                <div className="glass-panel p-3 rounded-2xl border border-gold/20 text-center">
                  <div className="text-[10px] uppercase font-cinzel text-gold tracking-widest mb-1">
                    Famille
                  </div>
                  <div className="text-xs text-white font-medium truncate">
                    {selectedMusk.family.split(' ')[0]}
                  </div>
                </div>
                <div className="glass-panel p-3 rounded-2xl border border-gold/20 text-center">
                  <div className="text-[10px] uppercase font-cinzel text-gold tracking-widest mb-1">
                    Tenue
                  </div>
                  <div className="text-xs text-white font-medium">18h — 24h</div>
                </div>
                <div className="glass-panel p-3 rounded-2xl border border-gold/20 text-center">
                  <div className="text-[10px] uppercase font-cinzel text-gold tracking-widest mb-1">
                    Concentration
                  </div>
                  <div className="text-xs text-white font-medium">Extrait Pur</div>
                </div>
              </div>

              {/* Price & Primary Purchase Button */}
              <div className="pt-4 flex flex-wrap items-center gap-4">
                <div>
                  <div className="text-3xl sm:text-4xl font-cinzel font-bold text-gold-emboss">
                    {selectedMusk.price} €
                  </div>
                  <span className="text-[11px] text-champagne/60 tracking-wider uppercase font-light">
                    {selectedMusk.volume}
                  </span>
                </div>

                <button
                  onClick={() => handleAddToCart(selectedMusk)}
                  className="flex-1 min-w-[210px] py-4 px-6 rounded-full bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs uppercase tracking-[0.25em] font-bold shadow-[0_10px_30px_rgba(212,175,55,0.35)] hover:shadow-[0_15px_40px_rgba(212,175,55,0.55)] transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Acquérir ce Flacon</span>
                </button>

                <button
                  onClick={() => setEngravingMusk(selectedMusk)}
                  className="p-3.5 rounded-full glass-panel-glow border border-gold/40 text-gold hover:border-gold hover:text-white transition-all shadow-md"
                  title="Personnaliser par gravure or 24K"
                >
                  <Feather className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Center Column: Flacon on Florentine Marble Pedestal */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center relative select-none">
              <PerfumeBottleVisual musk={selectedMusk} isHero={true} />

              {/* Florentine Gold Pedestal */}
              <div className="w-60 h-8 bg-gradient-to-r from-gold/20 via-gold/55 to-gold/20 rounded-full blur-[2px] border-t border-gold/70 mt-[-15px] shadow-[0_20px_35px_rgba(0,0,0,0.9)]" />
              <div className="text-[11px] font-cinzel uppercase text-gold/80 tracking-[0.3em] mt-3 flex items-center gap-2">
                <span className="w-6 h-[1px] bg-gold/40" />
                <span>Flacon Verrier & Capot Albâtre</span>
                <span className="w-6 h-[1px] bg-gold/40" />
              </div>
            </div>

            {/* Right Column: Palette of 12 Swatches & Discovery Set Teaser */}
            <div className="lg:col-span-3 space-y-5">
              <div className="flex items-center justify-between border-b border-gold/20 pb-3">
                <h3 className="font-cinzel text-xs uppercase tracking-[0.2em] text-gold font-bold">
                  Palette des 12 Essences
                </h3>
                <button
                  onClick={() => setIsDiscoveryModalOpen(true)}
                  className="text-[10px] font-cinzel text-champagne/70 hover:text-gold uppercase tracking-wider flex items-center gap-1"
                >
                  <span>Coffret Complet</span>
                  <Eye className="w-3 h-3" />
                </button>
              </div>

              {/* 4x3 Interactive Palette Swatches */}
              <div className="grid grid-cols-4 gap-2.5">
                {MUSK_COLLECTION.map((musk, index) => {
                  const isCurrent = musk.id === selectedMusk.id;
                  return (
                    <button
                      key={musk.id}
                      onClick={() => {
                        luxuryAudio.playChime(1 + (index % 4) * 0.1);
                        setSelectedMusk(musk);
                      }}
                      className={`group relative p-2 rounded-xl transition-all duration-300 flex flex-col items-center justify-center border ${
                        isCurrent
                          ? 'border-gold bg-gold/20 shadow-[0_0_18px_rgba(212,175,55,0.5)] scale-105'
                          : 'border-white/10 hover:border-gold/50 bg-burgundy-900/40'
                      }`}
                    >
                      {/* Glass Pill Swatch */}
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
                        {musk.name.replace('Musk ', '')}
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
                      alt="Coffret 12 Muscs"
                      className="w-full h-full object-cover animate-spin-slow"
                    />
                  </div>
                  <div className="flex-1 text-left">
                    <h4 className="font-cinzel text-xs uppercase text-gold font-bold">
                      Le Cercle Céleste
                    </h4>
                    <p className="text-[11px] text-champagne/70 font-light">
                      L'écrin rond complet avec les 12 essences de 25 ml.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsDiscoveryModalOpen(true)}
                  className="mt-3 w-full py-2 bg-gold/20 hover:bg-gold/30 border border-gold/50 text-gold text-xs font-cinzel uppercase tracking-widest rounded-xl transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Découvrir le Coffret — 490 €</span>
                  <Eye className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>

          </div>
        </section>

        {/* ============================================================ */}
        {/* 4. CARROUSEL CIRCULAIRE INTERACTIF DES 12 MUSCS (ASTROLABE) */}
        {/* ============================================================ */}
        <CircularCarousel
          selectedMusk={selectedMusk}
          onSelectMusk={(musk) => setSelectedMusk(musk)}
          onAddToCart={(musk) => handleAddToCart(musk)}
          onOpenDiscoveryModal={() => setIsDiscoveryModalOpen(true)}
          onOpenEngravingModal={(musk) => setEngravingMusk(musk)}
        />

        {/* ============================================================ */}
        {/* 5. LE PLATEAU ROYAL : ZOOM SUR LE COFFRET 12 ESSENCES */}
        {/* ============================================================ */}
        <section id="discovery-set" className="py-24 bg-burgundy-texture border-y border-gold/20 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              
              {/* Photo Authentique du Coffret Rond Rotatif */}
              <div className="lg:col-span-6 flex justify-center">
                <div
                  className="relative group cursor-pointer"
                  onClick={() => setIsDiscoveryModalOpen(true)}
                >
                  <div className="absolute -inset-6 bg-gold/20 rounded-full blur-2xl group-hover:bg-gold/35 transition-all duration-700" />
                  <div className="relative z-10 w-72 sm:w-88 md:w-[450px] aspect-square rounded-full p-2.5 bg-gradient-to-tr from-gold/50 via-gold-light/20 to-gold/60 shadow-[0_20px_60px_rgba(0,0,0,0.95)]">
                    <img
                      src={ASSETS.carousel}
                      alt="Le Coffret Rond des 12 Muscs IBRAQ"
                      className="w-full h-full object-contain rounded-full group-hover:rotate-6 transition-transform duration-1000"
                    />
                  </div>
                  <div className="absolute bottom-4 right-4 bg-burgundy-950/90 border border-gold px-4 py-2 rounded-full font-cinzel text-xs text-gold uppercase tracking-widest shadow-xl flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-gold-light" />
                    <span>Coffret Signature</span>
                  </div>
                </div>
              </div>

              {/* Explication & Détails du Coffret */}
              <div className="lg:col-span-6 space-y-6 text-left">
                <div className="inline-flex items-center gap-2 text-xs font-cinzel uppercase text-gold tracking-[0.25em]">
                  <Crown className="w-4 h-4 text-gold-light" />
                  <span>Édition Collector Numérotée</span>
                </div>

                <h2 className="font-cinzel text-3xl sm:text-5xl font-bold text-white tracking-wide">
                  Le Cercle Céleste IBRAQ
                </h2>
                <p className="font-cormorant italic text-2xl text-gold-light">
                  « Douze constellations parfumées réunies sur un astrolabe d'albâtre »
                </p>

                <p className="text-champagne/80 text-sm leading-relaxed font-light">
                  Conçu tel un chef-d’œuvre d'orfèvrerie pour les collectionneurs et esthètes, ce coffret circulaire immaculé réunit l’intégralité des douze déclinaisons de musc IBRAQ. Chaque miniature de 25 ml est logée avec précision sur son socle gravé d’arabesques, offrant une infinité de rituels de superposition (<em>layering</em>) parfumés.
                </p>

                {/* Technical Perks */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center gap-3 text-xs text-champagne/90">
                    <CheckCircle2 className="w-4 h-4 text-gold flex-shrink-0" />
                    <span>12 flacons individuels de 25 ml (Total 300 ml d'Élixir)</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-champagne/90">
                    <CheckCircle2 className="w-4 h-4 text-gold flex-shrink-0" />
                    <span>Présentoir rotatif artisanal en céramique blanche et laiton</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-champagne/90">
                    <CheckCircle2 className="w-4 h-4 text-gold flex-shrink-0" />
                    <span>Certificat d'authenticité calligraphié à la main & sceau de cire bordeaux</span>
                  </div>
                </div>

                <div className="pt-4 flex items-center gap-6">
                  <div>
                    <div className="text-3xl sm:text-4xl font-cinzel font-bold text-gold-emboss">
                      490 €
                    </div>
                    <span className="text-[11px] text-champagne/60 tracking-wider uppercase font-light">
                      Livraison Sécurisée Offerte
                    </span>
                  </div>
                  <button
                    onClick={() => handleAddToCart(COLLECTOR_CAROUSEL_SET)}
                    className="px-8 py-4 bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-[0.2em] rounded-full hover:scale-105 transition-all shadow-lg shadow-gold/20 flex items-center gap-2"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Commander le Coffret</span>
                  </button>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 6. PYRAMIDE OLFACTIVE INTERACTIVE */}
        {/* ============================================================ */}
        <OlfactoryPyramid musk={selectedMusk} />

        {/* ============================================================ */}
        {/* 7. LE RITUEL DE LAYERING IMPÉRIAL */}
        {/* ============================================================ */}
        <LayeringRitual
          currentMusk={selectedMusk}
          onSelectMusk={(musk) => setSelectedMusk(musk)}
          onAddToCart={(musk) => handleAddToCart(musk)}
        />

        {/* ============================================================ */}
        {/* 8. CATALOGUE COMPLET : TOUTES LES COLLECTIONS & CATÉGORIES */}
        {/* ============================================================ */}
        <ProductCatalog
          onSelectMusk={(musk) => setSelectedMusk(musk)}
          onAddToCart={(item) => handleAddToCart(item)}
          onOpenEngravingModal={(musk) => setEngravingMusk(musk)}
          onQuickView={(item) => setQuickViewItem(item)}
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
                  <div className="relative z-10 w-64 sm:w-72 h-96 sm:h-[440px] rounded-3xl overflow-hidden border-2 border-gold/40 shadow-2xl">
                    <img
                      src={ASSETS.keyholeShield}
                      alt="La Serrure Florentine"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-burgundy-950 via-transparent to-transparent opacity-60" />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-6 text-left">
                <div className="inline-flex items-center gap-2 text-xs font-cinzel uppercase text-gold tracking-widest font-bold">
                  <Key className="w-4 h-4" />
                  <span>L'Héritage & La Philosophie</span>
                </div>
                <h2 className="font-cinzel text-3xl sm:text-5xl font-bold text-white">
                  Le Secret du Trou de Serrure Florentin
                </h2>
                <p className="font-cormorant italic text-xl sm:text-2xl text-gold-light">
                  « Une porte dérobée vers l'alchimie secrète des Médicis et des parfumeurs d'Orient »
                </p>

                <p className="text-champagne/80 text-sm leading-relaxed font-light">
                  Depuis 1888, le motif de la serrure ornementale gravée dans le bronze patiné symbolise la discrétion aristocratique de La Dolce Maison. Derrière cette armoirie se cache le savoir-faire jalousement gardé de la macération lente des muscs nobles, infusés dans des cuves de cuivre entourées de velours grenat.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="glass-panel p-4 rounded-xl border border-gold/20">
                    <h4 className="font-cinzel text-xs uppercase text-gold font-bold mb-1">
                      Macération Solaire de 12 Mois
                    </h4>
                    <p className="text-xs text-champagne/70 font-light">
                      Chaque jus repose un an complet pour que les molécules de musc fusionnent intimement avec les absolues de fleurs.
                    </p>
                  </div>
                  <div className="glass-panel p-4 rounded-xl border border-gold/20">
                    <h4 className="font-cinzel text-xs uppercase text-gold font-bold mb-1">
                      Verre Soufflé & Albâtre
                    </h4>
                    <p className="text-xs text-champagne/70 font-light">
                      Les capots sphériques sont sculptés dans un albâtre blanc dense et gravés d'arabesques à la main.
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => setIsConciergeOpen(true)}
                    className="px-6 py-3 rounded-full border border-gold text-gold hover:bg-gold hover:text-burgundy-950 transition-all font-cinzel text-xs uppercase tracking-widest flex items-center gap-2"
                  >
                    <span>Prendre Rendez-Vous au Salon Privé</span>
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
      {/* 11. MODALS & INTERACTIVE DRAWERS */}
      {/* ============================================================ */}
      
      {/* Panier Latéral */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={handleClearCart}
      />

      {/* Modal Gravure Dorée */}
      <EngravingModal
        musk={engravingMusk}
        isOpen={!!engravingMusk}
        onClose={() => setEngravingMusk(null)}
        onConfirmEngraving={(musk, text, ribbon) => {
          handleAddToCart(musk, text, ribbon);
        }}
      />

      {/* Modal Testeur de Profil Olfactif */}
      <FragranceQuiz
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
        onSelectResult={(musk) => {
          setSelectedMusk(musk);
          const heroElem = document.getElementById('musk-zodiac');
          if (heroElem) heroElem.scrollIntoView({ behavior: 'smooth' });
        }}
        onAddToCart={(musk) => handleAddToCart(musk)}
      />

      {/* Modal Découverte Coffret 12 Flacons */}
      <DiscoveryModal
        isOpen={isDiscoveryModalOpen}
        onClose={() => setIsDiscoveryModalOpen(false)}
        onAddToCart={(item) => handleAddToCart(item)}
      />

      {/* Modal Aperçu Rapide */}
      <QuickViewModal
        item={quickViewItem}
        isOpen={!!quickViewItem}
        onClose={() => setQuickViewItem(null)}
        onAddToCart={(item) => handleAddToCart(item)}
        onOpenEngravingModal={(musk) => setEngravingMusk(musk)}
      />

      {/* Modal Conciergerie Privée */}
      <PrivateConciergeModal
        isOpen={isConciergeOpen}
        onClose={() => setIsConciergeOpen(false)}
      />

    </div>
  );
};

export default App;
