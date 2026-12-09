import React, { useState } from 'react';
import { MessageCircle, Loader2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { luxuryAudio } from '../services/audio';
import { t } from '../utils/i18n';

interface WhatsAppButtonProps {
  productId?: string;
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
  productId,
  productName,
  arabicName,
  price,
  volume,
  engraving,
  outOfStock = false,
  variant = 'card',
  className = '',
}) => {
  const { language, hasValidWhatsApp, buildWhatsAppUrl, submitOrder, settings } = useStore();
  const [submitting, setSubmitting] = useState(false);

  const previewHref = outOfStock
    ? null
    : buildWhatsAppUrl({
        productName,
        arabicName,
        price,
        volume,
        engraving,
      });

  const disabledReason = outOfStock
    ? t(language, 'Out of Stock', 'نفدت الكمية', 'Out of Stock • نفدت الكمية')
    : !hasValidWhatsApp
    ? t(
        language,
        'WhatsApp Concierge Not Configured',
        'خدمة واتساب غير مفعّلة حالياً',
        'WhatsApp Not Configured • واتساب غير مفعّل'
      )
    : '';

  // Record the order server-side via POST /api/orders BEFORE opening WhatsApp
  const handleWhatsAppOrder = async () => {
    if (!previewHref || submitting) return;
    luxuryAudio.playChime(1.25);
    setSubmitting(true);

    // Pre-open blank window synchronously on user gesture to avoid popup blockers while awaiting server order creation
    const popup = window.open('about:blank', '_blank', 'noopener,noreferrer');

    try {
      const created = await submitOrder({
        customerName: language === 'ar' ? 'عميل واتساب (طلب مباشر)' : 'WhatsApp VIP Client',
        customerPhone: `+${settings.whatsappNumber}`,
        customerCity: 'WhatsApp Direct',
        channel: 'whatsapp',
        items: [
          {
            productId: productId || productName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            nameEn: productName,
            arabicName,
            unitPriceEur: price,
            quantity: 1,
            engraving,
          },
        ],
      });

      const finalUrl =
        buildWhatsAppUrl({
          productName,
          arabicName,
          price,
          volume,
          engraving,
          orderNumber: created.orderNumber,
        }) || previewHref;

      if (popup) {
        popup.location.href = finalUrl;
      } else {
        window.location.href = finalUrl;
      }
    } catch {
      if (popup) {
        popup.location.href = previewHref;
      } else {
        window.location.href = previewHref;
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!previewHref) {
    if (variant === 'compact') {
      return (
        <button
          type="button"
          disabled
          title={disabledReason}
          aria-label={disabledReason}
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
        title={disabledReason}
        aria-label={disabledReason}
        className={`py-2.5 px-4 rounded-xl bg-burgundy-950/60 text-champagne/45 border border-white/15 cursor-not-allowed flex items-center justify-center gap-2 text-[10px] font-cinzel uppercase tracking-wider ${className}`}
      >
        <MessageCircle className="w-3.5 h-3.5 opacity-50 flex-shrink-0" />
        <span className="truncate">{disabledReason}</span>
      </button>
    );
  }

  if (variant === 'compact') {
    return (
      <button
        type="button"
        disabled={submitting}
        onClick={() => void handleWhatsAppOrder()}
        aria-label={t(
          language,
          `Order ${productName} via WhatsApp`,
          `اطلب ${arabicName || productName} عبر واتساب`
        )}
        className={`p-2.5 rounded-full bg-[#128C7E]/25 hover:bg-[#25D366] text-[#4ade80] hover:text-[#081c15] border border-[#25D366]/45 hover:border-[#25D366] transition-all duration-300 shadow-md flex items-center justify-center disabled:opacity-60 ${className}`}
        title={t(language, 'Order via WhatsApp', 'اطلب عبر واتساب')}
      >
        {submitting ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <MessageCircle className="w-4 h-4 fill-current/15" />
        )}
      </button>
    );
  }

  if (variant === 'hero' || variant === 'full') {
    return (
      <button
        type="button"
        disabled={submitting}
        onClick={() => void handleWhatsAppOrder()}
        className={`py-3.5 px-5 rounded-full bg-gradient-to-r from-[#0f5132] via-[#198754] to-[#146c43] hover:from-[#198754] hover:to-[#25D366] text-white border border-[#4ade80]/50 shadow-[0_8px_25px_rgba(37,211,102,0.25)] hover:shadow-[0_12px_32px_rgba(37,211,102,0.45)] transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2 disabled:opacity-60 ${className}`}
      >
        {submitting ? (
          <Loader2 className="w-4 h-4 animate-spin text-[#a7f3d0] flex-shrink-0" />
        ) : (
          <MessageCircle className="w-4 h-4 text-[#a7f3d0] flex-shrink-0" />
        )}
        {language === 'ar' ? (
          <span className="font-arabic-ui text-xs sm:text-sm font-bold">
            اطلب الآن مباشرة عبر واتساب
          </span>
        ) : language === 'en' ? (
          <span className="font-cinzel text-xs uppercase tracking-[0.18em] font-bold">
            Order Directly via WhatsApp
          </span>
        ) : (
          <span className="flex items-center gap-2 text-xs">
            <span className="font-cinzel uppercase tracking-wider font-bold">
              Order via WhatsApp
            </span>
            <span className="text-[#a7f3d0]">•</span>
            <span className="font-arabic-ui font-bold">اطلب عبر واتساب</span>
          </span>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={submitting}
      onClick={() => void handleWhatsAppOrder()}
      className={`w-full py-2 px-3 rounded-xl bg-gradient-to-r from-[#0f5132]/90 via-[#198754]/90 to-[#146c43]/90 hover:from-[#198754] hover:to-[#25D366] text-white border border-[#4ade80]/40 transition-all duration-300 flex items-center justify-center gap-1.5 shadow-sm hover:shadow-[0_4px_16px_rgba(37,211,102,0.3)] disabled:opacity-60 ${className}`}
    >
      {submitting ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#a7f3d0] flex-shrink-0" />
      ) : (
        <MessageCircle className="w-3.5 h-3.5 text-[#a7f3d0] flex-shrink-0" />
      )}
      {language === 'ar' ? (
        <span className="font-arabic-ui text-[11px] font-bold">اطلب عبر واتساب</span>
      ) : language === 'en' ? (
        <span className="font-cinzel text-[10px] uppercase tracking-wider font-bold">
          WhatsApp Order
        </span>
      ) : (
        <span className="flex items-center gap-1.5 text-[10px]">
          <span className="font-cinzel uppercase tracking-wider font-bold">WhatsApp</span>
          <span className="text-[#a7f3d0]">•</span>
          <span className="font-arabic-ui font-bold">اطلب عبر واتساب</span>
        </span>
      )}
    </button>
  );
};
