import React from 'react';
import { X, ShoppingBag, Feather } from 'lucide-react';
import { MuskFragrance, CollectionItem } from '../types';
import { PerfumeBottleVisual } from './PerfumeBottleVisual';
import { WhatsAppProductButton } from './WhatsAppProductButton';
import { luxuryAudio } from '../services/audio';
import { useStore } from '../context/StoreContext';
import { getMuskDisplay, getItemDisplay, t } from '../utils/i18n';
import { useAccessibleModal } from '../utils/useAccessibleModal';

interface QuickViewModalProps {
  item: MuskFragrance | CollectionItem | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: MuskFragrance | CollectionItem) => void;
  onOpenEngravingModal?: (musk: MuskFragrance) => void;
  cartQtyForItem?: number;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  item,
  isOpen,
  onClose,
  onAddToCart,
  onOpenEngravingModal,
  cartQtyForItem = 0,
}) => {
  const { language, formatPrice } = useStore();
  const modalRef = useAccessibleModal(isOpen && !!item, onClose);

  if (!isOpen || !item) return null;

  const isMusk = 'topNotes' in item;
  const musk = isMusk ? (item as MuskFragrance) : null;
  const collItem = !isMusk ? (item as CollectionItem) : null;

  const muskDisp = musk ? getMuskDisplay(musk, language) : null;
  const collDisp = collItem ? getItemDisplay(collItem, language) : null;

  const stock = item.stock ?? 20;
  const isSoldOut = stock <= 0;
  const stockLimitReached = !isSoldOut && cartQtyForItem >= stock;

  const handleAdd = () => {
    if (isSoldOut || stockLimitReached) return;
    luxuryAudio.playSpray();
    onAddToCart(item);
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
        aria-label={muskDisp ? muskDisp.primaryTitle : collDisp?.primaryTitle || 'Quick View'}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-3xl w-full glass-panel-glow rounded-3xl p-6 sm:p-8 border border-gold/40 shadow-2xl my-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t(language, 'Close quick view', 'إغلاق المعاينة السريعة')}
          className="absolute top-5 right-5 p-2 rounded-full text-champagne/60 hover:text-gold transition-colors hover:bg-gold/10 z-10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Visual Display */}
          <div className="flex justify-center items-center bg-burgundy-950/70 p-5 rounded-2xl border border-gold/20">
            {musk ? (
              <div className="w-48 h-64 flex items-center justify-center">
                <PerfumeBottleVisual musk={musk} isHero={false} />
              </div>
            ) : (
              <div className="w-full h-64 sm:h-72 rounded-2xl overflow-hidden border border-gold/30">
                <img
                  src={collItem?.image}
                  alt={collDisp?.altText || collItem?.nameEn || ''}
                  width={1408}
                  height={768}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-4">
            <div className="text-[10px] font-cinzel uppercase tracking-[0.2em] text-gold font-bold" dir="ltr">
              LA DOLCE MAISON —{' '}
              {isSoldOut
                ? t(language, 'SOLD OUT', 'نفدت الكمية')
                : muskDisp
                ? muskDisp.badge
                : collDisp?.tag}
            </div>

            <div>
              <h3
                className={`${
                  language === 'ar' ? 'font-arabic-ui text-2xl' : 'font-cinzel text-2xl'
                } font-bold text-white`}
              >
                {muskDisp ? muskDisp.primaryTitle : collDisp?.primaryTitle}
              </h3>

              {(muskDisp?.secondaryTitle || collDisp?.secondaryTitle) && (
                <div className="font-arabic-ui text-base text-gold-light font-semibold mt-1">
                  {muskDisp ? muskDisp.secondaryTitle : collDisp?.secondaryTitle}
                </div>
              )}

              {muskDisp && (
                <p className="font-cormorant italic text-base text-gold-light/85 mt-1">
                  {muskDisp.subTitle}
                </p>
              )}
            </div>

            <p className="text-xs sm:text-sm text-champagne/85 font-light leading-relaxed">
              {muskDisp ? muskDisp.description : collDisp?.desc}
            </p>

            {language === 'bilingual' && (muskDisp?.secondaryDescription || collDisp?.secondaryDesc) && (
              <p dir="rtl" className="font-arabic-ui text-xs text-champagne/70 leading-relaxed">
                {muskDisp ? muskDisp.secondaryDescription : collDisp?.secondaryDesc}
              </p>
            )}

            {/* Olfactory / Formula Accords */}
            <div className="p-3.5 rounded-xl glass-panel border border-gold/20 space-y-1.5 text-xs">
              {muskDisp ? (
                <>
                  <div>
                    <strong className="text-gold font-cinzel uppercase text-[10px]">
                      {language === 'ar' ? 'المقدمة:' : 'Top:'}
                    </strong>{' '}
                    <span className="text-champagne/85 font-light">{muskDisp.topNotes}</span>
                  </div>
                  <div>
                    <strong className="text-gold font-cinzel uppercase text-[10px]">
                      {language === 'ar' ? 'القلب:' : 'Heart:'}
                    </strong>{' '}
                    <span className="text-champagne/85 font-light">{muskDisp.heartNotes}</span>
                  </div>
                  <div>
                    <strong className="text-gold font-cinzel uppercase text-[10px]">
                      {language === 'ar' ? 'القاعدة:' : 'Base:'}
                    </strong>{' '}
                    <span className="text-champagne/85 font-light">{muskDisp.baseNotes}</span>
                  </div>
                </>
              ) : (
                <div>
                  <strong className="text-gold font-cinzel uppercase text-[10px]">
                    {language === 'ar' ? 'المكونات الفاخرة:' : 'Key Notes & Actives:'}
                  </strong>{' '}
                  <span className="text-champagne/85 font-light">{collDisp?.notes}</span>
                </div>
              )}
            </div>

            {/* Price & Actions */}
            <div className="pt-3 space-y-3 border-t border-gold/20">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-cinzel text-2xl font-bold text-gold-emboss">
                    {formatPrice(item.price)}
                  </div>
                  <div className="text-[10px] text-champagne/60 uppercase">
                    {muskDisp ? muskDisp.volume : collDisp?.volume}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {musk && onOpenEngravingModal && (
                    <button
                      type="button"
                      disabled={isSoldOut}
                      onClick={() => {
                        onClose();
                        onOpenEngravingModal(musk);
                      }}
                      aria-label={t(language, '24K Gold Engraving', 'نقش ذهبي على الزجاجة')}
                      className="p-3 rounded-full glass-panel border border-gold/40 text-gold hover:border-gold hover:text-white transition-all disabled:opacity-40 disabled:pointer-events-none"
                    >
                      <Feather className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isSoldOut || stockLimitReached}
                    onClick={handleAdd}
                    className="px-5 py-3 rounded-full bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-wider hover:scale-105 transition-all flex items-center gap-2 shadow-lg shadow-gold/20 disabled:opacity-40 disabled:pointer-events-none"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      {isSoldOut
                        ? t(language, 'Sold Out', 'نفدت الكمية')
                        : stockLimitReached
                        ? t(language, 'Max Stock Reached', 'الحد الأقصى المتاح')
                        : t(language, 'Add to Bag', 'أضف للحقيبة')}
                    </span>
                  </button>
                </div>
              </div>

              <WhatsAppProductButton
                productId={item.id}
                productName={item.nameEn}
                arabicName={item.arabicName}
                price={item.price}
                volume={item.volume}
                outOfStock={isSoldOut}
                variant="full"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
