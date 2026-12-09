import React, { useState } from 'react';
import { X, Feather, Sparkles, Check } from 'lucide-react';
import { MuskFragrance } from '../types';
import { PerfumeBottleVisual } from './PerfumeBottleVisual';
import { luxuryAudio } from '../services/audio';
import { useStore } from '../context/StoreContext';
import { RIBBON_OPTIONS_I18N, t } from '../utils/i18n';
import { useAccessibleModal } from '../utils/useAccessibleModal';

interface EngravingModalProps {
  musk: MuskFragrance | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmEngraving: (musk: MuskFragrance, text: string, ribbon: string) => void;
}

export const EngravingModal: React.FC<EngravingModalProps> = ({
  musk,
  isOpen,
  onClose,
  onConfirmEngraving,
}) => {
  const { language } = useStore();
  const [text, setText] = useState('');
  const [selectedRibbonId, setSelectedRibbonId] = useState(RIBBON_OPTIONS_I18N[0].id);
  const modalRef = useAccessibleModal(isOpen && !!musk, onClose);

  if (!isOpen || !musk) return null;

  const selectedRibbonObj =
    RIBBON_OPTIONS_I18N.find((r) => r.id === selectedRibbonId) || RIBBON_OPTIONS_I18N[0];

  const handleConfirm = () => {
    luxuryAudio.playSpray();
    const ribbonLabel =
      language === 'ar' ? selectedRibbonObj.nameAr : selectedRibbonObj.nameEn;
    onConfirmEngraving(musk, text.trim(), ribbonLabel);
    setText('');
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
          '24K Gold Bottle Engraving Atelier',
          'ورشة النقش الذهبي عيار ٢٤ على الزجاجة'
        )}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-2xl w-full glass-panel-glow rounded-3xl p-6 sm:p-8 border border-gold/40 shadow-[0_0_60px_rgba(212,175,55,0.25)]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t(language, 'Close engraving dialog', 'إغلاق نافذة النقش')}
          className="absolute top-5 right-5 p-2 rounded-full text-champagne/60 hover:text-gold transition-colors hover:bg-gold/10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 text-xs font-cinzel uppercase text-gold tracking-widest font-bold mb-1" dir="ltr">
            <Feather className="w-4 h-4" />
            <span>LA DOLCE MAISON — 24K ATELIER</span>
          </div>
          <h3 className="font-cinzel text-2xl sm:text-3xl font-bold text-white">
            {t(
              language,
              'Bespoke Flacon Engraving',
              'تخصيص الزجاجة بالنقش الذهبي',
              'Bespoke Flacon Engraving • النقش الذهبي'
            )}
          </h3>
          <p className="font-cormorant italic text-sm text-gold-light/90 mt-1">
            {t(
              language,
              '“Hand-engraved in 24-karat gold leaf by our master Florentine calligraphers”',
              '« نقش يدوي برقائق الذهب عيار ٢٤ قيراطاً بأنامل خطاطي الدار »'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
          {/* Live Bottle Visual Preview */}
          <div className="flex flex-col items-center justify-center bg-burgundy-950/60 p-4 rounded-2xl border border-gold/20">
            <PerfumeBottleVisual
              musk={musk}
              isHero={false}
              engravingText={
                text || (language === 'ar' ? 'حروفك الخاصة' : 'YOUR INITIALS')
              }
            />
            <div className="text-[10px] font-cinzel uppercase tracking-widest text-gold-light/80 mt-2">
              {t(language, 'Live Crystal Preview', 'معاينة مباشرة على الزجاجة')}
            </div>
          </div>

          {/* Configuration Form */}
          <div className="space-y-5">
            <div>
              <label
                htmlFor="engraving-input"
                className="text-xs font-cinzel uppercase text-gold tracking-wider block mb-1.5 font-bold"
              >
                {t(
                  language,
                  'Engraved Inscription (18 Chars Max)',
                  'النص المراد نقشه (١٨ حرفاً كحد أقصى)'
                )}
              </label>
              <input
                id="engraving-input"
                type="text"
                maxLength={18}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={language === 'ar' ? 'مثال: A. & M. • 2026' : 'Ex: H. & M. • 1888'}
                className="w-full bg-burgundy-900/90 border border-gold/40 rounded-xl px-4 py-3 text-sm text-champagne placeholder:text-champagne/40 focus:outline-none focus:border-gold font-cinzel uppercase tracking-wider"
              />
              <div className="text-[10px] text-champagne/60 mt-1 flex justify-between">
                <span>
                  {t(language, 'Initials, names or dates', 'الأحرف الأولى أو الأسماء أو التواريخ')}
                </span>
                <span>{text.length}/18</span>
              </div>
            </div>

            {/* Ribbon Selection */}
            <div>
              <span className="text-xs font-cinzel uppercase text-gold tracking-wider block mb-2 font-bold">
                {t(language, 'Silk Ribbon & Wax Seal', 'شريط الحرير والختم الشمعي')}
              </span>
              <div className="grid grid-cols-2 gap-2">
                {RIBBON_OPTIONS_I18N.map((ribbon) => {
                  const isSelected = selectedRibbonId === ribbon.id;
                  return (
                    <button
                      key={ribbon.id}
                      type="button"
                      onClick={() => setSelectedRibbonId(ribbon.id)}
                      className={`p-2 rounded-xl border text-left text-xs font-cinzel transition-all flex items-center gap-2 ${
                        isSelected
                          ? 'border-gold bg-gold/15 text-white font-bold'
                          : 'border-white/10 text-champagne/70 hover:border-gold/40'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full inline-block border border-white/30 flex-shrink-0"
                        style={{ backgroundColor: ribbon.hex }}
                      />
                      <span className="truncate text-[11px]">
                        {language === 'ar' ? ribbon.nameAr : ribbon.nameEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Courtesy info */}
            <div className="p-3 rounded-xl bg-gold/10 border border-gold/25 text-[11px] text-champagne/80 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
              <span>
                {t(
                  language,
                  'Complimentary 24K gold engraving & silk ribbon sealing offered by LA DOLCE MAISON.',
                  'خدمة النقش بالذهب عيار ٢٤ مع شريط الحرير مقدمة مجاناً من الدار.'
                )}
              </span>
            </div>

            <button
              type="button"
              onClick={handleConfirm}
              className="w-full py-3.5 bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-widest rounded-full hover:scale-105 transition-transform flex items-center justify-center gap-2 shadow-lg shadow-gold/25"
            >
              <Check className="w-4 h-4" />
              <span>
                {t(
                  language,
                  'Confirm Engraving & Add to Bag',
                  'تأكيد النقش والإضافة للحقيبة'
                )}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
