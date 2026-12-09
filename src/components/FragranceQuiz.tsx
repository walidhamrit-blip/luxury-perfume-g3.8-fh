import React, { useState } from 'react';
import { Sparkles, X, ArrowRight, RotateCcw, ShoppingBag, Eye } from 'lucide-react';
import { MuskFragrance } from '../types';
import { luxuryAudio } from '../services/audio';
import { useStore } from '../context/StoreContext';
import { LOCALIZED_QUIZ_QUESTIONS, getMuskDisplay, t } from '../utils/i18n';
import { useAccessibleModal } from '../utils/useAccessibleModal';

interface FragranceQuizProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectResult: (musk: MuskFragrance) => void;
  onAddToCart: (musk: MuskFragrance) => void;
}

export const FragranceQuiz: React.FC<FragranceQuizProps> = ({
  isOpen,
  onClose,
  onSelectResult,
  onAddToCart,
}) => {
  const { language, musks, formatPrice } = useStore();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);
  const [resultMusk, setResultMusk] = useState<MuskFragrance | null>(null);
  const modalRef = useAccessibleModal(isOpen, onClose);

  if (!isOpen) return null;

  const currentQuestion = LOCALIZED_QUIZ_QUESTIONS[currentStep];
  const resultDisp = resultMusk ? getMuskDisplay(resultMusk, language) : null;
  const resultOutOfStock = resultMusk ? (resultMusk.stock ?? 20) <= 0 : false;

  const handleSelectOption = (targetMuskId: string) => {
    luxuryAudio.playChime(1.1);
    const updated = [...selectedAnswers, targetMuskId];
    setSelectedAnswers(updated);

    if (currentStep < LOCALIZED_QUIZ_QUESTIONS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      const matchedId = updated[updated.length - 1] || 'grenade';
      const matched = musks.find((m) => m.id === matchedId) || musks[0];
      setResultMusk(matched);
      luxuryAudio.playKeyholeUnlock();
    }
  };

  const handleReset = () => {
    setCurrentStep(0);
    setSelectedAnswers([]);
    setResultMusk(null);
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
        aria-label={t(language, 'Bespoke Olfactory Quiz', 'اختبار البصمة العطرية الشخصي')}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-2xl w-full glass-panel-glow rounded-3xl p-6 sm:p-8 border border-gold/40 shadow-[0_0_60px_rgba(212,175,55,0.25)]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t(language, 'Close scent quiz', 'إغلاق اختبار العطر')}
          className="absolute top-5 right-5 p-2 rounded-full text-champagne/60 hover:text-gold transition-colors hover:bg-gold/10"
        >
          <X className="w-5 h-5" />
        </button>

        {!resultMusk ? (
          <div>
            <div className="flex items-center justify-between mb-6 border-b border-gold/20 pb-3 pr-8">
              <div className="inline-flex items-center gap-2 text-xs font-cinzel uppercase text-gold tracking-widest font-bold" dir="ltr">
                <Sparkles className="w-3.5 h-3.5" />
                <span>LA DOLCE MAISON — SCENT FINDER</span>
              </div>
              <div className="text-xs font-cinzel text-champagne/60">
                {language === 'ar'
                  ? `خطوة ${currentStep + 1} من ${LOCALIZED_QUIZ_QUESTIONS.length}`
                  : `Step ${currentStep + 1} / ${LOCALIZED_QUIZ_QUESTIONS.length}`}
              </div>
            </div>

            <div className="text-center mb-8">
              <h3 className="font-cinzel text-xl sm:text-2xl font-bold text-white mb-2">
                {language === 'ar' ? currentQuestion.titleAr : currentQuestion.titleEn}
              </h3>
              {language === 'bilingual' && (
                <div className="font-arabic-ui text-base text-gold-light font-semibold mb-1">
                  {currentQuestion.titleAr}
                </div>
              )}
              <p className="font-cormorant italic text-sm text-gold-light/90">
                {language === 'ar' ? currentQuestion.subtitleAr : currentQuestion.subtitleEn}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {currentQuestion.options.map((option, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectOption(option.muskTarget)}
                  className="group p-4 rounded-2xl glass-panel border border-gold/25 hover:border-gold hover:bg-gold/10 text-left transition-all duration-300 hover:scale-[1.02]"
                >
                  <div className="font-cinzel text-xs font-bold text-white group-hover:text-gold uppercase tracking-wider mb-1">
                    {language === 'ar' ? option.labelAr : option.labelEn}
                  </div>
                  {language === 'bilingual' && (
                    <div className="font-arabic-ui text-xs text-gold-light/90 font-semibold mb-1">
                      {option.labelAr}
                    </div>
                  )}
                  <div className="text-xs text-champagne/70 font-light">
                    {language === 'ar' ? option.detailAr : option.detailEn}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/20 border border-gold/40 text-gold text-xs font-cinzel uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {t(language, 'Your Olfactory Revelation', 'عطرك الملكي المختار')}
              </span>
            </div>

            <div>
              <h3 className="font-cinzel text-2xl sm:text-3xl font-bold text-white mt-1">
                {resultDisp?.primaryTitle}
              </h3>
              {resultDisp?.secondaryTitle && (
                <div className="font-amiri text-2xl text-gold-light font-bold mt-1">
                  {resultDisp.secondaryTitle}
                </div>
              )}
              <p className="font-cormorant italic text-lg text-gold-light mt-1">
                {resultDisp?.subTitle}
              </p>
            </div>

            <div className="p-4 rounded-2xl glass-panel border border-gold/30 max-w-md mx-auto text-xs text-champagne/80 font-light">
              <p className="font-cormorant italic text-sm text-gold-light/90 mb-2">
                {resultDisp?.poeticVerse}
              </p>
              <p>{resultDisp?.description}</p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => {
                  onSelectResult(resultMusk);
                  onClose();
                }}
                className="px-6 py-3 rounded-full border border-gold text-gold font-cinzel text-xs uppercase tracking-widest hover:bg-gold hover:text-burgundy-950 transition-colors flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                <span>{t(language, 'View on Pedestal', 'استعراض الزجاجة')}</span>
              </button>

              <button
                type="button"
                disabled={resultOutOfStock}
                onClick={() => {
                  onAddToCart(resultMusk);
                  onClose();
                }}
                className="px-8 py-3 rounded-full bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-widest hover:scale-105 transition-transform flex items-center gap-2 shadow-lg shadow-gold/20 disabled:opacity-40 disabled:pointer-events-none"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {resultOutOfStock
                    ? t(language, 'Sold Out', 'نفدت الكمية')
                    : `${t(language, 'Acquire Elixir', 'أضف للحقيبة')} — ${formatPrice(
                        resultMusk.price
                      )}`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div>
              <button
                type="button"
                onClick={handleReset}
                className="text-[11px] font-cinzel uppercase text-champagne/50 hover:text-gold tracking-widest inline-flex items-center gap-1 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{t(language, 'Restart Quiz', 'إعادة الاختبار')}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
