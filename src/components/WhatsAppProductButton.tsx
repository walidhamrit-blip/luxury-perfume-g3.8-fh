import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { luxuryAudio } from '../services/audio';

interface WhatsAppButtonProps {
  productName: string;
  arabicName?: string;
  price: number;
  volume?: string;
  engraving?: string;
  variant?: 'card' | 'hero' | 'compact' | 'full';
  className?: string;
}

export const WhatsAppProductButton: React.FC<WhatsAppButtonProps> = ({
  productName,
  arabicName,
  price,
  volume,
  engraving,
  variant = 'card',
  className = '',
}) => {
  const { language, buildWhatsAppUrl, addOrder, settings, hasValidWhatsApp } = useStore();

  const href = buildWhatsAppUrl({
    productName,
    arabicName,
    price,
    volume,
    engraving,
  });

  const unavailableMsg =
    language === 'ar'
      ? 'خدمة الطلب عبر واتساب غير مفعّلة حالياً'
      : language === 'en'
      ? 'WhatsApp Concierge Not Yet Configured'
      : 'WhatsApp Not Configured • واتساب غير مفعّل';

  if (!hasValidWhatsApp || !href) {
    if (variant === 'compact') {
      return (
        <button
          type="button"
          disabled
          title={unavailableMsg}
          aria-label={unavailableMsg}
          className={`p-2.5 rounded-full bg-burgundy-950/60 text-champagne/35 border border-white/10 cursor-not-allowed flex items-center justify-center ${className}`}
        >
          <MessageCircle className="w-4 h-4 opacity-50" />
        </button>
      );
    }

    return (
      <button
        type="button"
        disabled
        title={unavailableMsg}
        className={`w-full py-2.5 px-4 rounded-xl bg-burgundy-950/60 text-champagne/45 border border-white/15 cursor-not-allowed flex items-center justify-center gap-2 text-[11px] font-cinzel uppercase tracking-wider ${className}`}
      >
        <MessageCircle className="w-3.5 h-3.5 opacity-50 flex-shrink-0" />
        <span className="truncate">{unavailableMsg}</span>
      </button>
    );
  }

  const handleClick = () => {
    luxuryAudio.playChime(1.25);
    addOrder({
      customerName: language === 'ar' ? 'عميل واتساب (طلب مباشر)' : 'WhatsApp VIP Client',
      customerPhone: `+${settings.whatsappNumber}`,
      customerCity: 'WhatsApp Direct',
      items: [
        {
          id: productName.toLowerCase().replace(/\s+/g, '-'),
          name: productName,
          arabicName,
          price,
          engraving,
        },
      ],
      total: price,
      channel: 'whatsapp',
      status: 'pending',
    });
  };

  if (variant === 'compact') {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        className={`p-2.5 rounded-full bg-[#128C7E]/25 hover:bg-[#25D366] text-[#4ade80] hover:text-[#081c15] border border-[#25D366]/45 hover:border-[#25D366] transition-all duration-300 shadow-md flex items-center justify-center ${className}`}
        title={
          language === 'ar'
            ? 'اطلب مباشرة عبر واتساب'
            : language === 'en'
            ? 'Order directly via WhatsApp'
            : 'Order via WhatsApp • اطلب عبر واتساب'
        }
      >
        <MessageCircle className="w-4 h-4 fill-current/15" />
      </a>
    );
  }

  if (variant === 'hero' || variant === 'full') {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        className={`group relative overflow-hidden py-3.5 px-6 rounded-full bg-gradient-to-r from-[#0f5132] via-[#198754] to-[#146c43] hover:from-[#198754] hover:to-[#25D366] text-white border border-[#4ade80]/50 shadow-[0_8px_25px_rgba(37,211,102,0.28)] hover:shadow-[0_12px_35px_rgba(37,211,102,0.45)] transition-all duration-300 flex items-center justify-center gap-2.5 ${className}`}
      >
        <MessageCircle className="w-4 h-4 text-[#a7f3d0] group-hover:scale-110 transition-transform flex-shrink-0" />
        {language === 'ar' ? (
          <span className="font-arabic-ui text-xs sm:text-sm font-bold tracking-wide">
            اطلب الآن عبر واتساب المباشر
          </span>
        ) : language === 'en' ? (
          <span className="font-cinzel text-xs uppercase tracking-[0.16em] font-bold">
            Direct WhatsApp Concierge Order
          </span>
        ) : (
          <span className="flex items-center gap-2 text-xs">
            <span className="font-cinzel uppercase tracking-[0.14em] font-bold">
              Order via WhatsApp
            </span>
            <span className="text-[#a7f3d0]/60">•</span>
            <span className="font-arabic-ui font-bold text-xs">اطلب عبر واتساب</span>
          </span>
        )}
      </a>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className={`w-full py-2.5 px-3.5 rounded-xl bg-[#0d3b26]/75 hover:bg-[#198754] text-[#86efac] hover:text-white border border-[#25D366]/35 hover:border-[#4ade80] transition-all duration-300 flex items-center justify-center gap-2 text-xs shadow-sm ${className}`}
    >
      <MessageCircle className="w-3.5 h-3.5 flex-shrink-0" />
      {language === 'ar' ? (
        <span className="font-arabic-ui font-semibold text-xs">اطلب هذا المنتج عبر واتساب</span>
      ) : language === 'en' ? (
        <span className="font-cinzel uppercase tracking-wider text-[11px] font-bold">
          Order via WhatsApp
        </span>
      ) : (
        <span className="flex items-center gap-1.5">
          <span className="font-cinzel uppercase tracking-wider text-[10px] font-bold">
            WhatsApp
          </span>
          <span className="opacity-50">•</span>
          <span className="font-arabic-ui font-semibold text-[11px]">اطلب عبر واتساب</span>
        </span>
      )}
    </a>
  );
};
