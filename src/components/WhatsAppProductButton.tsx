import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { luxuryAudio } from '../services/audio';

interface WhatsAppButtonProps {
  productName: string;
  arabicName?: string;
  price: number; // base price in EUR
  volume?: string;
  engraving?: string;
  outOfStock?: boolean;
  variant?: 'card' | 'hero' | 'compact' | 'full';
  className?: string;
}

export const WhatsAppProductButton: React.FC<WhatsAppButtonProps> = ({
  productName,
  arabicName,
  price,
  volume,
  engraving,
  outOfStock = false,
  variant = 'card',
  className = '',
}) => {
  const { language, hasValidWhatsApp, buildWhatsAppUrl, addOrder, settings } = useStore();

  const href = outOfStock
    ? null
    : buildWhatsAppUrl({
        productName,
        arabicName,
        price,
        volume,
        engraving,
      });

  const disabledReason = outOfStock
    ? language === 'ar'
      ? 'نفدت الكمية'
      : language === 'en'
      ? 'Out of Stock'
      : 'Out of Stock • نفدت الكمية'
    : !hasValidWhatsApp
    ? language === 'ar'
      ? 'خدمة واتساب غير مفعّلة حالياً'
      : language === 'en'
      ? 'WhatsApp Concierge Not Configured'
      : 'WhatsApp Not Configured • واتساب غير مفعّل'
    : '';

  const handleClick = () => {
    if (!href) return;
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

  if (!href) {
    if (variant === 'compact') {
      return (
        <button
          type="button"
          disabled
          aria-label={disabledReason}
          title={disabledReason}
          className={`p-2.5 rounded-full bg-white/5 text-champagne/35 border border-white/10 cursor-not-allowed flex items-center justify-center ${className}`}
        >
          <MessageCircle className="w-4 h-4" />
        </button>
      );
    }

    return (
      <button
        type="button"
        disabled
        aria-label={disabledReason}
        title={disabledReason}
        className={`w-full ${
          variant === 'hero' || variant === 'full' ? 'py-3.5 px-5 rounded-full' : 'py-2.5 px-3.5 rounded-xl'
        } bg-burgundy-950/60 text-champagne/45 border border-white/15 cursor-not-allowed flex items-center justify-center gap-2 text-xs ${className}`}
      >
        <MessageCircle className="w-3.5 h-3.5 opacity-50 flex-shrink-0" />
        <span className={language === 'ar' ? 'font-arabic-ui font-semibold' : 'font-cinzel text-[10px] uppercase tracking-wider'}>
          {disabledReason}
        </span>
      </button>
    );
  }

  if (variant === 'compact') {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        aria-label={language === 'ar' ? `اطلب ${arabicName || productName} عبر واتساب` : `Order ${productName} via WhatsApp`}
        className={`p-2.5 rounded-full bg-[#128C7E]/25 hover:bg-[#25D366] text-[#4ade80] hover:text-[#081c15] border border-[#25D366]/45 hover:border-[#25D366] transition-all duration-300 shadow-md flex items-center justify-center ${className}`}
        title={language === 'ar' ? 'اطلب عبر واتساب' : 'Order via WhatsApp'}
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
        className={`py-3.5 px-5 rounded-full bg-gradient-to-r from-[#0f5132] via-[#198754] to-[#146c43] hover:from-[#198754] hover:to-[#25D366] text-white border border-[#4ade80]/50 shadow-[0_8px_25px_rgba(37,211,102,0.25)] hover:shadow-[0_12px_32px_rgba(37,211,102,0.45)] transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2 ${className}`}
      >
        <MessageCircle className="w-4 h-4 text-[#a7f3d0] flex-shrink-0" />
        {language === 'ar' ? (
          <span className="font-arabic-ui text-xs font-bold">اطلب عبر واتساب</span>
        ) : language === 'en' ? (
          <span className="font-cinzel text-xs uppercase tracking-[0.18em] font-bold">
            Order via WhatsApp
          </span>
        ) : (
          <span className="flex items-center gap-1.5 text-xs">
            <span className="font-cinzel uppercase tracking-wider font-bold">WhatsApp</span>
            <span className="opacity-60">•</span>
            <span className="font-arabic-ui font-semibold text-[11px]">اطلب عبر واتساب</span>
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
      className={`w-full py-2.5 px-3.5 rounded-xl bg-gradient-to-r from-[#0b3d28]/90 via-[#135e3d]/90 to-[#0b3d28]/90 hover:from-[#15803d] hover:via-[#22c55e] hover:to-[#15803d] text-[#d1fae5] hover:text-[#051b11] border border-[#34d399]/35 hover:border-[#86efac] transition-all duration-300 flex items-center justify-center gap-2 shadow-sm group/wa ${className}`}
    >
      <MessageCircle className="w-3.5 h-3.5 text-[#4ade80] group-hover/wa:text-[#051b11] transition-colors flex-shrink-0" />
      {language === 'ar' ? (
        <span className="font-arabic-ui text-xs font-bold tracking-wide">
          اطلب هذا المنتج عبر واتساب
        </span>
      ) : language === 'en' ? (
        <span className="font-cinzel text-[10px] uppercase tracking-[0.18em] font-bold">
          Direct WhatsApp Order
        </span>
      ) : (
        <div className="flex items-center justify-center gap-1.5 leading-none">
          <span className="font-cinzel text-[10px] uppercase tracking-[0.14em] font-bold">
            WhatsApp Order
          </span>
          <span className="text-gold/70 group-hover/wa:text-[#051b11] text-[10px]">•</span>
          <span className="font-arabic-ui text-[11px] font-bold">
            اطلب عبر واتساب
          </span>
        </div>
      )}
    </a>
  );
};
