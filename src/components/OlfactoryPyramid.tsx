import React, { useState } from 'react';
import { Wind, Clock, Sparkles, Droplets, Volume2 } from 'lucide-react';
import { MuskFragrance } from '../types';
import { luxuryAudio } from '../services/audio';

interface OlfactoryPyramidProps {
  musk: MuskFragrance;
}

export const OlfactoryPyramid: React.FC<OlfactoryPyramidProps> = ({ musk }) => {
  const [activeTier, setActiveTier] = useState<'all' | 'top' | 'heart' | 'base'>('all');
  const [isSpraying, setIsSpraying] = useState(false);

  const handleTestSpray = () => {
    setIsSpraying(true);
    luxuryAudio.playSpray();
    setTimeout(() => {
      setIsSpraying(false);
    }, 1200);
  };

  return (
    <section id="pyramide" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel border border-gold/30 text-gold text-xs uppercase tracking-[0.25em] font-cinzel mb-3">
          <Droplets className="w-3.5 h-3.5 text-gold-light" />
          <span>Architecture Sensorielle</span>
        </div>
        <h2 className="font-cinzel text-3xl sm:text-5xl font-bold text-white tracking-wide mb-3">
          L'Éveil Olfactif de {musk.name}
        </h2>
        <p className="font-cormorant italic text-xl sm:text-2xl text-gold-light/90">
          « Une symphonie en trois mouvements, façonnée à Grasse et en Toscane »
        </p>
        <p className="text-xs sm:text-sm text-champagne/70 font-light max-w-xl mx-auto mt-2">
          Le musc ne s'évapore pas : il s'épanouit, fusionnant avec la chaleur de votre peau pour révéler ses accords secrets.
        </p>

        {/* Virtual Vaporization Spray Button */}
        <div className="mt-6 flex justify-center">
          <button
            onClick={handleTestSpray}
            className={`relative group px-6 py-3 rounded-full border border-gold/50 glass-panel-glow text-gold hover:text-white transition-all flex items-center gap-2 font-cinzel text-xs uppercase tracking-widest ${
              isSpraying ? 'scale-105 border-gold shadow-[0_0_25px_rgba(212,175,55,0.6)]' : ''
            }`}
          >
            <Wind className={`w-4 h-4 ${isSpraying ? 'animate-bounce text-gold-light' : ''}`} />
            <span>{isSpraying ? 'Vaporisation Crystalline...' : 'Vaporiser & Écouter la Brume'}</span>
            <Volume2 className="w-3.5 h-3.5 text-gold/70" />
            {isSpraying && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-gold rounded-full animate-ping" />
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left Column: Visual Pyramid Shape representation */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="w-full max-w-sm space-y-3">
            
            {/* Top Tier (Tête) */}
            <div
              onClick={() => setActiveTier(activeTier === 'top' ? 'all' : 'top')}
              className={`p-4 rounded-2xl border transition-all cursor-pointer text-center relative overflow-hidden ${
                activeTier === 'top' || activeTier === 'all'
                  ? 'border-gold/60 glass-panel-glow bg-gold/10 shadow-[0_0_20px_rgba(212,175,55,0.2)]'
                  : 'border-white/10 glass-panel opacity-60'
              }`}
            >
              <div className="text-[10px] font-cinzel uppercase tracking-[0.25em] text-gold font-bold">
                Mouvement I — Notes de Tête
              </div>
              <div className="text-sm font-cinzel font-semibold text-white mt-1">
                L'Envolée Volatile
              </div>
              <div className="text-[11px] text-champagne/80 font-light mt-1">
                {musk.topNotes}
              </div>
              <div className="text-[9px] text-gold-light/60 font-cinzel uppercase mt-2 flex items-center justify-center gap-1">
                <Clock className="w-3 h-3" />
                <span>0 — 15 minutes</span>
              </div>
            </div>

            {/* Heart Tier (Cœur) */}
            <div
              onClick={() => setActiveTier(activeTier === 'heart' ? 'all' : 'heart')}
              className={`p-5 rounded-2xl border transition-all cursor-pointer text-center relative overflow-hidden ${
                activeTier === 'heart' || activeTier === 'all'
                  ? 'border-gold glass-panel-glow bg-burgundy-900/60 shadow-[0_0_30px_rgba(212,175,55,0.25)]'
                  : 'border-white/10 glass-panel opacity-60'
              }`}
            >
              <div className="text-[10px] font-cinzel uppercase tracking-[0.25em] text-gold font-bold">
                Mouvement II — Notes de Cœur
              </div>
              <div className="text-base font-cinzel font-bold text-white mt-1">
                L'Âme & La Signature
              </div>
              <div className="text-xs text-champagne/90 font-light mt-1">
                {musk.heartNotes}
              </div>
              <div className="text-[9px] text-gold-light/60 font-cinzel uppercase mt-2 flex items-center justify-center gap-1">
                <Clock className="w-3 h-3" />
                <span>1 — 6 heures</span>
              </div>
            </div>

            {/* Base Tier (Fond) */}
            <div
              onClick={() => setActiveTier(activeTier === 'base' ? 'all' : 'base')}
              className={`p-6 rounded-2xl border transition-all cursor-pointer text-center relative overflow-hidden ${
                activeTier === 'base' || activeTier === 'all'
                  ? 'border-gold/80 glass-panel-glow bg-burgundy-950/80 shadow-[0_0_35px_rgba(212,175,55,0.3)]'
                  : 'border-white/10 glass-panel opacity-60'
              }`}
            >
              <div className="text-[10px] font-cinzel uppercase tracking-[0.25em] text-gold font-bold">
                Mouvement III — Notes de Fond
              </div>
              <div className="text-lg font-cinzel font-bold text-gold-emboss mt-1">
                Le Sillage Éternel
              </div>
              <div className="text-xs text-champagne font-light mt-1">
                {musk.baseNotes}
              </div>
              <div className="text-[9px] text-gold-light/70 font-cinzel uppercase mt-2 flex items-center justify-center gap-1">
                <Clock className="w-3 h-3" />
                <span>Jusqu'à 24 heures et plus</span>
              </div>
            </div>

          </div>
        </div>

        {/* Right Column: In-depth analysis & Characteristics */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-panel-glow p-8 rounded-3xl border border-gold/30">
            <h3 className="font-cinzel text-xl sm:text-2xl font-bold text-white mb-2">
              Famille : {musk.family}
            </h3>
            <p className="font-cormorant italic text-lg text-gold-light mb-6">
              Caractère : « {musk.character} »
            </p>

            <p className="text-champagne/80 text-sm leading-relaxed font-light mb-6">
              {musk.description}
            </p>

            {/* Performance Meters */}
            <div className="space-y-4 pt-4 border-t border-gold/20">
              
              <div>
                <div className="flex justify-between text-xs font-cinzel uppercase text-champagne/80 mb-1.5">
                  <span>Tenue sur Peau & Vêtements</span>
                  <span className="text-gold font-bold">18h — 24h (Exceptionnelle)</span>
                </div>
                <div className="w-full h-2 rounded-full bg-burgundy-900 overflow-hidden border border-gold/20">
                  <div className="h-full bg-gradient-to-r from-gold-dark via-gold to-gold-light rounded-full w-[95%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-cinzel uppercase text-champagne/80 mb-1.5">
                  <span>Projection & Sillage</span>
                  <span className="text-gold font-bold">Sillage Majestueux</span>
                </div>
                <div className="w-full h-2 rounded-full bg-burgundy-900 overflow-hidden border border-gold/20">
                  <div className="h-full bg-gradient-to-r from-gold-dark via-gold to-gold-light rounded-full w-[88%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-cinzel uppercase text-champagne/80 mb-1.5">
                  <span>Onctuosité du Musc</span>
                  <span className="text-gold font-bold">Pure Soie Végétale</span>
                </div>
                <div className="w-full h-2 rounded-full bg-burgundy-900 overflow-hidden border border-gold/20">
                  <div className="h-full bg-gradient-to-r from-gold-dark via-gold to-gold-light rounded-full w-[92%]" />
                </div>
              </div>

            </div>

            {/* Ingredients Seal */}
            <div className="mt-8 pt-6 border-t border-gold/15 flex flex-wrap items-center justify-between gap-4 text-xs font-cinzel uppercase tracking-wider text-champagne/70">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-gold" />
                <span>Zéro Déshydratation</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-gold" />
                <span>Alcool Végétal Bio de Blé</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-gold" />
                <span>Muscs Non Animaux</span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};
