import React, { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  VolumeX,
  ShoppingBag,
  Key,
  Menu,
  X,
  Compass,
  Crown,
  Globe,
  Check,
  Coins,
} from 'lucide-react';
import { ASSETS } from '../data/perfumes';
import { luxuryAudio } from '../services/audio';
import { useStore, CURRENCY_SYMBOLS } from '../context/StoreContext';
import { LanguageMode, CurrencyCode } from '../types';
import { t, tAlt } from '../utils/i18n';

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
  const { language, setLanguage, settings, setCurrency } = useStore();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [currencyDropdownOpen, setCurrencyDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const currencyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setLangDropdownOpen(false);
      }
      if (currencyRef.current && !currencyRef.current.contains(e.target as Node)) {
        setCurrencyDropdownOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangDropdownOpen(false);
        setCurrencyDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const langOptions: {
    id: LanguageMode;
    shortBadge: string;
    title: string;
    subtitle: string;
  }[] = [
    {
      id: 'bilingual',
      shortBadge: 'DUAL • EN/ع',
      title: 'Bilingual Prestige (EN + عربي)',
      subtitle: '1st-rank Latin design + Arabic clarity',
    },
    {
      id: 'en',
      shortBadge: 'EN',
      title: 'English — Luxury Edition',
      subtitle: 'Pure Latin editorial presentation',
    },
    {
      id: 'ar',
      shortBadge: 'عربي',
      title: 'العربية — مع حفظ اسم الدار اللاتيني',
      subtitle: 'واجهة عربية كاملة مع بقاء LA DOLCE MAISON',
    },
  ];

  const currencies: CurrencyCode[] = ['EUR', 'USD', 'LYD', 'AED', 'SAR'];

  const currentLangObj = langOptions.find((l) => l.id === language) || langOptions[0];

  const handleSelectLanguage = (mode: LanguageMode) => {
    luxuryAudio.playChime(1.15);
    setLanguage(mode);
    setLangDropdownOpen(false);
  };

  const handleSelectCurrency = (code: CurrencyCode) => {
    luxuryAudio.playChime(1.15);
    setCurrency(code);
    setCurrencyDropdownOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-500 ${
        isScrolled
          ? 'glass-panel-glow border-b border-gold/30 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.8)]'
          : 'glass-panel border-b border-gold/15 py-3.5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-2">
        
        {/* Brand Logo with Royal Crest — ALWAYS PRESERVED IN LATIN LETTERS: LA DOLCE MAISON */}
        <a
          href="#"
          dir="ltr"
          className="flex items-center gap-2.5 sm:gap-3 group flex-shrink-0"
          onClick={() => luxuryAudio.playChime(1.0)}
        >
          <div className="relative">
            <img
              src={ASSETS.logoFull}
              alt={tAlt(
                language,
                'LA DOLCE MAISON Royal Crest',
                'شعار دار LA DOLCE MAISON الملكي'
              )}
              width={400}
              height={400}
              decoding="async"
              fetchPriority="high"
              className="h-11 sm:h-13 w-auto object-contain drop-shadow-[0_2px_15px_rgba(212,175,55,0.45)] transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <div className="text-left">
            <span className="font-cinzel text-xs sm:text-base tracking-[0.22em] text-gold-emboss uppercase font-bold block leading-none">
              LA DOLCE MAISON
            </span>
            {language === 'ar' ? (
              <span className="font-arabic-ui text-[10px] sm:text-[11px] text-gold-light/85 block mt-1">
                دار العطور ومستحضرات التجميل الملكية
              </span>
            ) : language === 'bilingual' ? (
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="font-cormorant italic text-[11px] text-gold-light/80 hidden sm:inline">
                  Haute Parfumerie & Couture Beauty
                </span>
                <span className="text-gold/40 text-[10px] hidden sm:inline">•</span>
                <span className="font-arabic-ui text-[10px] text-gold-light/85">
                  عطور وتجميل فاخر
                </span>
              </div>
            ) : (
              <span className="font-cormorant italic text-xs text-gold-light/75 tracking-wider block mt-0.5">
                Florentine Haute Parfumerie & Beauty
              </span>
            )}
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav className="hidden xl:flex items-center gap-6 text-xs text-champagne/85">
          <a
            href="#musk-zodiac"
            className="hover:text-gold transition-colors duration-300 py-1 border-b border-transparent hover:border-gold/50 flex flex-col items-center"
          >
            {language === 'ar' ? (
              <span className="font-arabic-ui font-semibold text-xs">مجموعة المسك ١٢</span>
            ) : (
              <>
                <span className="font-cinzel tracking-[0.16em] uppercase text-[11px]">12 Musks</span>
                {language === 'bilingual' && (
                  <span className="font-arabic-ui text-[10px] text-gold-light/75 leading-tight">
                    المسك الملكي
                  </span>
                )}
              </>
            )}
          </a>

          <a
            href="#catalogue"
            className="hover:text-gold transition-colors duration-300 py-1 border-b border-transparent hover:border-gold/50 flex flex-col items-center"
          >
            {language === 'ar' ? (
              <span className="font-arabic-ui font-semibold text-xs">أقسام التجميل والعطور</span>
            ) : (
              <>
                <span className="font-cinzel tracking-[0.16em] uppercase text-[11px]">
                  Beauty & Collections
                </span>
                {language === 'bilingual' && (
                  <span className="font-arabic-ui text-[10px] text-gold-light/75 leading-tight">
                    العطور والتجميل
                  </span>
                )}
              </>
            )}
          </a>

          <button
            type="button"
            onClick={onOpenDiscoveryModal}
            className="hover:text-gold transition-colors duration-300 py-1 flex flex-col items-center"
          >
            {language === 'ar' ? (
              <span className="font-arabic-ui font-semibold text-xs">صندوق إبراق الدائري</span>
            ) : (
              <>
                <span className="font-cinzel tracking-[0.16em] uppercase text-[11px]">
                  Celestial Set
                </span>
                {language === 'bilingual' && (
                  <span className="font-arabic-ui text-[10px] text-gold-light/75 leading-tight">
                    الصندوق الملكي
                  </span>
                )}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenConcierge}
            className="hover:text-gold transition-colors duration-300 py-1 flex flex-col items-center"
          >
            <div className="flex items-center gap-1">
              <Crown className="w-3 h-3 text-gold-light" />
              {language === 'ar' ? (
                <span className="font-arabic-ui font-semibold text-xs">الصالون الخاص</span>
              ) : (
                <span className="font-cinzel tracking-[0.16em] uppercase text-[11px]">
                  VIP Salon
                </span>
              )}
            </div>
            {language === 'bilingual' && (
              <span className="font-arabic-ui text-[10px] text-gold-light/75 leading-tight">
                استشارة خاصة
              </span>
            )}
          </button>
        </nav>

        {/* Right Action Icons: Language Switcher, Currency Converter, Quiz, Sound, Keyhole, Cart */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          
          {/* 3-MODE LANGUAGE SELECTOR */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              aria-label={t(language, 'Change language and display mode', 'تغيير اللغة ونمط العرض')}
              aria-expanded={langDropdownOpen}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-full glass-panel-glow border border-gold/45 hover:border-gold text-gold text-[11px] font-cinzel tracking-wider transition-all hover:scale-105 shadow-sm"
            >
              <Globe className="w-3.5 h-3.5 text-gold-light flex-shrink-0" />
              <span className="font-bold whitespace-nowrap">{currentLangObj.shortBadge}</span>
            </button>

            {langDropdownOpen && (
              <div
                dir="ltr"
                className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#160309]/98 backdrop-blur-2xl border border-gold/50 shadow-[0_20px_50px_rgba(0,0,0,0.95)] p-2 z-50 space-y-1"
              >
                <div className="px-3 py-1.5 border-b border-gold/20 flex items-center justify-between">
                  <span className="font-cinzel text-[10px] uppercase tracking-[0.2em] text-gold font-bold">
                    Design & Language Mode
                  </span>
                  <span className="text-[9px] text-champagne/50 font-cinzel">LA DOLCE MAISON</span>
                </div>
                {langOptions.map((opt) => {
                  const active = opt.id === language;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectLanguage(opt.id)}
                      className={`w-full text-left p-2.5 rounded-xl transition-all flex items-start justify-between gap-2 border ${
                        active
                          ? 'bg-gold/20 border-gold text-white'
                          : 'border-transparent hover:bg-white/5 text-champagne/80'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold text-gold-light flex items-center gap-1.5">
                          <span>{opt.title}</span>
                        </div>
                        <div className="text-[10px] text-champagne/65 mt-0.5 leading-snug">
                          {opt.subtitle}
                        </div>
                      </div>
                      {active && <Check className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* CURRENCY CONVERTER SELECTOR (Real rate conversion) */}
          <div className="relative hidden sm:block" ref={currencyRef}>
            <button
              type="button"
              onClick={() => setCurrencyDropdownOpen(!currencyDropdownOpen)}
              aria-label={t(language, 'Select Currency', 'اختر العملة')}
              aria-expanded={currencyDropdownOpen}
              className="flex items-center gap-1 px-2.5 py-2 rounded-full glass-panel border border-gold/35 hover:border-gold text-gold-light text-[11px] font-cinzel font-bold tracking-wider transition-all"
            >
              <Coins className="w-3.5 h-3.5 text-gold" />
              <span>{settings.currency}</span>
            </button>

            {currencyDropdownOpen && (
              <div
                dir="ltr"
                className="absolute right-0 mt-2 w-48 rounded-2xl bg-[#160309]/98 backdrop-blur-2xl border border-gold/50 shadow-2xl p-2 z-50 space-y-1"
              >
                <div className="px-2.5 py-1 border-b border-gold/20 text-[10px] font-cinzel uppercase tracking-wider text-gold font-bold">
                  Currency & Rate
                </div>
                {currencies.map((code) => {
                  const active = settings.currency === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => handleSelectCurrency(code)}
                      className={`w-full px-3 py-2 rounded-xl text-xs font-cinzel flex items-center justify-between transition-colors ${
                        active
                          ? 'bg-gold/20 text-gold font-bold border border-gold/50'
                          : 'text-champagne/80 hover:bg-white/5'
                      }`}
                    >
                      <span>
                        {code} ({CURRENCY_SYMBOLS[code]})
                      </span>
                      <span className="text-[10px] text-champagne/55">
                        ×{settings.rates[code]}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Olfactory Quiz Trigger */}
          <button
            type="button"
            onClick={onOpenQuiz}
            aria-label={t(language, 'Open Scent Finder Quiz', 'افتح اختبار العطر الشخصي')}
            className="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-full glass-panel border border-gold/30 hover:border-gold text-gold text-[11px] font-cinzel uppercase tracking-wider transition-all"
          >
            <Compass className="w-3.5 h-3.5" />
            <span className="hidden 2xl:inline">
              {language === 'ar' ? 'اختبار العطر' : 'Scent Quiz'}
            </span>
          </button>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={
              soundEnabled
                ? t(language, 'Mute ambient sound', 'كتم الصوت المحيطي')
                : t(language, 'Enable ambient sound', 'تفعيل الصوت المحيطي')
            }
            className={`hidden sm:flex p-2 rounded-full border transition-all ${
              soundEnabled
                ? 'border-gold text-gold bg-gold/15 shadow-[0_0_15px_rgba(212,175,55,0.3)]'
                : 'border-white/20 text-champagne/40 hover:text-champagne hover:border-gold/50'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Keyhole Portal Re-lock */}
          <button
            type="button"
            onClick={onLockPortal}
            aria-label={t(language, 'Replay Golden Keyhole Intro', 'إعادة عرض بوابة المفتاح الذهبي')}
            className="hidden sm:flex p-2 rounded-full border border-gold/30 hover:border-gold text-gold/80 hover:text-gold transition-colors"
          >
            <Key className="w-4 h-4" />
          </button>

          {/* Cart Bag with Badge */}
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={t(
              language,
              `Open shopping bag (${cartCount} items)`,
              `فتح حقيبة التسوق (${cartCount} منتجات)`
            )}
            className="relative flex items-center gap-1.5 px-3.5 py-2 rounded-full glass-panel-glow border border-gold/40 hover:border-gold text-gold transition-all duration-300 hover:scale-105 shadow-md shadow-gold/15"
          >
            <ShoppingBag className="w-4 h-4 text-gold-light" />
            <span className="hidden sm:inline font-cinzel text-xs tracking-wider uppercase font-bold text-white">
              {language === 'ar' ? 'الحقيبة' : 'Bag'}
            </span>
            {cartCount > 0 && (
              <span className="w-5 h-5 flex items-center justify-center rounded-full bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-bold text-[10px] shadow-md animate-pulse">
                {cartCount}
              </span>
            )}
          </button>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={
              mobileMenuOpen
                ? t(language, 'Close navigation menu', 'إغلاق القائمة')
                : t(language, 'Open navigation menu', 'فتح القائمة')
            }
            aria-expanded={mobileMenuOpen}
            className="xl:hidden p-2 rounded-lg text-champagne/80 hover:text-gold"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden glass-panel-glow border-t border-gold/25 px-6 py-5 mt-2 space-y-3">
          {/* Quick Language Switcher Pills on Mobile */}
          <div className="pb-3 border-b border-gold/20 space-y-2.5">
            <div className="text-[10px] font-cinzel uppercase tracking-widest text-gold">
              Language / اللغة
            </div>
            <div className="grid grid-cols-3 gap-2" dir="ltr">
              {langOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectLanguage(opt.id)}
                  className={`py-2 px-2 rounded-xl text-[10px] font-bold border text-center transition-all ${
                    language === opt.id
                      ? 'bg-gold text-burgundy-950 border-gold'
                      : 'glass-panel text-champagne/80 border-gold/25'
                  }`}
                >
                  {opt.shortBadge}
                </button>
              ))}
            </div>

            {/* Mobile Currency Selector */}
            <div className="flex items-center gap-1.5 pt-1" dir="ltr">
              {currencies.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleSelectCurrency(code)}
                  className={`flex-1 py-1.5 rounded-lg text-[10px] font-cinzel font-bold border ${
                    settings.currency === code
                      ? 'bg-gold/25 border-gold text-gold'
                      : 'border-gold/20 text-champagne/70'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          <a
            href="#musk-zodiac"
            onClick={() => setMobileMenuOpen(false)}
            className="block font-cinzel text-xs uppercase tracking-widest text-white hover:text-gold py-1.5"
          >
            {language === 'ar' ? 'مجموعة المسك الملكي ١٢' : '12 Imperial Musks • المسك الملكي'}
          </a>
          <a
            href="#catalogue"
            onClick={() => setMobileMenuOpen(false)}
            className="block font-cinzel text-xs uppercase tracking-widest text-white hover:text-gold py-1.5"
          >
            {language === 'ar'
              ? 'جميع أقسام العطور والتجميل'
              : 'All Beauty & Perfume Categories • الأقسام'}
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenDiscoveryModal();
            }}
            className="block text-left w-full font-cinzel text-xs uppercase tracking-widest text-white hover:text-gold py-1.5"
          >
            {language === 'ar' ? 'صندوق إبراق الدائري الفاخر' : 'Celestial 12-Flacon Coffret'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenQuiz();
            }}
            className="block text-left w-full font-cinzel text-xs uppercase tracking-widest text-gold py-1.5 flex items-center gap-2"
          >
            <Compass className="w-4 h-4" />
            <span>{language === 'ar' ? 'اكتشف عطرك المناسب' : 'Olfactory Profile Quiz'}</span>
          </button>
        </div>
      )}
    </header>
  );
};
