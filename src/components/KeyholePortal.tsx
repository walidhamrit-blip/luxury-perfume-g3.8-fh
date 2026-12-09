import React, { useState } from 'react';
import { Key, Sparkles, Lock, Volume2 } from 'lucide-react';
import { luxuryAudio } from '../services/audio';
import { ASSETS } from '../data/perfumes';

interface KeyholePortalProps {
  onUnlock: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const KeyholePortal: React.FC<KeyholePortalProps> = ({
  onUnlock,
  soundEnabled,
  onToggleSound,
}) => {
  const [isUnlocking, setIsUnlocking] = useState(false);

  const handleUnlock = () => {
    if (isUnlocking) return;
    setIsUnlocking(true);
    luxuryAudio.playKeyholeUnlock();

    setTimeout(() => {
      onUnlock();
    }, 1100);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#0d0104] transition-all duration-1000 ease-in-out px-4 select-none ${
        isUnlocking ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Background radial luxury lighting */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(104,24,47,0.45)_0%,rgba(14,2,5,0.95)_70%)] pointer-events-none" />

      {/* Floating ambient particles background */}
      <div className="absolute inset-0 bg-burgundy-texture opacity-60 pointer-events-none" />

      {/* Sound toggle in portal */}
      <div className="absolute top-6 right-6 z-20 flex items-center gap-3">
        <button
          onClick={onToggleSound}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-gold/30 hover:border-gold text-xs font-cinzel uppercase text-champagne/80 hover:text-gold transition-colors backdrop-blur-md bg-burgundy-900/40"
        >
          <Volume2 className={`w-3.5 h-3.5 ${soundEnabled ? 'text-gold' : 'text-champagne/40'}`} />
          <span>{soundEnabled ? 'Ambiance Active' : 'Activer le Son'}</span>
        </button>
      </div>

      <div className="relative z-10 max-w-xl w-full text-center flex flex-col items-center">
        {/* Emblem Crest Logo at top */}
        <div className="mb-4 flex items-center justify-center">
          <img
            src={ASSETS.logoFull}
            alt="La Dolce Maison"
            className="h-16 w-auto object-contain drop-shadow-[0_4px_20px_rgba(212,175,55,0.45)] animate-float"
          />
        </div>

        {/* Ornate Bronze Keyhole Shield with Light Emission */}
        <div
          onClick={handleUnlock}
          className="relative mb-8 cursor-pointer group"
          role="button"
          tabIndex={0}
          aria-label="Déverrouiller le portail de la Maison"
        >
          {/* Pulsing golden halo */}
          <div className="absolute -inset-10 bg-gradient-to-r from-gold/30 via-amber-400/25 to-gold/30 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-1000 animate-pulse-glow" />

          {/* Keyhole frame */}
          <div className="relative z-10 w-44 sm:w-52 h-72 sm:h-80 rounded-3xl overflow-hidden p-1.5 border-2 border-gold/40 shadow-[0_0_65px_rgba(212,175,55,0.35)] group-hover:border-gold transition-all duration-700 group-hover:scale-[1.03]">
            <img
              src={ASSETS.keyholeShield}
              alt="La Dolce Maison Keyhole"
              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
            />

            {/* Dark glass overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-burgundy-950 via-transparent to-burgundy-950/40 opacity-70" />

            {/* Light beam filtering through the key slot */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="relative flex flex-col items-center">
                {/* Upper keyhole circular slot */}
                <div className="w-5 h-5 rounded-full bg-gold-light/95 blur-[1px] shadow-[0_0_25px_#fff3be] animate-light-beams" />
                {/* Lower slot */}
                <div className="w-2.5 h-14 bg-gradient-to-b from-gold-light/95 to-gold/80 blur-[1px] rounded-b-full shadow-[0_0_30px_#fbf0b9] -mt-1" />
              </div>
            </div>

            {/* Light flare overlay on hover */}
            <div className="absolute inset-0 bg-gold/15 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
          </div>

          {/* Interactive golden action tag below the shield */}
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-gold via-gold-light to-gold px-5 py-1.5 rounded-full text-burgundy-950 text-xs font-cinzel font-bold uppercase tracking-widest shadow-xl flex items-center gap-2 group-hover:scale-110 transition-transform duration-300">
            <Key className="w-3.5 h-3.5" />
            <span>Tourner la Clef d'Or</span>
          </div>
        </div>

        {/* Brand Headline */}
        <h1 className="font-cinzel text-3xl sm:text-5xl tracking-[0.25em] text-gold-emboss uppercase mb-2 font-bold drop-shadow">
          La Dolce Maison
        </h1>
        <p className="font-cormorant italic text-xl sm:text-2xl text-gold-light/90 mb-4 font-light">
          « Là où le musc sacré rencontre l'or de la Renaissance »
        </p>

        {/* Story description */}
        <p className="text-xs sm:text-sm tracking-[0.18em] text-champagne/70 uppercase max-w-lg mx-auto mb-8 font-light leading-relaxed">
          Pénétrez dans le sanctuaire secret de nos 12 fragrances impériales IBRAQ, flacons de haute parfumerie et rituels d'art de vivre.
        </p>

        {/* Unlock Action Button */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <button
            onClick={handleUnlock}
            className="group relative px-9 py-4 overflow-hidden rounded-full border border-gold/60 text-gold hover:text-burgundy-950 transition-all duration-500 font-cinzel text-xs tracking-[0.3em] uppercase font-bold shadow-[0_0_30px_rgba(212,175,55,0.25)] hover:shadow-[0_0_45px_rgba(212,175,55,0.5)]"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-gold via-gold-light to-gold translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out" />
            <span className="relative z-10 flex items-center gap-3">
              <Lock className="w-4 h-4 group-hover:hidden" />
              <Key className="w-4 h-4 hidden group-hover:inline-block" />
              <span>Entrer dans le Sanctuaire</span>
              <Sparkles className="w-4 h-4 text-gold-light group-hover:text-burgundy-950" />
            </span>
          </button>

          <button
            onClick={onUnlock}
            className="text-xs font-cinzel uppercase text-champagne/50 hover:text-gold tracking-[0.2em] transition-colors py-2 px-4"
          >
            Passer l'introduction →
          </button>
        </div>
      </div>
    </div>
  );
};
