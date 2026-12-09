import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, ShoppingBag, Eye, Feather } from 'lucide-react';
import { MuskFragrance } from '../types';
import { PerfumeBottleVisual } from './PerfumeBottleVisual';
import { WhatsAppProductButton } from './WhatsAppProductButton';
import { luxuryAudio } from '../services/audio';
import { useStore } from '../context/StoreContext';
import { getMuskDisplay } from '../utils/i18n';

interface CircularCarouselProps {
  selectedMusk: MuskFragrance;
  onSelectMusk: (musk: MuskFragrance) => void;
  onAddToCart: (musk: MuskFragrance) => void;
  onOpenDiscoveryModal: () => void;
  onOpenEngravingModal: (musk: MuskFragrance) => void;
  onQuickView?: (musk: MuskFragrance) => void;
}

export const CircularCarousel: React.FC<CircularCarouselProps> = ({
  selectedMusk,
  onSelectMusk,
  onAddToCart,
  onOpenDiscoveryModal,
  onOpenEngravingModal,
  onQuickView,
}) => {
  const { language, musks, formatPrice } = useStore();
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

  const selectedIndex = Math.max(0, musks.findIndex((m) => m.id === selectedMusk.id));
  const currentMusk = musks[selectedIndex] || selectedMusk;
  const disp = getMuskDisplay(currentMusk, language);

  const handleSelect = (musk: MuskFragrance, index: number) => {
    luxuryAudio.playChime(1 + (index % 5) * 0.1);
    onSelectMusk(musk);
    const targetAngle = -(index * (360 / musks.length));
    setRotationAngle(targetAngle);
  };

  const handlePrev = () => {
    const nextIdx = (selectedIndex - 1 + musks.length) % musks.length;
    handleSelect(musks[nextIdx], nextIdx);
  };

  const handleNext = () => {
    const nextIdx = (selectedIndex + 1) % musks.length;
    handleSelect(musks[nextIdx], nextIdx);
  };

  return (
    <section id="circulaire" className="py-20 relative overflow-hidden bg-burgundy-texture border-y border-gold/20">
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] rounded-full blur-[140px] pointer-events-none transition-all duration-1000 opacity-30"
        style={{ backgroundColor: currentMusk.colorHex }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel border border-gold/30 text-gold text-xs uppercase tracking-[0.22em] font-cinzel mb-3" dir="ltr">
            <Sparkles className="w-3.5 h-3.5 text-gold-light" />
            <span>LA DOLCE MAISON — 12 IBRAQ MUSKS</span>
          </div>

          {language === 'ar' ? (
            <>
              <h2 className="font-arabic-ui text-3xl sm:text-5xl font-bold text-white mb-2">
                العجلة الفلكية لعطور المسك الاثني عشر
              </h2>
              <p className="font-arabic-ui text-base sm:text-xl text-gold-light/90">
                « اثنتا عشرة درجة لونية وعطرية مستوحاة من الصندوق الدائري الإمبراطوري »
              </p>
            </>
          ) : language === 'en' ? (
            <>
              <h2 className="font-cinzel text-3xl sm:text-5xl font-bold text-white tracking-wide mb-3">
                The IBRAQ Chromatic Astrolabe
              </h2>
              <p className="font-cormorant italic text-xl sm:text-2xl text-gold-light/90">
                “Twelve chromatic facets of royal musk inspired by our rotating alabaster coffret”
              </p>
            </>
          ) : (
            <>
              <h2 className="font-cinzel text-3xl sm:text-5xl font-bold text-white tracking-wide mb-2">
                The IBRAQ Circular Astrolabe
              </h2>
              <p className="font-arabic-ui text-lg sm:text-xl text-gold-light font-semibold">
                العجلة الدائرية لاثني عشر لوناً من المسك الملكي الفاخر
              </p>
            </>
          )}
        </div>

        {/* The Interactive Zodiac Wheel & Center Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: The 360° Circular Tray Controller */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center" dir="ltr">
            <div className="relative w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] md:w-[520px] md:h-[520px] flex items-center justify-center select-none">
              
              <div className="absolute inset-0 rounded-full border border-gold/30 shadow-[0_0_50px_rgba(212,175,55,0.15)] pointer-events-none" />
              <div className="absolute inset-4 sm:inset-6 rounded-full border border-gold/15 pointer-events-none border-dashed" />

              <div
                className="absolute inset-0 transition-transform duration-700 ease-out"
                style={{ transform: `rotate(${rotationAngle}deg)` }}
              >
                {musks.map((musk, index) => {
                  const angle = (index * (360 / musks.length)) * (Math.PI / 180);
                  const x = Math.cos(angle - Math.PI / 2) * radius;
                  const y = Math.sin(angle - Math.PI / 2) * radius;
                  const isCurrent = musk.id === currentMusk.id;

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
                        title={musk.nameEn}
                      >
                        {isCurrent && (
                          <div
                            className="absolute -inset-2 rounded-2xl blur-md animate-pulse"
                            style={{ backgroundColor: musk.colorHex, opacity: 0.7 }}
                          />
                        )}

                        <div
                          className={`w-9 h-14 sm:w-11 sm:h-16 rounded-xl border flex flex-col items-center justify-between p-1 transition-all shadow-xl relative overflow-hidden backdrop-blur-md ${
                            isCurrent
                              ? 'border-gold bg-burgundy-950/90 shadow-[0_0_20px_rgba(212,175,55,0.6)]'
                              : 'border-white/20 bg-burgundy-950/60 hover:border-gold/60'
                          }`}
                        >
                          <div className="w-3.5 h-3.5 rounded-full bg-slate-200 border border-slate-400 shadow-inner" />

                          <div
                            className="w-full flex-1 mx-0.5 rounded-md my-0.5 shadow-inner flex items-center justify-center relative overflow-hidden"
                            style={{ backgroundColor: musk.colorHex }}
                          >
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-white/30" />
                            <span className="font-amiri text-[10px] text-white font-bold relative z-10">
                              {index + 1}
                            </span>
                          </div>

                          <div className="w-5 h-0.5 bg-gold/50 rounded-full" />
                        </div>

                        <span
                          className={`text-[9px] font-cinzel uppercase tracking-tighter mt-1 text-center whitespace-nowrap transition-colors ${
                            isCurrent ? 'text-gold font-bold scale-110' : 'text-champagne/60 group-hover:text-champagne'
                          }`}
                        >
                          {musk.nameEn.replace(' Musk', '').split(' ').slice(-1)[0]}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Center Medallion */}
              <div className="relative z-20 w-44 h-44 sm:w-56 sm:h-56 rounded-full glass-panel-glow border-2 border-gold/50 flex flex-col items-center justify-center p-4 text-center shadow-[0_0_40px_rgba(0,0,0,0.8)]">
                <div className="absolute inset-2 rounded-full border border-gold/25 pointer-events-none" />

                <div className="font-amiri text-xl sm:text-2xl font-bold text-gold-light leading-none mb-1">
                  {currentMusk.arabicName}
                </div>
                <div className="font-cinzel text-xs sm:text-sm font-bold text-white tracking-wider line-clamp-1">
                  {currentMusk.nameEn}
                </div>
                <div className="text-gold-emboss font-cinzel font-bold text-base sm:text-lg mt-1">
                  {formatPrice(currentMusk.price)}
                </div>

                <button
                  type="button"
                  disabled={(currentMusk.stock ?? 20) <= 0}
                  onClick={() => onAddToCart(currentMusk)}
                  className="mt-2 px-3.5 py-1.5 bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-[10px] font-bold uppercase tracking-wider rounded-full hover:scale-105 transition-transform flex items-center gap-1 shadow-md disabled:opacity-40 disabled:pointer-events-none"
                >
                  <ShoppingBag className="w-3 h-3" />
                  <span>
                    {(currentMusk.stock ?? 20) <= 0
                      ? language === 'ar'
                        ? 'نفد'
                        : 'Sold Out'
                      : language === 'ar'
                      ? 'أضف للحقيبة'
                      : 'Acquire'}
                  </span>
                </button>
              </div>

            </div>

            <div className="flex items-center gap-6 mt-6">
              <button
                type="button"
                aria-label={language === 'ar' ? 'العطر السابق' : 'Previous fragrance'}
                onClick={handlePrev}
                className="p-3 rounded-full glass-panel border border-gold/30 hover:border-gold text-gold hover:text-white transition-all hover:scale-110"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="font-cinzel text-xs uppercase tracking-[0.25em] text-champagne/80">
                <span className="text-gold font-bold">{selectedIndex + 1}</span> / {musks.length}
              </div>

              <button
                type="button"
                aria-label={language === 'ar' ? 'العطر التالي' : 'Next fragrance'}
                onClick={handleNext}
                className="p-3 rounded-full glass-panel border border-gold/30 hover:border-gold text-gold hover:text-white transition-all hover:scale-110"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Right Column: Detailed Bottle View, Olfactory Notes & Actions */}
          <div className="lg:col-span-5 space-y-5">
            <div className="glass-panel-glow p-6 sm:p-7 rounded-3xl border border-gold/30 relative overflow-hidden">
              <div className="flex items-center justify-between mb-3">
                <span className="px-3 py-1 rounded-full text-[10px] font-cinzel uppercase tracking-wider bg-burgundy-900/80 border border-gold/40 text-gold font-semibold">
                  {disp.badge}
                </span>
                <span className="text-xs font-cinzel text-champagne/60">
                  {disp.volume}
                </span>
              </div>

              <div className="space-y-1.5">
                <h3
                  className={`${
                    language === 'ar' ? 'font-arabic-ui text-2xl' : 'font-cinzel text-2xl sm:text-3xl'
                  } font-bold text-white`}
                >
                  {disp.primaryTitle}
                </h3>

                {disp.secondaryTitle && (
                  <div className="font-amiri text-xl text-gold-light font-bold">
                    {disp.secondaryTitle}
                  </div>
                )}

                <p className="font-cormorant italic text-lg text-gold-light/90">
                  {disp.subTitle}
                </p>
              </div>

              <div className="my-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => onQuickView?.(currentMusk)}
                  className="group/bottle relative w-52 h-64 flex items-center justify-center cursor-zoom-in transition-transform duration-700 ease-out hover:scale-110 focus:outline-none"
                  aria-label={language === 'ar' ? `تكبير ${currentMusk.arabicName}` : `Zoom ${currentMusk.nameEn}`}
                >
                  <div className="animate-bottle-zoom">
                    <PerfumeBottleVisual musk={currentMusk} isHero={false} />
                  </div>
                </button>
              </div>

              {/* Olfactory Summary */}
              <div className="space-y-2 text-xs border-t border-gold/15 pt-3">
                <div className="flex items-start gap-2">
                  <span className="font-cinzel text-gold uppercase tracking-wider min-w-[60px]">
                    {language === 'ar' ? 'المقدمة:' : 'Top:'}
                  </span>
                  <span className="text-champagne/85 font-light">{disp.topNotes}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-cinzel text-gold uppercase tracking-wider min-w-[60px]">
                    {language === 'ar' ? 'القلب:' : 'Heart:'}
                  </span>
                  <span className="text-champagne/85 font-light">{disp.heartNotes}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-cinzel text-gold uppercase tracking-wider min-w-[60px]">
                    {language === 'ar' ? 'القاعدة:' : 'Base:'}
                  </span>
                  <span className="text-champagne/85 font-light">{disp.baseNotes}</span>
                </div>
              </div>

              {/* Price & Purchase Buttons */}
              <div className="pt-5 mt-4 border-t border-gold/20 space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex-1">
                    <div className="font-cinzel text-2xl font-bold text-gold-emboss">
                      {formatPrice(currentMusk.price)}
                    </div>
                    <div className="text-[10px] text-champagne/50 uppercase tracking-widest">
                      {disp.concentration}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={(currentMusk.stock ?? 20) <= 0}
                    onClick={() => onAddToCart(currentMusk)}
                    className="px-5 py-3 rounded-full bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs uppercase tracking-wider font-bold hover:scale-105 transition-all flex items-center gap-2 shadow-lg shadow-gold/20 disabled:opacity-40 disabled:pointer-events-none"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      {(currentMusk.stock ?? 20) <= 0
                        ? language === 'ar'
                          ? 'نفدت الكمية'
                          : 'Sold Out'
                        : language === 'ar'
                        ? 'أضف للحقيبة'
                        : 'Add to Bag'}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={(currentMusk.stock ?? 20) <= 0}
                    aria-label={language === 'ar' ? 'نقش ذهبي عيار ٢٤' : '24K Gold Engraving'}
                    onClick={() => onOpenEngravingModal(currentMusk)}
                    className="p-3 rounded-full glass-panel border border-gold/40 text-gold hover:border-gold hover:text-white transition-all disabled:opacity-40 disabled:pointer-events-none"
                  >
                    <Feather className="w-4 h-4" />
                  </button>
                </div>

                {/* WhatsApp Product Order */}
                <WhatsAppProductButton
                  productId={currentMusk.id}
                  productName={currentMusk.nameEn}
                  arabicName={currentMusk.arabicName}
                  price={currentMusk.price}
                  volume={currentMusk.volume}
                  outOfStock={(currentMusk.stock ?? 20) <= 0}
                  variant="card"
                />
              </div>
            </div>

            {/* Quick Link to complete set */}
            <div className="glass-panel p-4 rounded-2xl border border-gold/25 flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gold/15 border border-gold/40 flex items-center justify-center text-gold flex-shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-cinzel text-xs text-white font-bold uppercase tracking-wider">
                    {language === 'ar'
                      ? 'صندوق المجموعة الكاملة (١٢ عطراً)'
                      : 'The Celestial 12-Flacon Coffret'}
                  </div>
                  <div className="text-[11px] text-champagne/70 font-light">
                    {language === 'ar'
                      ? '١٢ زجاجة × ٢٥ مل مع قاعدة عرض دوارة مذهبة'
                      : 'All 12 x 25ml elixirs on rotating brass astrolabe'}
                  </div>
                </div>
              </div>
              <button
                onClick={onOpenDiscoveryModal}
                className="px-3.5 py-2 bg-gold/20 hover:bg-gold/30 text-gold text-xs font-cinzel uppercase tracking-wider rounded-xl border border-gold/40 flex items-center gap-1.5 transition-colors flex-shrink-0"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'عرض' : 'View'}</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
