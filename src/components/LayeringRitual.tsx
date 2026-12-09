import React, { useState } from 'react';
import { Layers, Sparkles, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import { MuskFragrance } from '../types';
import { MUSK_COLLECTION } from '../data/perfumes';
import { luxuryAudio } from '../services/audio';

interface LayeringRitualProps {
  currentMusk: MuskFragrance;
  onSelectMusk: (musk: MuskFragrance) => void;
  onAddToCart: (musk: MuskFragrance) => void;
}

export const LayeringRitual: React.FC<LayeringRitualProps> = ({
  currentMusk,
  onSelectMusk,
  onAddToCart,
}) => {
  // Find recommended partner
  const defaultCompanion =
    MUSK_COLLECTION.find((m) => m.id === currentMusk.pairingWith) || MUSK_COLLECTION[0];
  const [secondaryMusk, setSecondaryMusk] = useState<MuskFragrance>(defaultCompanion);

  const handleSelectCompanion = (musk: MuskFragrance) => {
    luxuryAudio.playChime(1.2);
    setSecondaryMusk(musk);
  };

  const duoPrice = currentMusk.price + secondaryMusk.price - 30; // 30 € privileged pairing courtesy

  return (
    <section className="py-20 bg-burgundy-texture border-y border-gold/20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel border border-gold/30 text-gold text-xs uppercase tracking-[0.25em] font-cinzel mb-3">
            <Layers className="w-3.5 h-3.5 text-gold-light" />
            <span>L'Alchimie du Layering</span>
          </div>
          <h2 className="font-cinzel text-3xl sm:text-5xl font-bold text-white tracking-wide mb-3">
            Le Rituel de Superposition Impériale
          </h2>
          <p className="font-cormorant italic text-xl sm:text-2xl text-gold-light/90">
            « Deux flacons, une signature unique au monde sur votre peau »
          </p>
          <p className="text-xs sm:text-sm text-champagne/70 font-light max-w-xl mx-auto mt-2">
            La tradition d'Orient et des cours royales florentines marie deux muscs complémentaires : l'un appliqué aux points de pulsation, l'autre vaporisé en halo sur les étoffes.
          </p>
        </div>

        {/* The Two Flacons in Union */}
        <div className="glass-panel-glow p-8 sm:p-12 rounded-3xl border border-gold/30 max-w-5xl mx-auto">
          
          <div className="grid grid-cols-1 md:grid-cols-11 gap-6 items-center">
            
            {/* Primary Musk */}
            <div 
              onClick={() => onSelectMusk(currentMusk)}
              className="md:col-span-5 text-center p-6 rounded-2xl glass-panel border border-gold/30 relative cursor-pointer hover:border-gold transition-colors"
              title="Voir la fiche détaillée de cette essence"
            >
              <span className="text-[10px] font-cinzel uppercase tracking-widest text-gold font-bold block mb-2">
                Premier Accord (Base sur Peau)
              </span>
              <div
                className="w-16 h-16 mx-auto rounded-full mb-3 shadow-lg flex items-center justify-center border-2 border-white/20"
                style={{ backgroundColor: currentMusk.colorHex }}
              >
                <span className="font-amiri text-lg text-white font-bold">1</span>
              </div>
              <div className="font-amiri text-xl text-gold-light font-bold">
                {currentMusk.arabicName}
              </div>
              <div className="font-cinzel text-lg font-bold text-white">
                {currentMusk.name}
              </div>
              <div className="text-xs font-cormorant italic text-gold-light mt-1">
                {currentMusk.subTitle}
              </div>
              <div className="text-[11px] text-champagne/70 font-light mt-2">
                Famille : {currentMusk.family}
              </div>
            </div>

            {/* Alchemical + Symbol */}
            <div className="md:col-span-1 flex justify-center py-2">
              <div className="w-12 h-12 rounded-full bg-gold/20 border border-gold flex items-center justify-center text-gold shadow-[0_0_20px_rgba(212,175,55,0.4)]">
                <Plus className="w-6 h-6" />
              </div>
            </div>

            {/* Secondary Musk */}
            <div className="md:col-span-5 text-center p-6 rounded-2xl glass-panel border border-gold/30 relative">
              <span className="text-[10px] font-cinzel uppercase tracking-widest text-gold font-bold block mb-2">
                Second Accord (Halo de Voile)
              </span>
              <div
                className="w-16 h-16 mx-auto rounded-full mb-3 shadow-lg flex items-center justify-center border-2 border-white/20"
                style={{ backgroundColor: secondaryMusk.colorHex }}
              >
                <span className="font-amiri text-lg text-white font-bold">2</span>
              </div>
              <div className="font-amiri text-xl text-gold-light font-bold">
                {secondaryMusk.arabicName}
              </div>
              <div className="font-cinzel text-lg font-bold text-white">
                {secondaryMusk.name}
              </div>
              <div className="text-xs font-cormorant italic text-gold-light mt-1">
                {secondaryMusk.subTitle}
              </div>
              <div className="text-[11px] text-champagne/70 font-light mt-2">
                Famille : {secondaryMusk.family}
              </div>
            </div>

          </div>

          {/* Quick Selector for the 2nd Musk */}
          <div className="mt-8 pt-6 border-t border-gold/20">
            <div className="text-xs font-cinzel uppercase tracking-widest text-gold text-center mb-3">
              Choisir une autre essence pour le duo :
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {MUSK_COLLECTION.map((musk) => {
                if (musk.id === currentMusk.id) return null;
                const isSelected = musk.id === secondaryMusk.id;
                return (
                  <button
                    key={musk.id}
                    onClick={() => handleSelectCompanion(musk)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-cinzel transition-all border flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-gold text-burgundy-950 font-bold border-gold shadow-md'
                        : 'glass-panel text-champagne/80 hover:text-gold border-white/10 hover:border-gold/40'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block"
                      style={{ backgroundColor: musk.colorHex }}
                    />
                    <span>{musk.name.replace('Musk ', '')}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Layering Alchemy Result & Privileged Duo Order */}
          <div className="mt-8 p-6 rounded-2xl bg-burgundy-950/80 border border-gold/40 text-center space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-cinzel uppercase tracking-widest text-gold font-bold">
              <Sparkles className="w-4 h-4 text-gold-light" />
              <span>Résultat de cette Alchimie Impériale</span>
            </div>
            
            <p className="font-cormorant italic text-xl sm:text-2xl text-white max-w-2xl mx-auto">
              « {currentMusk.layeringEffect} »
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-6">
              <div>
                <div className="flex items-center gap-2 justify-center">
                  <span className="text-xs text-champagne/50 line-through">
                    {currentMusk.price + secondaryMusk.price} €
                  </span>
                  <span className="font-cinzel text-2xl font-bold text-gold-emboss">
                    {duoPrice} €
                  </span>
                </div>
                <div className="text-[10px] font-cinzel text-gold-light uppercase tracking-widest">
                  Coffret Duo Layering (Privilège -30 € inclus)
                </div>
              </div>

              <button
                onClick={() => {
                  onAddToCart(currentMusk);
                  onAddToCart(secondaryMusk);
                }}
                className="px-8 py-3.5 rounded-full bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-gold/20 flex items-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Commander le Duo Impérial</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
