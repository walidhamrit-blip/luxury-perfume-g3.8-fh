import React from 'react';
import { X, Sparkles, Check, ShoppingBag, ShieldCheck } from 'lucide-react';
import { COLLECTOR_CAROUSEL_SET } from '../data/perfumes';
import { WhatsAppProductButton } from './WhatsAppProductButton';
import { luxuryAudio } from '../services/audio';
import { useStore } from '../context/StoreContext';
import { t, tAlt } from '../utils/i18n';
import { useAccessibleModal } from '../utils/useAccessibleModal';

interface DiscoveryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: typeof COLLECTOR_CAROUSEL_SET) => void;
  cartQtyForSet?: number;
}

export const DiscoveryModal: React.FC<DiscoveryModalProps> = ({
  isOpen,
  onClose,
  onAddToCart,
  cartQtyForSet = 0,
}) => {
  const { language, musks, formatPrice } = useStore();
  const modalRef = useAccessibleModal(isOpen, onClose);

  if (!isOpen) return null;

  const isSoldOut = COLLECTOR_CAROUSEL_SET.stock <= 0;
  const stockLimitReached = !isSoldOut && cartQtyForSet >= COLLECTOR_CAROUSEL_SET.stock;

  const handleAdd = () => {
    if (isSoldOut || stockLimitReached) return;
    luxuryAudio.playSpray();
    onAddToCart(COLLECTOR_CAROUSEL_SET);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md select-none overflow-y-auto"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label={t(
          language,
          COLLECTOR_CAROUSEL_SET.nameEn,
          COLLECTOR_CAROUSEL_SET.arabicName
        )}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-4xl w-full glass-panel-glow rounded-3xl p-6 sm:p-10 border border-gold/40 shadow-[0_0_80px_rgba(212,175,55,0.3)] my-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t(language, 'Close collector set dialog', 'إغلاق نافذة الصندوق الملكي')}
          className="absolute top-6 right-6 p-2 rounded-full text-champagne/60 hover:text-gold transition-colors hover:bg-gold/10"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Circular Coffret Display */}
          <div className="flex flex-col items-center justify-center">
            <div className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-full border-2 border-gold/40 p-3 shadow-[0_20px_50px_rgba(0,0,0,0.9)] bg-burgundy-950/70 group cursor-pointer">
              <div className="absolute inset-0 rounded-full bg-gold/15 blur-xl group-hover:bg-gold/25 transition-all" />
              <img
                src={COLLECTOR_CAROUSEL_SET.image}
                alt={tAlt(
                  language,
                  'The Celestial IBRAQ Circle 12-Flacon Coffret — LA DOLCE MAISON',
                  'صندوق المجموعة الفلكية إبراق ١٢ عطراً — LA DOLCE MAISON'
                )}
                width={800}
                height={800}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-contain rounded-full animate-spin-slow group-hover:[animation-play-state:paused]"
              />
            </div>
          </div>

          {/* Details & Inclusions */}
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/20 border border-gold/40 text-gold text-xs font-cinzel uppercase tracking-widest font-bold" dir="ltr">
              <Sparkles className="w-3.5 h-3.5" />
              <span>LA DOLCE MAISON — COLLECTOR</span>
            </div>

            <h3 className="font-cinzel text-2xl sm:text-3xl font-bold text-white tracking-wide">
              {language === 'ar' ? COLLECTOR_CAROUSEL_SET.arabicName : COLLECTOR_CAROUSEL_SET.nameEn}
            </h3>

            {language === 'bilingual' && (
              <div className="font-arabic-ui text-lg text-gold-light font-semibold">
                {COLLECTOR_CAROUSEL_SET.arabicName}
              </div>
            )}

            <p className="text-xs sm:text-sm text-champagne/85 leading-relaxed font-light">
              {language === 'ar'
                ? COLLECTOR_CAROUSEL_SET.descriptionAr
                : COLLECTOR_CAROUSEL_SET.descriptionEn}
            </p>

            {language === 'bilingual' && (
              <p dir="rtl" className="font-arabic-ui text-xs text-champagne/70 leading-relaxed">
                {COLLECTOR_CAROUSEL_SET.descriptionAr}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1 text-xs text-champagne/90">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-gold flex-shrink-0" />
                <span>{language === 'ar' ? '١٢ زجاجة × ٢٥ مل' : '12 x 25 ml Elixirs'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-gold flex-shrink-0" />
                <span>{language === 'ar' ? 'منصة عرض دوارة' : 'Rotating Astrolabe Stand'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-gold flex-shrink-0" />
                <span>{language === 'ar' ? 'شهادة أصالة مرقمة' : 'Numbered Certificate'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-gold flex-shrink-0" />
                <span>{language === 'ar' ? 'تغليف ملكي فاخر' : 'Velvet Gift Presentation'}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1 pt-1">
              {musks.map((m) => (
                <span
                  key={m.id}
                  className="px-2 py-0.5 rounded text-[9px] font-cinzel border border-white/10"
                  style={{ backgroundColor: `${m.colorHex}28`, color: '#fff' }}
                >
                  {language === 'ar' ? m.arabicName.replace('مسك ', '') : m.nameEn.replace(' Musk', '')}
                </span>
              ))}
            </div>

            {/* Price & Purchase + WhatsApp */}
            <div className="pt-4 space-y-3 border-t border-gold/20">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-cinzel text-3xl font-bold text-gold-emboss">
                    {formatPrice(COLLECTOR_CAROUSEL_SET.price)}
                  </div>
                  <div className="text-[10px] text-champagne/60 font-cinzel uppercase">
                    {language === 'ar' ? COLLECTOR_CAROUSEL_SET.volumeAr : COLLECTOR_CAROUSEL_SET.volume}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isSoldOut || stockLimitReached}
                  onClick={handleAdd}
                  className="px-6 py-3.5 rounded-full bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-widest hover:scale-105 transition-all shadow-xl shadow-gold/20 flex items-center gap-2 disabled:opacity-40 disabled:pointer-events-none"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>
                    {isSoldOut
                      ? t(language, 'Sold Out', 'نفدت الكمية')
                      : stockLimitReached
                      ? t(language, 'Max Stock', 'الحد الأقصى')
                      : t(language, 'Acquire Set', 'أضف للحقيبة')}
                  </span>
                </button>
              </div>

              <WhatsAppProductButton
                productId={COLLECTOR_CAROUSEL_SET.id}
                productName={COLLECTOR_CAROUSEL_SET.nameEn}
                arabicName={COLLECTOR_CAROUSEL_SET.arabicName}
                price={COLLECTOR_CAROUSEL_SET.price}
                volume={COLLECTOR_CAROUSEL_SET.volume}
                outOfStock={isSoldOut}
                variant="full"
              />
            </div>

            <div className="flex items-center gap-2 text-[10px] text-champagne/50">
              <ShieldCheck className="w-3.5 h-3.5 text-gold" />
              <span>LA DOLCE MAISON — Complimentary VIP Delivery</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
