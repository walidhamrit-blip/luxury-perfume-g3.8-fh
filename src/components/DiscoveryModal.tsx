import React from 'react';
import { X, Sparkles, Check, ShoppingBag, ShieldCheck } from 'lucide-react';
import { COLLECTOR_CAROUSEL_SET, MUSK_COLLECTION } from '../data/perfumes';
import { luxuryAudio } from '../services/audio';

interface DiscoveryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: typeof COLLECTOR_CAROUSEL_SET) => void;
}

export const DiscoveryModal: React.FC<DiscoveryModalProps> = ({
  isOpen,
  onClose,
  onAddToCart,
}) => {
  if (!isOpen) return null;

  const handleAdd = () => {
    luxuryAudio.playSpray();
    onAddToCart(COLLECTOR_CAROUSEL_SET);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md select-none overflow-y-auto">
      <div className="relative max-w-4xl w-full glass-panel-glow rounded-3xl p-6 sm:p-10 border border-gold/40 shadow-[0_0_80px_rgba(212,175,55,0.3)] my-8">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full text-champagne/60 hover:text-gold transition-colors hover:bg-gold/10"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          
          {/* Authentic Circular Coffret Display with Slow Spin */}
          <div className="flex flex-col items-center justify-center">
            <div className="relative w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96 rounded-full border-2 border-gold/40 p-3 shadow-[0_20px_50px_rgba(0,0,0,0.9)] bg-burgundy-950/70 group cursor-pointer">
              {/* Pulsing Aura */}
              <div className="absolute inset-0 rounded-full bg-gold/15 blur-xl group-hover:bg-gold/25 transition-all" />
              <img
                src={COLLECTOR_CAROUSEL_SET.image}
                alt="Coffret Rond Cercle Céleste IBRAQ"
                className="w-full h-full object-contain rounded-full animate-spin-slow group-hover:[animation-play-state:paused]"
              />
              <div className="absolute bottom-4 right-4 bg-burgundy-950/90 border border-gold/50 px-3 py-1 rounded-full text-[10px] font-cinzel text-gold uppercase tracking-widest shadow-lg">
                Édition Numérotée
              </div>
            </div>
            <span className="text-[10px] font-cinzel uppercase text-champagne/50 tracking-[0.25em] mt-3">
              Survolez pour stabiliser la rotation
            </span>
          </div>

          {/* Details & Inclusions */}
          <div className="space-y-4 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/20 border border-gold/40 text-gold text-xs font-cinzel uppercase tracking-widest font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Chef-d'Œuvre Collector</span>
            </div>

            <h3 className="font-cinzel text-3xl sm:text-4xl font-bold text-white tracking-wide">
              {COLLECTOR_CAROUSEL_SET.name}
            </h3>

            <p className="font-cormorant italic text-xl text-gold-light">
              « L'intégralité des douze nuances de musc réunies sur un astrolabe d'albâtre »
            </p>

            <p className="text-xs sm:text-sm text-champagne/80 leading-relaxed font-light">
              {COLLECTOR_CAROUSEL_SET.description}
            </p>

            {/* Inclusions */}
            <div className="grid grid-cols-2 gap-2.5 pt-2 text-xs text-champagne/90">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-gold flex-shrink-0" />
                <span>12 x 25 ml Flacons d'Élixir</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-gold flex-shrink-0" />
                <span>Présentoir Rotatif Laiton</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-gold flex-shrink-0" />
                <span>Certificat d'Artisanat</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-gold flex-shrink-0" />
                <span>Guide de Layering Royal</span>
              </div>
            </div>

            {/* Micro swatch list of the 12 */}
            <div className="pt-2">
              <div className="text-[10px] font-cinzel uppercase tracking-wider text-gold-light/80 mb-1.5">
                Les 12 Nuances Incluses :
              </div>
              <div className="flex flex-wrap gap-1">
                {MUSK_COLLECTION.map((m) => (
                  <span
                    key={m.id}
                    className="px-2 py-0.5 rounded text-[9px] font-cinzel border border-white/10"
                    style={{ backgroundColor: `${m.colorHex}22`, color: '#fff' }}
                  >
                    {m.name.replace('Musk ', '')}
                  </span>
                ))}
              </div>
            </div>

            {/* Price & Purchase */}
            <div className="pt-6 flex items-center justify-between border-t border-gold/20">
              <div>
                <div className="font-cinzel text-3xl font-bold text-gold-emboss">
                  {COLLECTOR_CAROUSEL_SET.price} €
                </div>
                <div className="text-[10px] text-champagne/60 font-cinzel uppercase">
                  Coffret 300 ml Total — Livraison Sécurisée Offerte
                </div>
              </div>

              <button
                onClick={handleAdd}
                className="px-8 py-3.5 rounded-full bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-widest hover:scale-105 transition-all shadow-xl shadow-gold/20 flex items-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Acquérir le Coffret</span>
              </button>
            </div>

            <div className="flex items-center gap-2 text-[10px] text-champagne/50">
              <ShieldCheck className="w-3.5 h-3.5 text-gold" />
              <span>Garantie de conservation verrière 10 ans et certificat signé</span>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
