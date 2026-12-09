import React, { useState } from 'react';
import {
  ShoppingBag,
  X,
  Trash2,
  Gift,
  Sparkles,
  ShieldCheck,
  Check,
  MessageCircle,
  Plus,
  Minus,
  Loader2,
} from 'lucide-react';
import { CartItem } from '../types';
import { luxuryAudio } from '../services/audio';
import { useStore } from '../context/StoreContext';
import { t, tAlt } from '../utils/i18n';
import { useAccessibleModal } from '../utils/useAccessibleModal';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (cartId: number, delta: number) => void;
  onRemoveItem: (cartId: number) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) => {
  const { language, musks, settings, formatPrice, submitOrder, buildCartWhatsAppUrl } = useStore();
  const [selectedSamples, setSelectedSamples] = useState<string[]>(['grenade', 'tahara']);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerCity, setCustomerCity] = useState('');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [isSendingWhatsApp, setIsSendingWhatsApp] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState<string | null>(null);
  const drawerRef = useAccessibleModal(isOpen, onClose);

  if (!isOpen) return null;

  const totalBaseEur = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItemUnits = cart.reduce((sum, item) => sum + item.quantity, 0);

  const toggleSample = (id: string) => {
    luxuryAudio.playChime(1.3);
    if (selectedSamples.includes(id)) {
      setSelectedSamples(selectedSamples.filter((s) => s !== id));
    } else if (selectedSamples.length < 2) {
      setSelectedSamples([...selectedSamples, id]);
    } else {
      setSelectedSamples([selectedSamples[1], id]);
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isCheckingOut) return;
    luxuryAudio.playKeyholeUnlock();
    setIsCheckingOut(true);
    try {
      const created = await submitOrder({
        customerName:
          customerName.trim() || (language === 'ar' ? 'عميل المتجر الملكي' : 'VIP Boutique Guest'),
        customerPhone: customerPhone.trim() || '—',
        customerCity: customerCity.trim() || 'Tripoli',
        channel: 'online',
        samples: selectedSamples,
        items: cart.map((c) => ({
          productId: c.id,
          nameEn: c.nameEn || c.name,
          arabicName: c.arabicName,
          unitPriceEur: c.price,
          quantity: c.quantity,
          engraving: c.engraving,
          ribbonColor: c.ribbonColor,
        })),
      });
      setOrderConfirmed(created.orderNumber);
    } finally {
      setIsCheckingOut(false);
    }
  };

  // Record order server-side via POST /api/orders BEFORE opening WhatsApp
  const handleWhatsAppCartCheckout = async () => {
    if (!whatsappCartHref || isSendingWhatsApp) return;
    luxuryAudio.playChime(1.25);
    setIsSendingWhatsApp(true);

    const popup = window.open('about:blank', '_blank', 'noopener,noreferrer');

    try {
      const created = await submitOrder({
        customerName:
          customerName.trim() || (language === 'ar' ? 'طلب سلة عبر واتساب' : 'WhatsApp Bag Client'),
        customerPhone: customerPhone.trim() || `+${settings.whatsappNumber}`,
        customerCity: customerCity.trim() || 'WhatsApp Direct',
        channel: 'whatsapp',
        samples: selectedSamples,
        items: cart.map((c) => ({
          productId: c.id,
          nameEn: c.nameEn || c.name,
          arabicName: c.arabicName,
          unitPriceEur: c.price,
          quantity: c.quantity,
          engraving: c.engraving,
          ribbonColor: c.ribbonColor,
        })),
      });

      const finalUrl =
        buildCartWhatsAppUrl(
          cart.map((c) => ({
            name: c.nameEn || c.name,
            arabicName: c.arabicName,
            price: c.price,
            quantity: c.quantity,
            engraving: c.engraving,
          })),
          totalBaseEur,
          created.orderNumber
        ) || whatsappCartHref;

      if (popup) {
        popup.location.href = finalUrl;
      } else {
        window.location.href = finalUrl;
      }
    } catch {
      if (popup) {
        popup.location.href = whatsappCartHref;
      } else {
        window.location.href = whatsappCartHref;
      }
    } finally {
      setIsSendingWhatsApp(false);
    }
  };

  const handleResetOrder = () => {
    onClearCart();
    setOrderConfirmed(null);
    onClose();
  };

  const whatsappCartHref = buildCartWhatsAppUrl(
    cart.map((c) => ({
      name: c.nameEn || c.name,
      arabicName: c.arabicName,
      price: c.price,
      quantity: c.quantity,
      engraving: c.engraving,
    })),
    totalBaseEur
  );

  return (
    <div className="fixed inset-0 z-50 overflow-hidden select-none">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-500"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
        <div
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label={t(language, 'Royal Shopping Bag', 'حقيبة التسوق الملكية')}
          tabIndex={-1}
          className="w-screen max-w-md bg-[#130207] border-l border-gold/30 shadow-[0_0_60px_rgba(0,0,0,0.9)] p-6 flex flex-col justify-between overflow-y-auto"
        >
          {/* Header */}
          <div>
            <div className="flex items-center justify-between border-b border-gold/20 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gold/15 border border-gold/40 flex items-center justify-center text-gold">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-cinzel text-sm uppercase tracking-[0.18em] text-white font-bold">
                    {language === 'ar' ? 'حقيبة التسوق الملكية' : 'Royal Shopping Bag'}
                  </h3>
                  <div className="text-[10px] text-champagne/60 font-cinzel" dir="ltr">
                    LA DOLCE MAISON • {totalItemUnits} {totalItemUnits === 1 ? 'Item' : 'Items'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={t(language, 'Close shopping bag', 'إغلاق حقيبة التسوق')}
                className="p-1.5 rounded-full text-champagne/60 hover:text-gold transition-colors hover:bg-gold/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Order Confirmed Screen */}
            {orderConfirmed ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-gold/20 border-2 border-gold flex items-center justify-center text-gold mx-auto animate-bounce">
                  <Check className="w-8 h-8" />
                </div>
                <h4 className="font-cinzel text-2xl font-bold text-white tracking-wide">
                  {language === 'ar' ? 'تم تسجيل طلبك بنجاح' : 'Royal Order Confirmed'}
                </h4>
                <p className="font-cormorant italic text-lg text-gold-light">
                  {language === 'ar'
                    ? '« شكراً لاختياركم دار LA DOLCE MAISON »'
                    : '“Thank you for choosing LA DOLCE MAISON.”'}
                </p>
                <div
                  className="p-4 rounded-xl glass-panel border border-gold/30 text-xs text-champagne/80 text-left space-y-2"
                  dir="ltr"
                >
                  <div>
                    <strong>Order Ref:</strong> {orderConfirmed}
                  </div>
                  <div>
                    <strong>Maison:</strong> LA DOLCE MAISON
                  </div>
                  <div>
                    <strong>Samples Included:</strong> 2 x 2ml Elixirs
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleResetOrder}
                  className="w-full py-3.5 bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-widest rounded-full hover:scale-105 transition-transform"
                >
                  {language === 'ar' ? 'العودة إلى المتجر' : 'Continue Exploring'}
                </button>
              </div>
            ) : (
              <>
                {/* Cart Items List */}
                <div className="divide-y divide-gold/15 overflow-y-auto max-h-[36vh] mt-4 pr-1">
                  {cart.length === 0 ? (
                    <div className="text-center py-16 space-y-3">
                      <Sparkles className="w-8 h-8 text-gold/40 mx-auto" />
                      <p className="font-cormorant italic text-lg text-champagne/60">
                        {language === 'ar'
                          ? 'حقيبة التسوق فارغة حالياً...'
                          : 'Your royal shopping bag is currently empty...'}
                      </p>
                    </div>
                  ) : (
                    cart.map((item) => {
                      const maxStock = item.maxStock ?? 20;
                      const canIncrement = item.quantity < maxStock;
                      return (
                        <div
                          key={item.cartId}
                          className="py-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-12 h-14 rounded-lg bg-burgundy-900/80 border border-gold/30 flex items-center justify-center p-1 flex-shrink-0 relative overflow-hidden">
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={tAlt(
                                    language,
                                    item.nameEn || item.name,
                                    item.arabicName || item.name
                                  )}
                                  width={120}
                                  height={140}
                                  loading="lazy"
                                  decoding="async"
                                  className="w-full h-full object-cover rounded"
                                />
                              ) : item.colorHex ? (
                                <div
                                  className="w-4 h-8 rounded-sm shadow-sm"
                                  style={{ backgroundColor: item.colorHex }}
                                />
                              ) : null}
                            </div>
                            <div className="min-w-0">
                              <h4 className="font-cinzel text-xs text-white font-bold truncate">
                                {item.nameEn || item.name}
                              </h4>
                              {item.arabicName && (
                                <div className="font-arabic-ui text-xs text-gold-light/90 truncate">
                                  {item.arabicName}
                                </div>
                              )}
                              <div className="text-xs text-gold-emboss font-semibold">
                                {formatPrice(item.price * item.quantity)}
                              </div>
                              {item.engraving && (
                                <div className="text-[10px] text-gold-light italic truncate">
                                  ✦ {item.engraving}
                                </div>
                              )}

                              {/* Quantity controls bounded by stock */}
                              <div className="flex items-center gap-2 mt-1.5" dir="ltr">
                                <button
                                  type="button"
                                  onClick={() => onUpdateQuantity(item.cartId, -1)}
                                  aria-label={t(language, 'Decrease quantity', 'تقليل الكمية')}
                                  className="w-6 h-6 rounded-full border border-gold/35 flex items-center justify-center text-gold hover:bg-gold/20"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="text-xs font-cinzel text-white font-bold min-w-[18px] text-center">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  disabled={!canIncrement}
                                  onClick={() => onUpdateQuantity(item.cartId, 1)}
                                  aria-label={t(language, 'Increase quantity', 'زيادة الكمية')}
                                  title={
                                    !canIncrement
                                      ? t(language, 'Maximum available stock reached', 'تم الوصول للحد الأقصى للمخزون')
                                      : undefined
                                  }
                                  className="w-6 h-6 rounded-full border border-gold/35 flex items-center justify-center text-gold hover:bg-gold/20 disabled:opacity-30 disabled:pointer-events-none"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              luxuryAudio.playChime(0.9);
                              onRemoveItem(item.cartId);
                            }}
                            aria-label={t(
                              language,
                              `Remove ${item.nameEn || item.name}`,
                              `حذف ${item.arabicName || item.name}`
                            )}
                            className="text-champagne/40 hover:text-rose-400 p-1.5 transition-colors flex-shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Free 2ml Samples Selector + Customer Info */}
                {cart.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gold/20 space-y-3">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-cinzel uppercase text-gold font-bold">
                          <Gift className="w-3.5 h-3.5 text-gold-light" />
                          <span>
                            {language === 'ar'
                              ? 'عينتان مجانيتان مع الطلب'
                              : '2 Complimentary Samples'}
                          </span>
                        </div>
                        <span className="text-[10px] text-champagne/60 font-cinzel">
                          {selectedSamples.length}/2
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        {musks.slice(0, 6).map((m) => {
                          const isChosen = selectedSamples.includes(m.id);
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => toggleSample(m.id)}
                              className={`p-1.5 rounded-lg border text-left text-[9px] font-cinzel transition-all truncate flex items-center gap-1 ${
                                isChosen
                                  ? 'border-gold bg-gold/20 text-gold font-bold'
                                  : 'border-white/10 text-champagne/70 hover:border-gold/40'
                              }`}
                            >
                              <span
                                className="w-2 h-2 rounded-full inline-block flex-shrink-0"
                                style={{ backgroundColor: m.colorHex }}
                              />
                              <span className="truncate">{m.nameEn.replace(' Musk', '')}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <input
                        type="text"
                        aria-label={t(language, 'Your Name', 'الاسم الكامل')}
                        placeholder={language === 'ar' ? 'الاسم الكامل' : 'Your Name'}
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="bg-burgundy-950 border border-gold/30 rounded-xl px-3 py-2 text-xs text-white placeholder:text-champagne/40"
                      />
                      <input
                        type="tel"
                        aria-label={t(language, 'Phone Number', 'رقم الهاتف')}
                        placeholder={language === 'ar' ? 'رقم الهاتف' : 'Phone Number'}
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="bg-burgundy-950 border border-gold/30 rounded-xl px-3 py-2 text-xs text-white placeholder:text-champagne/40"
                      />
                      <input
                        type="text"
                        aria-label={t(language, 'City / Delivery Address', 'المدينة / العنوان')}
                        placeholder={
                          language === 'ar' ? 'المدينة / العنوان' : 'City / Delivery Address'
                        }
                        value={customerCity}
                        onChange={(e) => setCustomerCity(e.target.value)}
                        className="col-span-2 bg-burgundy-950 border border-gold/30 rounded-xl px-3 py-2 text-xs text-white placeholder:text-champagne/40"
                      />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer & Checkout Action */}
          {!orderConfirmed && cart.length > 0 && (
            <form onSubmit={handleCheckout} className="border-t border-gold/20 pt-3 space-y-2.5 mt-3">
              <div className="flex justify-between text-white font-cinzel text-sm font-bold">
                <span>{language === 'ar' ? 'الإجمالي الكلي' : 'Total'}</span>
                <span className="text-gold-emboss text-lg">{formatPrice(totalBaseEur)}</span>
              </div>

              <button
                type="submit"
                disabled={isCheckingOut}
                className="w-full py-3.5 bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-[0.2em] rounded-full hover:scale-[1.01] transition-transform shadow-xl shadow-gold/25 flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {language === 'ar'
                    ? 'تأكيد الطلب المباشر في المتجر'
                    : 'Confirm Boutique Order'}
                </span>
              </button>

              {whatsappCartHref ? (
                <button
                  type="button"
                  disabled={isSendingWhatsApp}
                  onClick={() => void handleWhatsAppCartCheckout()}
                  className="w-full py-3 rounded-full bg-gradient-to-r from-[#0f5132] via-[#198754] to-[#146c43] hover:to-[#25D366] text-white border border-[#4ade80]/50 font-cinzel text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all disabled:opacity-60"
                >
                  {isSendingWhatsApp ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#a7f3d0]" />
                  ) : (
                    <MessageCircle className="w-4 h-4 text-[#a7f3d0]" />
                  )}
                  <span>
                    {language === 'ar'
                      ? 'إرسال الحقيبة كاملة عبر واتساب'
                      : 'Order Entire Bag via WhatsApp • واتساب'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full py-3 rounded-full bg-burgundy-950/60 text-champagne/45 border border-white/15 cursor-not-allowed font-cinzel text-[10px] uppercase tracking-wider flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4 opacity-50" />
                  <span>
                    {t(
                      language,
                      'WhatsApp Concierge Not Configured',
                      'خدمة واتساب غير مفعّلة حالياً'
                    )}
                  </span>
                </button>
              )}

              <div className="flex items-center gap-1.5 text-[10px] text-champagne/55 justify-center pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-gold" />
                <span>LA DOLCE MAISON — Authentic Luxury Guarantee</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
