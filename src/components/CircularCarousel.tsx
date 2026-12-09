import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, ShoppingBag, Eye, Feather } from 'lucide-react';
import { MuskFragrance } from '../types';
import { MUSK_COLLECTION } from '../data/perfumes';
import { PerfumeBottleVisual } from './PerfumeBottleVisual';
import { luxuryAudio } from '../services/audio';

interface CircularCarouselProps {
  selectedMusk: MuskFragrance;
  onSelectMusk: (musk: MuskFragrance) => void;
  onAddToCart: (musk: MuskFragrance) => void;
  onOpenDiscoveryModal: () => void;
  onOpenEngravingModal: (musk: MuskFragrance) => void;
}

export const CircularCarousel: React.FC<CircularCarouselProps> = ({
  selectedMusk,
  onSelectMusk,
  onAddToCart,
  onOpenDiscoveryModal,
  onOpenEngravingModal,
}) => {
  const [rotationAngle, setRotationAngle] = useState(0);
  const [radius, setRadius] = useState<number>(195);

  React.useEffect(() => {
    const updateRadius = () => {
      if (typeof window !== 'undefined') {
        if (window.innerWidth < 640) {
          setRadius(135);
        } else if (window.innerWidth < 1024) {
          setRadius(165);
        } else {
          setRadius(195);
        }
      }
    };
    updateRadius();
    window.addEventListener('resize', updateRadius);
    return () => window.removeEventListener('resize', updateRadius);
  }, []);

  const selectedIndex = MUSK_COLLECTION.findIndex((m) => m.id === selectedMusk.id);

  const handleSelect = (musk: MuskFragrance, index: number) => {
    luxuryAudio.playChime(1 + (index % 5) * 0.1);
    onSelectMusk(musk);
    // Rotate so selected is at the top (or smooth alignment)
    const targetAngle = -(index * (360 / MUSK_COLLECTION.length));
    setRotationAngle(targetAngle);
  };

  const handlePrev = () => {
    const nextIdx = (selectedIndex - 1 + MUSK_COLLECTION.length) % MUSK_COLLECTION.length;
    handleSelect(MUSK_COLLECTION[nextIdx], nextIdx);
  };

  const handleNext = () => {
    const nextIdx = (selectedIndex + 1) % MUSK_COLLECTION.length;
    handleSelect(MUSK_COLLECTION[nextIdx], nextIdx);
  };

  return (
    <section id="circulaire" className="py-20 relative overflow-hidden bg-burgundy-texture border-y border-gold/20">
      {/* Dynamic ambient color glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] rounded-full blur-[140px] pointer-events-none transition-all duration-1000 opacity-30"
        style={{ backgroundColor: selectedMusk.colorHex }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel border border-gold/30 text-gold text-xs uppercase tracking-[0.25em] font-cinzel mb-3">
            <Sparkles className="w-3.5 h-3.5 text-gold-light" />
            <span>L'Astrolabe des 12 Nuances</span>
          </div>
          <h2 className="font-cinzel text-3xl sm:text-5xl font-bold text-white tracking-wide mb-3">
            Le Carrousel Circulaire IBRAQ
          </h2>
          <p className="font-cormorant italic text-xl sm:text-2xl text-gold-light/90">
            « Douze facettes chromatiques de musc inspirées de l'écrin rond impérial »
          </p>
          <p className="text-xs sm:text-sm text-champagne/70 font-light max-w-xl mx-auto mt-2">
            Tournez le cadran ou touchez un flacon pour explorer sa réfraction lumineuse, ses notes pyramidales et ses accords secrets.
          </p>
        </div>

        {/* The Interactive Zodiac Wheel & Center Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: The 360° Circular Tray Controller */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center">
            <div className="relative w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] md:w-[520px] md:h-[520px] flex items-center justify-center select-none">
              
              {/* Outer Golden Astro Ring with Degree Markings */}
              <div className="absolute inset-0 rounded-full border border-gold/30 shadow-[0_0_50px_rgba(212,175,55,0.15)] pointer-events-none" />
              <div className="absolute inset-4 sm:inset-6 rounded-full border border-gold/15 pointer-events-none border-dashed" />

              {/* Rotating Zodiac Ring with the 12 Musks */}
              <div
                className="absolute inset-0 transition-transform duration-700 ease-out"
                style={{ transform: `rotate(${rotationAngle}deg)` }}
              >
                {MUSK_COLLECTION.map((musk, index) => {
                  const angle = (index * (360 / MUSK_COLLECTION.length)) * (Math.PI / 180);
                  const x = Math.cos(angle - Math.PI / 2) * radius;
                  const y = Math.sin(angle - Math.PI / 2) * radius;
                  const isCurrent = musk.id === selectedMusk.id;

                  return (
                    <div
                      key={musk.id}
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                      style={{
                        transform: `translate(${x}px, ${y}px) rotate(${-rotationAngle}deg)`,
                      }}
                    >
                      <button
                        onClick={() => handleSelect(musk, index)}
                        className={`group relative flex flex-col items-center justify-center transition-all duration-300 p-1.5 rounded-2xl ${
                          isCurrent
                            ? 'scale-125 z-30'
                            : 'scale-90 hover:scale-105 opacity-80 hover:opacity-100 z-10'
                        }`}
                        title={musk.name}
                      >
                        {/* Glowing ring when active */}
                        {isCurrent && (
                          <div
                            className="absolute -inset-2 rounded-2xl blur-md animate-pulse"
                            style={{ backgroundColor: musk.colorHex, opacity: 0.7 }}
                          />
                        )}

                        {/* Miniature Jewel Flacon Capsule */}
                        <div
                          className={`w-9 h-14 sm:w-11 sm:h-16 rounded-xl border flex flex-col items-center justify-between p-1 transition-all shadow-xl relative overflow-hidden backdrop-blur-md ${
                            isCurrent
                              ? 'border-gold bg-burgundy-950/90 shadow-[0_0_20px_rgba(212,175,55,0.6)]'
                              : 'border-white/20 bg-burgundy-950/60 hover:border-gold/60'
                          }`}
                        >
                          {/* Stopper dot */}
                          <div className="w-3.5 h-3.5 rounded-full bg-slate-200 border border-slate-400 shadow-inner" />

                          {/* Colored Liquid Bar */}
                          <div
                            className="w-full flex-1 mx-0.5 rounded-md my-0.5 shadow-inner flex items-center justify-center relative overflow-hidden"
                            style={{ backgroundColor: musk.colorHex }}
                          >
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-white/30" />
                            <span className="font-amiri text-[10px] text-white font-bold relative z-10">
                              {index + 1}
                            </span>
                          </div>

                          {/* Base accent */}
                          <div className="w-5 h-0.5 bg-gold/50 rounded-full" />
                        </div>

                        {/* Label beneath */}
                        <span
                          className={`text-[9px] font-cinzel uppercase tracking-tighter mt-1 text-center whitespace-nowrap transition-colors ${
                            isCurrent ? 'text-gold font-bold scale-110' : 'text-champagne/60 group-hover:text-champagne'
                          }`}
                        >
                          {musk.name.replace('Musk ', '')}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Center Medallion (The Astrolabe Core) */}
              <div className="relative z-20 w-44 h-44 sm:w-56 sm:h-56 rounded-full glass-panel-glow border-2 border-gold/50 flex flex-col items-center justify-center p-4 text-center shadow-[0_0_40px_rgba(0,0,0,0.8)]">
                {/* Circular golden track lines */}
                <div className="absolute inset-2 rounded-full border border-gold/25 pointer-events-none" />

                <div className="font-amiri text-2xl sm:text-3xl font-bold text-gold-light leading-none mb-1">
                  {selectedMusk.arabicName}
                </div>
                <div className="font-cinzel text-xs sm:text-sm font-bold text-white tracking-wider line-clamp-1">
                  {selectedMusk.name}
                </div>
                <div className="text-[10px] font-cormorant italic text-gold-light mt-0.5">
                  Nuance {selectedIndex + 1} sur 12
                </div>

                <div className="text-gold-emboss font-cinzel font-bold text-base sm:text-lg mt-1">
                  {selectedMusk.price} €
                </div>

                {/* Direct Action Button in Dial */}
                <button
                  onClick={() => onAddToCart(selectedMusk)}
                  className="mt-2 px-3 py-1 bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-[10px] font-bold uppercase tracking-wider rounded-full hover:scale-105 transition-transform flex items-center gap-1 shadow-md"
                >
                  <ShoppingBag className="w-3 h-3" />
                  <span>Acquérir</span>
                </button>
              </div>

            </div>

            {/* Carousel navigation controls below circle */}
            <div className="flex items-center gap-6 mt-6">
              <button
                onClick={handlePrev}
                className="p-3 rounded-full glass-panel border border-gold/30 hover:border-gold text-gold hover:text-white transition-all hover:scale-110"
                aria-label="Nuance précédente"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="font-cinzel text-xs uppercase tracking-[0.25em] text-champagne/80">
                <span className="text-gold font-bold">{selectedIndex + 1}</span> / 12
              </div>

              <button
                onClick={handleNext}
                className="p-3 rounded-full glass-panel border border-gold/30 hover:border-gold text-gold hover:text-white transition-all hover:scale-110"
                aria-label="Nuance suivante"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Right Column: Detailed Bottle View, Olfactory Notes & Actions */}
          <div className="lg:col-span-5 space-y-6">
            <div className="glass-panel-glow p-6 sm:p-8 rounded-3xl border border-gold/30 relative overflow-hidden">
              {/* Badge */}
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-full text-[10px] font-cinzel uppercase tracking-widest bg-burgundy-900/80 border border-gold/40 text-gold font-semibold">
                  {selectedMusk.badge}
                </span>
                <span className="text-xs font-cinzel text-champagne/60 tracking-wider">
                  {selectedMusk.volume}
                </span>
              </div>

              {/* Names & Poem */}
              <div className="space-y-2">
                <div className="font-amiri text-2xl text-gold-light font-bold">
                  {selectedMusk.arabicName}
                </div>
                <h3 className="font-cinzel text-2xl sm:text-3xl font-bold text-white tracking-wide">
                  {selectedMusk.name}
                </h3>
                <p className="font-cormorant italic text-lg text-gold-light/90">
                  {selectedMusk.subTitle}
                </p>
                <p className="font-cormorant italic text-sm text-champagne/70 border-l-2 border-gold/50 pl-3 my-3">
                  {selectedMusk.poeticVerse}
                </p>
              </div>

              {/* Bottle preview */}
              <div className="my-4 flex justify-center">
                <div className="w-48 h-64 flex items-center justify-center">
                  <PerfumeBottleVisual musk={selectedMusk} isHero={false} />
                </div>
              </div>

              {/* Olfactory Summary */}
              <div className="space-y-2 text-xs border-t border-gold/15 pt-4">
                <div className="flex items-start gap-2">
                  <span className="font-cinzel text-gold uppercase tracking-wider min-w-[70px]">Tête :</span>
                  <span className="text-champagne/80 font-light">{selectedMusk.topNotes}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-cinzel text-gold uppercase tracking-wider min-w-[70px]">Cœur :</span>
                  <span className="text-champagne/80 font-light">{selectedMusk.heartNotes}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-cinzel text-gold uppercase tracking-wider min-w-[70px]">Fond :</span>
                  <span className="text-champagne/80 font-light">{selectedMusk.baseNotes}</span>
                </div>
              </div>

              {/* Price & Purchase Buttons */}
              <div className="pt-6 border-t border-gold/20 flex flex-wrap items-center gap-3">
                <div className="flex-1">
                  <div className="font-cinzel text-2xl font-bold text-gold-emboss">
                    {selectedMusk.price} €
                  </div>
                  <div className="text-[10px] text-champagne/50 uppercase tracking-widest">
                    {selectedMusk.concentration}
                  </div>
                </div>

                <button
                  onClick={() => onAddToCart(selectedMusk)}
                  className="px-6 py-3 rounded-full bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs uppercase tracking-widest font-bold hover:scale-105 transition-all flex items-center gap-2 shadow-lg shadow-gold/20"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Commander</span>
                </button>

                <button
                  onClick={() => onOpenEngravingModal(selectedMusk)}
                  className="p-3 rounded-full glass-panel border border-gold/40 text-gold hover:border-gold hover:text-white transition-all"
                  title="Personnaliser ce flacon d'une gravure dorée"
                >
                  <Feather className="w-4 h-4" />
                </button>
              </div>

            </div>

            {/* Quick Link to complete set */}
            <div className="glass-panel p-4 rounded-2xl border border-gold/25 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gold/15 border border-gold/40 flex items-center justify-center text-gold">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-cinzel text-xs text-white font-bold uppercase tracking-wider">
                    Le Coffret Cercle Céleste
                  </div>
                  <div className="text-[11px] text-champagne/70 font-light">
                    Les 12 essences de 25 ml avec présentoir laiton rotatif
                  </div>
                </div>
              </div>
              <button
                onClick={onOpenDiscoveryModal}
                className="px-4 py-2 bg-gold/20 hover:bg-gold/30 text-gold text-xs font-cinzel uppercase tracking-wider rounded-xl border border-gold/40 flex items-center gap-1.5 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Voir</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
