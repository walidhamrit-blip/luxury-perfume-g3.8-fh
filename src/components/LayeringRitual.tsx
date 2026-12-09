import React, { useState } from 'react';
import { Layers, Sparkles, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import { MuskFragrance } from '../types';
import { luxuryAudio } from '../services/audio';
import { useStore } from '../context/StoreContext';
import { getMuskDisplay } from '../utils/i18n';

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
  const { language, musks, formatPrice } = useStore();
  const defaultCompanion =
    musks.find((m) => m.id === currentMusk.pairingWith) || musks[0];
  const [secondaryMusk, setSecondaryMusk] = useState<MuskFragrance>(defaultCompanion);

  const handleSelectCompanion = (musk: MuskFragrance) => {
    luxuryAudio.playChime(1.2);
    setSecondaryMusk(musk);
  };

  const disp1 = getMuskDisplay(currentMusk, language);
  const disp2 = getMuskDisplay(secondaryMusk, language);
  const duoPrice = currentMusk.price + secondaryMusk.price - 30;

  return (
    <section className="py-20 bg-burgundy-texture border-y border-gold/20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel border border-gold/30 text-gold text-xs uppercase tracking-[0.22em] font-cinzel mb-3" dir="ltr">
            <Layers className="w-3.5 h-3.5 text-gold-light" />
            <span>LA DOLCE MAISON — LAYERING ALCHEMY</span>
          </div>
          <h2
            className={`${
              language === 'ar' ? 'font-arabic-ui' : 'font-cinzel'
            } text-3xl sm:text-5xl font-bold text-white tracking-wide mb-2`}
          >
            {language === 'ar'
              ? 'طقوس مزج العطور الملكية (Layering)'
              : 'Imperial Scent Layering Ritual'}
          </h2>
          {language === 'bilingual' && (
            <p className="font-arabic-ui text-lg text-gold-light font-semibold">
              فن مزج عطرين من المسك لابتكار بصمتك الخاصة
            </p>
          )}
        </div>

        <div className="glass-panel-glow p-8 sm:p-10 rounded-3xl border border-gold/30 max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-11 gap-6 items-center">
            
            {/* Primary Musk */}
            <div
              onClick={() => onSelectMusk(currentMusk)}
              className="md:col-span-5 text-center p-6 rounded-2xl glass-panel border border-gold/30 relative cursor-pointer hover:border-gold transition-colors"
            >
              <span className="text-[10px] font-cinzel uppercase tracking-widest text-gold font-bold block mb-2">
                {language === 'ar' ? 'العطر الأساسي على البشرة' : 'First Layer (Pulse Points)'}
              </span>
              <div
                className="w-14 h-14 mx-auto rounded-full mb-3 shadow-lg flex items-center justify-center border-2 border-white/20"
                style={{ backgroundColor: currentMusk.colorHex }}
              >
                <span className="font-amiri text-lg text-white font-bold">1</span>
              </div>
              <div className="font-cinzel text-lg font-bold text-white">{disp1.primaryTitle}</div>
              {disp1.secondaryTitle && (
                <div className="font-amiri text-lg text-gold-light font-bold">
                  {disp1.secondaryTitle}
                </div>
              )}
              <div className="text-xs font-cormorant italic text-gold-light mt-1">
                {disp1.subTitle}
              </div>
            </div>

            {/* + Symbol */}
            <div className="md:col-span-1 flex justify-center py-2">
              <div className="w-12 h-12 rounded-full bg-gold/20 border border-gold flex items-center justify-center text-gold shadow-[0_0_20px_rgba(212,175,55,0.4)]">
                <Plus className="w-6 h-6" />
              </div>
            </div>

            {/* Secondary Musk */}
            <div className="md:col-span-5 text-center p-6 rounded-2xl glass-panel border border-gold/30 relative">
              <span className="text-[10px] font-cinzel uppercase tracking-widest text-gold font-bold block mb-2">
                {language === 'ar' ? 'العطر المكمل للهالة والفوحان' : 'Second Layer (Silk Halo)'}
              </span>
              <div
                className="w-14 h-14 mx-auto rounded-full mb-3 shadow-lg flex items-center justify-center border-2 border-white/20"
                style={{ backgroundColor: secondaryMusk.colorHex }}
              >
                <span className="font-amiri text-lg text-white font-bold">2</span>
              </div>
              <div className="font-cinzel text-lg font-bold text-white">{disp2.primaryTitle}</div>
              {disp2.secondaryTitle && (
                <div className="font-amiri text-lg text-gold-light font-bold">
                  {disp2.secondaryTitle}
                </div>
              )}
              <div className="text-xs font-cormorant italic text-gold-light mt-1">
                {disp2.subTitle}
              </div>
            </div>

          </div>

          {/* Quick Selector for 2nd Musk */}
          <div className="mt-7 pt-5 border-t border-gold/20">
            <div className="text-xs font-cinzel uppercase tracking-widest text-gold text-center mb-3">
              {language === 'ar'
                ? 'اختر عطراً ثانياً لتجربة التناغم:'
                : 'Select a companion musk for your duo:'}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {musks.map((musk) => {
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
                    <span>{language === 'ar' ? musk.arabicName : musk.nameEn.replace(' Musk', '')}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Result & Duo Order */}
          <div className="mt-7 p-6 rounded-2xl bg-burgundy-950/80 border border-gold/40 text-center space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-cinzel uppercase tracking-widest text-gold font-bold">
              <Sparkles className="w-4 h-4 text-gold-light" />
              <span>{language === 'ar' ? 'نتيجة المزج العطري' : 'Layering Result'}</span>
            </div>

            <p className="font-cormorant italic text-lg sm:text-xl text-white max-w-2xl mx-auto">
              « {disp1.layeringEffect} »
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-6">
              <div>
                <div className="flex items-center gap-2 justify-center">
                  <span className="text-xs text-champagne/50 line-through">
                    {formatPrice(currentMusk.price + secondaryMusk.price)}
                  </span>
                  <span className="font-cinzel text-2xl font-bold text-gold-emboss">
                    {formatPrice(duoPrice)}
                  </span>
                </div>
                <div className="text-[10px] font-cinzel text-gold-light uppercase tracking-widest">
                  {language === 'ar'
                    ? `خصم الثنائي الملكي (${formatPrice(30)} موفرة)`
                    : `Imperial Duo Privilege (Save ${formatPrice(30)})`}
                </div>
              </div>

              <button
                type="button"
                disabled={(currentMusk.stock ?? 20) <= 0 || (secondaryMusk.stock ?? 20) <= 0}
                onClick={() => {
                  onAddToCart(currentMusk);
                  onAddToCart(secondaryMusk);
                }}
                className="px-7 py-3.5 rounded-full bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-gold/20 flex items-center gap-2 disabled:opacity-40 disabled:pointer-events-none"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {language === 'ar' ? 'اطلب الثنائي الملكي' : 'Acquire Imperial Duo'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
