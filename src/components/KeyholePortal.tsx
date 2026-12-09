import React, { useState, useEffect } from 'react';
import { Key, Sparkles, Lock, Volume2 } from 'lucide-react';
import { luxuryAudio } from '../services/audio';
import { ASSETS } from '../data/perfumes';
import { useStore } from '../context/StoreContext';
import { LanguageMode } from '../types';
import { t, tAlt } from '../utils/i18n';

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
  const { language, setLanguage } = useStore();
  const [isUnlocking, setIsUnlocking] = useState(false);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onUnlock();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onUnlock]);

  const handleUnlock = () => {
    if (isUnlocking) return;
    setIsUnlocking(true);
    luxuryAudio.playKeyholeUnlock();

    setTimeout(() => {
      onUnlock();
    }, 900);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="LA DOLCE MAISON Sanctuary Portal"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#0d0104] transition-all duration-1000 ease-in-out px-4 select-none ${
        isUnlocking ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(104,24,47,0.45)_0%,rgba(14,2,5,0.95)_70%)] pointer-events-none" />
      <div className="absolute inset-0 bg-burgundy-texture opacity-60 pointer-events-none" />

      {/* Top Controls: Language Mode Switcher + Skip + Sound */}
      <div
        className="absolute top-5 left-4 right-4 sm:left-8 sm:right-8 z-20 flex flex-wrap items-center justify-between gap-2"
        dir="ltr"
      >
        <div className="flex items-center gap-1.5 bg-burgundy-950/70 backdrop-blur-md p-1 rounded-full border border-gold/35">
          {(
            [
              { id: 'bilingual', label: 'DUAL (EN + عربي)' },
              { id: 'en', label: 'ENGLISH' },
              { id: 'ar', label: 'العربية' },
            ] as { id: LanguageMode; label: string }[]
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                luxuryAudio.playChime(1.1);
                setLanguage(opt.id);
              }}
              className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all ${
                language === opt.id
                  ? 'bg-gold text-burgundy-950 shadow-sm'
                  : 'text-champagne/75 hover:text-gold'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onUnlock}
            aria-label={t(language, 'Skip portal intro', 'تخطي المقدمة')}
            className="px-3.5 py-1.5 rounded-full border border-gold/40 hover:border-gold text-xs font-cinzel uppercase text-gold-light hover:bg-gold hover:text-burgundy-950 transition-all backdrop-blur-md bg-burgundy-900/50"
          >
            {t(language, 'Skip →', 'تخطي ←', 'Skip • تخطي →')}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-gold/30 hover:border-gold text-xs font-cinzel uppercase text-champagne/80 hover:text-gold transition-colors backdrop-blur-md bg-burgundy-900/40"
          >
            <Volume2 className={`w-3.5 h-3.5 ${soundEnabled ? 'text-gold' : 'text-champagne/40'}`} />
            <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
          </button>
        </div>
      </div>

      <div className="relative z-10 max-w-xl w-full text-center flex flex-col items-center mt-8">
        <div className="mb-3 flex items-center justify-center">
          <img
            src={ASSETS.logoFull}
            alt={tAlt(
              language,
              'LA DOLCE MAISON Royal Emblem',
              'الشعار الملكي لدار LA DOLCE MAISON'
            )}
            width={400}
            height={400}
            decoding="async"
            fetchPriority="high"
            className="h-14 sm:h-16 w-auto object-contain drop-shadow-[0_4px_20px_rgba(212,175,55,0.45)] animate-float"
          />
        </div>

        {/* Ornate Bronze Keyhole Shield */}
        <div
          onClick={handleUnlock}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleUnlock();
            }
          }}
          className="relative mb-7 cursor-pointer group"
          role="button"
          tabIndex={0}
          aria-label={t(
            language,
            'Unlock LA DOLCE MAISON Boutique',
            'فتح بوابة متجر LA DOLCE MAISON'
          )}
        >
          <div className="absolute -inset-10 bg-gradient-to-r from-gold/30 via-amber-400/25 to-gold/30 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-1000 animate-pulse-glow" />

          <div className="relative z-10 w-40 sm:w-48 h-64 sm:h-72 rounded-3xl overflow-hidden p-1.5 border-2 border-gold/40 shadow-[0_0_65px_rgba(212,175,55,0.35)] group-hover:border-gold transition-all duration-700 group-hover:scale-[1.03]">
            <img
              src={ASSETS.keyholeShield}
              alt={tAlt(
                language,
                'LA DOLCE MAISON Florentine Golden Keyhole',
                'بوابة المفتاح الفلورنسي الذهبي لدار LA DOLCE MAISON'
              )}
              width={1050}
              height={700}
              decoding="async"
              fetchPriority="high"
              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-burgundy-950 via-transparent to-burgundy-950/40 opacity-70" />

            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="relative flex flex-col items-center">
                <div className="w-5 h-5 rounded-full bg-gold-light/95 blur-[1px] shadow-[0_0_25px_#fff3be] animate-light-beams" />
                <div className="w-2.5 h-14 bg-gradient-to-b from-gold-light/95 to-gold/80 blur-[1px] rounded-b-full shadow-[0_0_30px_#fbf0b9] -mt-1" />
              </div>
            </div>
          </div>

          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-gold via-gold-light to-gold px-5 py-1.5 rounded-full text-burgundy-950 text-xs font-cinzel font-bold uppercase tracking-widest shadow-xl flex items-center gap-2 whitespace-nowrap group-hover:scale-110 transition-transform duration-300">
            <Key className="w-3.5 h-3.5" />
            <span>
              {language === 'ar' ? 'افتح البوابة الذهبية' : 'Turn the Golden Key'}
            </span>
          </div>
        </div>

        {/* Brand Headline — ALWAYS PRESERVED IN LATIN LETTERS */}
        <h1
          dir="ltr"
          className="font-cinzel text-3xl sm:text-5xl tracking-[0.25em] text-gold-emboss uppercase mb-1.5 font-bold drop-shadow"
        >
          LA DOLCE MAISON
        </h1>

        {language === 'ar' ? (
          <>
            <p className="font-arabic-ui text-lg sm:text-2xl text-gold-light/95 mb-3 font-semibold">
              « دار العطور الملكية ومستحضرات التجميل الفاخرة »
            </p>
            <p className="font-arabic-ui text-xs sm:text-sm text-champagne/75 max-w-lg mx-auto mb-7 leading-relaxed">
              ادخل إلى عالم العطور الإمبراطورية، مسك إبراق بـ ١٢ لوناً، دهن العود المعتق، والمكياج والعناية بالبشرة بالذهب عيار ٢٤.
            </p>
          </>
        ) : language === 'en' ? (
          <>
            <p className="font-cormorant italic text-xl sm:text-2xl text-gold-light/90 mb-3 font-light">
              “Where sacred royal musk meets Renaissance gold & couture beauty”
            </p>
            <p className="text-xs tracking-[0.18em] text-champagne/70 uppercase max-w-lg mx-auto mb-7 font-light leading-relaxed">
              Enter our sanctuary of 12 imperial IBRAQ fragrances, aged oud attars, couture makeup & 24K cellular skincare.
            </p>
          </>
        ) : (
          <>
            <p className="font-cormorant italic text-xl sm:text-2xl text-gold-light/95 mb-1 font-light">
              “Haute Parfumerie, Royal Oud & Couture Beauty Sanctuary”
            </p>
            <p className="font-arabic-ui text-sm sm:text-base text-gold-light/85 mb-5 font-medium">
              دار العطور الإمبراطورية ومستحضرات التجميل والعناية الفاخرة
            </p>
          </>
        )}

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <button
            type="button"
            onClick={handleUnlock}
            className="group relative px-8 py-4 overflow-hidden rounded-full border border-gold/60 text-gold hover:text-burgundy-950 transition-all duration-500 font-cinzel text-xs tracking-[0.25em] uppercase font-bold shadow-[0_0_30px_rgba(212,175,55,0.25)] hover:shadow-[0_0_45px_rgba(212,175,55,0.5)]"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-gold via-gold-light to-gold translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out" />
            <span className="relative z-10 flex items-center gap-3">
              <Lock className="w-4 h-4 group-hover:hidden" />
              <Key className="w-4 h-4 hidden group-hover:inline-block" />
              <span>
                {language === 'ar'
                  ? 'الدخول إلى المتجر الملكي'
                  : language === 'en'
                  ? 'Enter the Royal Boutique'
                  : 'Enter Boutique • دخول المتجر'}
              </span>
              <Sparkles className="w-4 h-4 text-gold-light group-hover:text-burgundy-950" />
            </span>
          </button>

          <button
            type="button"
            onClick={onUnlock}
            className="text-xs font-cinzel uppercase text-champagne/65 hover:text-gold tracking-[0.18em] transition-colors py-2 px-4"
          >
            {t(language, 'Skip Intro →', 'تخطي المقدمة ←', 'Skip / تخطي →')}
          </button>
        </div>
      </div>
    </div>
  );
};
