import React, { useState } from 'react';
import { Wind, Clock, Sparkles, Droplets, Volume2 } from 'lucide-react';
import { MuskFragrance } from '../types';
import { luxuryAudio } from '../services/audio';
import { useStore } from '../context/StoreContext';
import { getMuskDisplay } from '../utils/i18n';

interface OlfactoryPyramidProps {
  musk: MuskFragrance;
}

export const OlfactoryPyramid: React.FC<OlfactoryPyramidProps> = ({ musk }) => {
  const { language } = useStore();
  const [activeTier, setActiveTier] = useState<'all' | 'top' | 'heart' | 'base'>('all');
  const [isSpraying, setIsSpraying] = useState(false);
  const disp = getMuskDisplay(musk, language);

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
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel border border-gold/30 text-gold text-xs uppercase tracking-[0.22em] font-cinzel mb-3" dir="ltr">
          <Droplets className="w-3.5 h-3.5 text-gold-light" />
          <span>LA DOLCE MAISON — OLFACTORY ARCHITECTURE</span>
        </div>

        <h2
          className={`${
            language === 'ar' ? 'font-arabic-ui' : 'font-cinzel'
          } text-3xl sm:text-5xl font-bold text-white tracking-wide mb-2`}
        >
          {language === 'ar'
            ? `الهرم العطري لـ ${musk.arabicName}`
            : `Olfactory Awakening of ${musk.nameEn}`}
        </h2>

        {language === 'bilingual' && (
          <p className="font-arabic-ui text-lg text-gold-light font-semibold mb-1">
            الهرم العطري ومراحل الفوحان — {musk.arabicName}
          </p>
        )}

        <p className="font-cormorant italic text-xl text-gold-light/85">
          {language === 'ar'
            ? '« سيمفونية عطرية من ثلاث مراحل تتفاعل مع دفء بشرتك لتكشف أسرارها »'
            : '“A three-movement symphony blossoming upon the warmth of your skin”'}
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
            <span>
              {isSpraying
                ? language === 'ar'
                  ? 'جاري نثر الرذاذ العطري...'
                  : 'Crystalline Mist...'
                : language === 'ar'
                ? 'تجربة رذاذ العطر الصوتي'
                : 'Experience Virtual Mist'}
            </span>
            <Volume2 className="w-3.5 h-3.5 text-gold/70" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left Column: Visual Pyramid Tiers */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="w-full max-w-sm space-y-3">
            
            <div
              onClick={() => setActiveTier(activeTier === 'top' ? 'all' : 'top')}
              className={`p-4 rounded-2xl border transition-all cursor-pointer text-center relative overflow-hidden ${
                activeTier === 'top' || activeTier === 'all'
                  ? 'border-gold/60 glass-panel-glow bg-gold/10'
                  : 'border-white/10 glass-panel opacity-60'
              }`}
            >
              <div className="text-[10px] font-cinzel uppercase tracking-[0.2em] text-gold font-bold">
                {language === 'ar' ? 'المرحلة الأولى — مقدمة العطر' : 'Movement I — Top Notes • المقدمة'}
              </div>
              <div className="text-[11px] text-champagne/85 font-light mt-1.5">
                {disp.topNotes}
              </div>
              <div className="text-[9px] text-gold-light/60 font-cinzel uppercase mt-2 flex items-center justify-center gap-1">
                <Clock className="w-3 h-3" />
                <span>0 — 15 min</span>
              </div>
            </div>

            <div
              onClick={() => setActiveTier(activeTier === 'heart' ? 'all' : 'heart')}
              className={`p-5 rounded-2xl border transition-all cursor-pointer text-center relative overflow-hidden ${
                activeTier === 'heart' || activeTier === 'all'
                  ? 'border-gold glass-panel-glow bg-burgundy-900/60'
                  : 'border-white/10 glass-panel opacity-60'
              }`}
            >
              <div className="text-[10px] font-cinzel uppercase tracking-[0.2em] text-gold font-bold">
                {language === 'ar' ? 'المرحلة الثانية — قلب العطر' : 'Movement II — Heart Notes • القلب'}
              </div>
              <div className="text-xs text-champagne/90 font-light mt-1.5">
                {disp.heartNotes}
              </div>
              <div className="text-[9px] text-gold-light/60 font-cinzel uppercase mt-2 flex items-center justify-center gap-1">
                <Clock className="w-3 h-3" />
                <span>1 — 6 hours</span>
              </div>
            </div>

            <div
              onClick={() => setActiveTier(activeTier === 'base' ? 'all' : 'base')}
              className={`p-6 rounded-2xl border transition-all cursor-pointer text-center relative overflow-hidden ${
                activeTier === 'base' || activeTier === 'all'
                  ? 'border-gold/80 glass-panel-glow bg-burgundy-950/80'
                  : 'border-white/10 glass-panel opacity-60'
              }`}
            >
              <div className="text-[10px] font-cinzel uppercase tracking-[0.2em] text-gold font-bold">
                {language === 'ar' ? 'المرحلة الثالثة — قاعدة الثبات' : 'Movement III — Base Notes • القاعدة'}
              </div>
              <div className="text-xs text-champagne font-light mt-1.5">
                {disp.baseNotes}
              </div>
              <div className="text-[9px] text-gold-light/70 font-cinzel uppercase mt-2 flex items-center justify-center gap-1">
                <Clock className="w-3 h-3" />
                <span>18 — 24+ hours</span>
              </div>
            </div>

          </div>
        </div>

        {/* Right Column: Performance Meters */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-panel-glow p-8 rounded-3xl border border-gold/30">
            <h3 className="font-cinzel text-xl sm:text-2xl font-bold text-white mb-1">
              {disp.family}
            </h3>
            <p className="font-cormorant italic text-lg text-gold-light mb-5">
              « {disp.character} »
            </p>

            <p className="text-champagne/85 text-sm leading-relaxed font-light mb-3">
              {disp.description}
            </p>
            {language === 'bilingual' && disp.secondaryDescription && (
              <p dir="rtl" className="font-arabic-ui text-xs text-champagne/75 leading-relaxed mb-5">
                {disp.secondaryDescription}
              </p>
            )}

            <div className="space-y-4 pt-4 border-t border-gold/20">
              <div>
                <div className="flex justify-between text-xs font-cinzel uppercase text-champagne/80 mb-1.5">
                  <span>{language === 'ar' ? 'الثبات على البشرة والملابس' : 'Longevity • الثبات'}</span>
                  <span className="text-gold font-bold">18h — 24h</span>
                </div>
                <div className="w-full h-2 rounded-full bg-burgundy-900 overflow-hidden border border-gold/20">
                  <div className="h-full bg-gradient-to-r from-gold-dark via-gold to-gold-light rounded-full w-[95%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-cinzel uppercase text-champagne/80 mb-1.5">
                  <span>{language === 'ar' ? 'قوة الفوحان والانتشار' : 'Projection & Sillage • الفوحان'}</span>
                  <span className="text-gold font-bold">Imperial Trail</span>
                </div>
                <div className="w-full h-2 rounded-full bg-burgundy-900 overflow-hidden border border-gold/20">
                  <div className="h-full bg-gradient-to-r from-gold-dark via-gold to-gold-light rounded-full w-[90%]" />
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-gold/15 flex flex-wrap items-center justify-between gap-3 text-xs font-cinzel uppercase tracking-wider text-champagne/70">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-gold" />
                <span>{language === 'ar' ? 'مكونات نباتية نقية' : 'Pure Botanical Musk'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-gold" />
                <span>{language === 'ar' ? 'لطيف على البشرة' : 'Skin-Safe Elixir'}</span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};
