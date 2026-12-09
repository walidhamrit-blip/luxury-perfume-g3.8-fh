import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, ShoppingBag, Key, Menu, X, Compass, Crown } from 'lucide-react';
import { ASSETS } from '../data/perfumes';
import { luxuryAudio } from '../services/audio';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenQuiz: () => void;
  onOpenDiscoveryModal: () => void;
  onOpenConcierge: () => void;
  onLockPortal: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  onOpenCart,
  onOpenQuiz,
  onOpenDiscoveryModal,
  onOpenConcierge,
  onLockPortal,
  soundEnabled,
  onToggleSound,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-500 ${
        isScrolled
          ? 'glass-panel-glow border-b border-gold/30 py-3 shadow-[0_10px_30px_rgba(0,0,0,0.8)]'
          : 'glass-panel border-b border-gold/15 py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        
        {/* Brand Logo with Royal Crest */}
        <a
          href="#"
          className="flex items-center gap-3 group"
          onClick={() => luxuryAudio.playChime(1.0)}
        >
          <div className="relative">
            <img
              src={ASSETS.logoFull}
              alt="La Dolce Maison"
              className="h-12 sm:h-14 w-auto object-contain drop-shadow-[0_2px_15px_rgba(212,175,55,0.45)] transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <div className="hidden lg:block text-left">
            <span className="font-cinzel text-base tracking-[0.25em] text-gold-emboss uppercase font-bold block leading-none">
              La Dolce Maison
            </span>
            <span className="font-cormorant italic text-xs text-gold-light/75 tracking-wider block mt-0.5">
              Haute Parfumerie Florentine
            </span>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav className="hidden xl:flex items-center space-x-7 font-cinzel text-xs tracking-[0.2em] uppercase text-champagne/80">
          <a
            href="#musk-zodiac"
            className="hover:text-gold transition-colors duration-300 py-1 border-b border-transparent hover:border-gold/50"
          >
            Les 12 Muscs
          </a>
          <button
            onClick={onOpenDiscoveryModal}
            className="hover:text-gold transition-colors duration-300 py-1 uppercase"
          >
            Le Cercle Céleste
          </button>
          <a
            href="#catalogue"
            className="hover:text-gold transition-colors duration-300 py-1 border-b border-transparent hover:border-gold/50"
          >
            Collections Privées
          </a>
          <a
            href="#pyramide"
            className="hover:text-gold transition-colors duration-300 py-1 border-b border-transparent hover:border-gold/50"
          >
            Art Olfactif
          </a>
          <button
            onClick={onOpenConcierge}
            className="hover:text-gold transition-colors duration-300 py-1 uppercase flex items-center gap-1"
          >
            <Crown className="w-3.5 h-3.5 text-gold-light" />
            <span>Salons Privés</span>
          </button>
        </nav>

        {/* Right Action Icons: Quiz, Sound, Keyhole Re-lock, Cart */}
        <div className="flex items-center space-x-3 sm:space-x-4">
          
          {/* Olfactory Quiz Trigger */}
          <button
            onClick={onOpenQuiz}
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-full glass-panel border border-gold/30 hover:border-gold text-gold text-xs font-cinzel uppercase tracking-wider transition-all hover:scale-105"
            title="Découvrir votre sillage sur-mesure"
          >
            <Compass className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Profil Olfactif</span>
          </button>

          {/* Sound Toggle */}
          <button
            onClick={onToggleSound}
            className={`p-2.5 rounded-full border transition-all ${
              soundEnabled
                ? 'border-gold text-gold bg-gold/15 shadow-[0_0_15px_rgba(212,175,55,0.4)]'
                : 'border-white/20 text-champagne/40 hover:text-champagne hover:border-gold/50'
            }`}
            title={soundEnabled ? 'Ambiance sonore active (cliquez pour couper)' : 'Activer l’ambiance sonore'}
            aria-label="Contrôle de l’ambiance sonore"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Keyhole Portal Re-lock */}
          <button
            onClick={onLockPortal}
            className="p-2.5 rounded-full border border-gold/30 hover:border-gold text-gold/80 hover:text-gold transition-colors"
            title="Reverrouiller le portail secret"
            aria-label="Reverrouiller le portail"
          >
            <Key className="w-4 h-4" />
          </button>

          {/* Cart Bag with Badge */}
          <button
            onClick={onOpenCart}
            className="relative flex items-center gap-2 px-4 py-2.5 rounded-full glass-panel-glow border border-gold/40 hover:border-gold text-gold transition-all duration-300 hover:scale-105 shadow-md shadow-gold/15"
            aria-label="Ouvrir le panier"
          >
            <ShoppingBag className="w-4 h-4 text-gold-light" />
            <span className="hidden sm:inline font-cinzel text-xs tracking-wider uppercase font-bold text-white">
              Écrin
            </span>
            {cartCount > 0 && (
              <span className="w-5 h-5 flex items-center justify-center rounded-full bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-bold text-[10px] shadow-md animate-pulse">
                {cartCount}
              </span>
            )}
          </button>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-2 rounded-lg text-champagne/80 hover:text-gold"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden glass-panel-glow border-t border-gold/25 px-6 py-6 mt-3 space-y-4">
          <a
            href="#musk-zodiac"
            onClick={() => setMobileMenuOpen(false)}
            className="block font-cinzel text-xs uppercase tracking-widest text-white hover:text-gold py-2"
          >
            Les 12 Muscs IBRAQ
          </a>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenDiscoveryModal();
            }}
            className="block text-left w-full font-cinzel text-xs uppercase tracking-widest text-white hover:text-gold py-2"
          >
            Le Cercle Céleste (Coffret)
          </button>
          <a
            href="#catalogue"
            onClick={() => setMobileMenuOpen(false)}
            className="block font-cinzel text-xs uppercase tracking-widest text-white hover:text-gold py-2"
          >
            Collections Privées
          </a>
          <a
            href="#pyramide"
            onClick={() => setMobileMenuOpen(false)}
            className="block font-cinzel text-xs uppercase tracking-widest text-white hover:text-gold py-2"
          >
            Art Olfactif & Pyramide
          </a>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenQuiz();
            }}
            className="block text-left w-full font-cinzel text-xs uppercase tracking-widest text-gold py-2 flex items-center gap-2"
          >
            <Compass className="w-4 h-4" />
            <span>Tester mon Profil Olfactif</span>
          </button>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenConcierge();
            }}
            className="block text-left w-full font-cinzel text-xs uppercase tracking-widest text-gold py-2 flex items-center gap-2"
          >
            <Crown className="w-4 h-4" />
            <span>Salons Privés & Conciergerie</span>
          </button>
        </div>
      )}
    </header>
  );
};
