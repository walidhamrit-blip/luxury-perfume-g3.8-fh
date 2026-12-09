import React, { useState } from 'react';
import { Mail, Check, ArrowRight, ShieldCheck, MapPin, Sparkles } from 'lucide-react';
import { ASSETS } from '../data/perfumes';
import { luxuryAudio } from '../services/audio';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const { language } = useStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    luxuryAudio.playSpray();
    setNewsletterDone(true);
  };

  return (
    <footer className="border-t border-gold/25 bg-[#0b0104] pt-20 pb-12 relative z-20 select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Top: Newsletter */}
        <div className="glass-panel-glow p-8 sm:p-10 rounded-3xl border border-gold/30 max-w-4xl mx-auto text-center relative overflow-hidden">
          <div className="inline-flex items-center gap-2 text-xs font-cinzel uppercase text-gold tracking-widest font-bold mb-2" dir="ltr">
            <Sparkles className="w-4 h-4 text-gold-light" />
            <span>LA DOLCE MAISON — PRIVATE CIRCLE</span>
          </div>
          <h3 className="font-cinzel text-2xl sm:text-3xl font-bold text-white mb-2">
            {language === 'ar'
              ? 'اشترك في القائمة الملكية الخاصة'
              : 'Join the Imperial Maison Registry'}
          </h3>
          <p className="font-cormorant italic text-base sm:text-lg text-gold-light/90 max-w-xl mx-auto mb-6">
            {language === 'ar'
              ? 'احصل على دعوات حصرية للإصدارات النادرة من العطور ومستحضرات التجميل الفاخرة.'
              : 'Receive private invitations to numbered fragrance releases, couture beauty launches & VIP salons.'}
          </p>

          {!newsletterDone ? (
            <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <div className="relative flex-1">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gold/60" />
                <input
                  required
                  type="email"
                  placeholder={language === 'ar' ? 'بريدك الإلكتروني...' : 'Your email address...'}
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="w-full bg-burgundy-950/90 border border-gold/40 rounded-full pl-10 pr-4 py-3 text-xs text-champagne placeholder:text-champagne/40 focus:outline-none focus:border-gold"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-full bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-widest hover:scale-105 transition-all flex items-center justify-center gap-1.5 shadow-md shadow-gold/20"
              >
                <span>{language === 'ar' ? 'اشتراك' : 'Join'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <div className="inline-flex items-center gap-2 text-xs font-cinzel uppercase text-gold bg-gold/15 px-6 py-2.5 rounded-full border border-gold/40">
              <Check className="w-4 h-4" />
              <span>
                {language === 'ar'
                  ? 'تم تسجيل بريدك في السجل الذهبي للدار.'
                  : 'Welcome to the Golden Registry of LA DOLCE MAISON.'}
              </span>
            </div>
          )}
        </div>

        {/* Middle: Brand seal & Departments */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pt-6 border-t border-gold/15">
          
          {/* Col 1: Emblem & Preserved Latin Name */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-3" dir="ltr">
              <img
                src={ASSETS.logoFull}
                alt={
                  language === 'ar'
                    ? 'شعار دار LA DOLCE MAISON'
                    : 'LA DOLCE MAISON Royal Crest'
                }
                width={400}
                height={400}
                loading="lazy"
                decoding="async"
                className="h-14 w-auto object-contain drop-shadow-[0_2px_15px_rgba(212,175,55,0.4)]"
              />
              <span className="font-cinzel text-sm tracking-[0.2em] text-gold-emboss font-bold uppercase">
                LA DOLCE MAISON
              </span>
            </div>
            <p className="font-cormorant italic text-sm text-champagne/75 leading-relaxed">
              {language === 'ar'
                ? '« دار العطور الملكية، المسك النادر، دهن العود المعتق، ومستحضرات التجميل والعناية بالذهب ٢٤ قيراط. »'
                : '“Guardians of the Florentine golden keyhole, 12 rare IBRAQ musks, aged oud & couture beauty rituals.”'}
            </p>
            <div className="flex items-center gap-2 text-[11px] text-gold font-cinzel">
              <ShieldCheck className="w-4 h-4" />
              <span>Haute Parfumerie & Couture Beauty</span>
            </div>
          </div>

          {/* Col 2: Boutiques */}
          <div className="space-y-3">
            <h4 className="font-cinzel text-xs uppercase tracking-widest text-gold font-bold">
              {language === 'ar' ? 'فروع وصالات العرض' : 'Boutiques & Salons'}
            </h4>
            <div className="space-y-2 text-xs text-champagne/70 font-light">
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gold/70 flex-shrink-0 mt-0.5" />
                <span>Tripoli — Royal Flagship Boutique</span>
              </div>
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gold/70 flex-shrink-0 mt-0.5" />
                <span>Florence — Via de' Tornabuoni</span>
              </div>
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gold/70 flex-shrink-0 mt-0.5" />
                <span>Dubai — Downtown Opera Boulevard</span>
              </div>
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gold/70 flex-shrink-0 mt-0.5" />
                <span>Paris — Place Vendôme Salon</span>
              </div>
            </div>
          </div>

          {/* Col 3: Beauty & Perfume Categories */}
          <div className="space-y-3">
            <h4 className="font-cinzel text-xs uppercase tracking-widest text-gold font-bold">
              {language === 'ar' ? 'أقسام المتجر' : 'Departments'}
            </h4>
            <ul className="space-y-1.5 text-xs text-champagne/70 font-light">
              <li><a href="#circulaire" className="hover:text-gold transition-colors">12 IBRAQ Musks • مسك إبراق</a></li>
              <li><a href="#catalogue" className="hover:text-gold transition-colors">Royal Oud & Attars • العود الملكي</a></li>
              <li><a href="#catalogue" className="hover:text-gold transition-colors">Couture Makeup • المكياج الفاخر</a></li>
              <li><a href="#catalogue" className="hover:text-gold transition-colors">24K Skincare & Serums • العناية بالبشرة</a></li>
              <li><a href="#catalogue" className="hover:text-gold transition-colors">Hair Mists & Bath Spa • الشعر والجسم</a></li>
            </ul>
          </div>

          {/* Col 4: Services */}
          <div className="space-y-3">
            <h4 className="font-cinzel text-xs uppercase tracking-widest text-gold font-bold">
              {language === 'ar' ? 'خدمات الدار الملكية' : 'VIP Maison Services'}
            </h4>
            <ul className="space-y-1.5 text-xs text-champagne/70 font-light">
              <li>
                <span>
                  {language === 'ar'
                    ? 'طلب فوري ومباشر عبر واتساب'
                    : 'Direct WhatsApp Instant Ordering'}
                </span>
              </li>
              <li>
                <span>
                  {language === 'ar'
                    ? 'حفر مجاني بالذهب عيار ٢٤ على الزجاجة'
                    : 'Complimentary 24K Bottle Engraving'}
                </span>
              </li>
              <li>
                <span>
                  {language === 'ar'
                    ? 'صناديق هدايا ملكية للعرائس والمناسبات'
                    : 'Ceremonial Bridal & VIP Gift Trunks'}
                </span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="border-t border-gold/15 pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] text-champagne/50 font-light gap-4" dir="ltr">
          <div>
            © {new Date().getFullYear()} LA DOLCE MAISON — HAUTE PARFUMERIE & COUTURE BEAUTY. ALL RIGHTS RESERVED.
          </div>
          <div className="font-cinzel text-gold/70 tracking-[0.22em] text-xs">
            TRIPOLI — FLORENCE — DUBAI — PARIS
          </div>
        </div>

      </div>
    </footer>
  );
};
