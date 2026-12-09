import React, { useState } from 'react';
import { X, Crown, Check, Mail, Phone, MapPin, Sparkles } from 'lucide-react';
import { luxuryAudio } from '../services/audio';
import { useStore } from '../context/StoreContext';
import { t } from '../utils/i18n';
import { useAccessibleModal } from '../utils/useAccessibleModal';

interface PrivateConciergeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivateConciergeModal: React.FC<PrivateConciergeModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { language } = useStore();
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    salon: 'Tripoli — Royal Flagship Boutique',
    interest: 'Bespoke Private Flacon Creation',
    message: '',
  });
  const modalRef = useAccessibleModal(isOpen, onClose);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    luxuryAudio.playKeyholeUnlock();
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.name,
          email: formData.email,
          phone: formData.phone,
          preferredSalon: formData.salon,
          consultationType: formData.interest,
          message: formData.message,
        }),
      });
    } catch {
      // ignore offline in local dev
    }
    setSubmitted(true);
  };

  const handleReset = () => {
    setSubmitted(false);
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
        aria-label={t(language, 'Private VIP Salon & Concierge', 'الصالون الملكي الخاص والاستشارات')}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-xl w-full glass-panel-glow rounded-3xl p-6 sm:p-8 border border-gold/40 shadow-[0_0_60px_rgba(212,175,55,0.25)] my-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t(language, 'Close VIP Salon dialog', 'إغلاق نافذة الصالون الخاص')}
          className="absolute top-5 right-5 p-2 rounded-full text-champagne/60 hover:text-gold transition-colors hover:bg-gold/10"
        >
          <X className="w-5 h-5" />
        </button>

        {!submitted ? (
          <div>
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 text-xs font-cinzel uppercase text-gold tracking-widest font-bold mb-1" dir="ltr">
                <Crown className="w-4 h-4" />
                <span>LA DOLCE MAISON — VIP CONCIERGE</span>
              </div>
              <h3 className="font-cinzel text-2xl sm:text-3xl font-bold text-white">
                {t(
                  language,
                  'Private Haute Parfumerie Appointment',
                  'حجز موعد خاص في الصالون الملكي',
                  'Private VIP Appointment • حجز موعد خاص'
                )}
              </h3>
              <p className="font-cormorant italic text-sm text-gold-light/90 mt-1">
                {t(
                  language,
                  '“For a private olfactory consultation, bridal trunk or bespoke perfume formulation”',
                  '« لاستشارة عطرية خاصة، تجهيز صناديق العرائس أو ابتكار عطر شخصي حصري »'
                )}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-cinzel uppercase text-gold tracking-wider block mb-1">
                  {t(language, 'Full Name & Title *', 'الاسم الكامل واللقب *')}
                </label>
                <input
                  required
                  type="text"
                  placeholder={language === 'ar' ? 'الاسم الكامل...' : 'Your full name...'}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-burgundy-900/80 border border-gold/30 rounded-xl px-4 py-2.5 text-xs text-champagne focus:outline-none focus:border-gold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-cinzel uppercase text-gold tracking-wider block mb-1">
                    {t(language, 'Email Address *', 'البريد الإلكتروني *')}
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gold/60" />
                    <input
                      required
                      type="email"
                      placeholder="vip@domain.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-burgundy-900/80 border border-gold/30 rounded-xl pl-9 pr-3 py-2.5 text-xs text-champagne focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-cinzel uppercase text-gold tracking-wider block mb-1">
                    {t(language, 'Phone / WhatsApp', 'رقم الهاتف / واتساب')}
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gold/60" />
                    <input
                      type="tel"
                      placeholder="+218 ..."
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full bg-burgundy-900/80 border border-gold/30 rounded-xl pl-9 pr-3 py-2.5 text-xs text-champagne focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-cinzel uppercase text-gold tracking-wider block mb-1">
                    {t(language, 'Preferred Salon', 'الفرع المفضل للزيارة')}
                  </label>
                  <div className="relative">
                    <MapPin className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gold/60" />
                    <select
                      value={formData.salon}
                      onChange={(e) => setFormData({ ...formData, salon: e.target.value })}
                      className="w-full bg-burgundy-900/80 border border-gold/30 rounded-xl pl-9 pr-3 py-2.5 text-xs text-champagne focus:outline-none focus:border-gold cursor-pointer"
                    >
                      <option value="Tripoli — Royal Flagship Boutique">Tripoli — Royal Flagship</option>
                      <option value="Florence — Palazzo della Scala">Florence — Palazzo della Scala</option>
                      <option value="Dubai — Downtown Opera Boulevard">Dubai — Opera Boulevard</option>
                      <option value="Paris — Place Vendôme">Paris — Place Vendôme</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-cinzel uppercase text-gold tracking-wider block mb-1">
                    {t(language, 'Consultation Type', 'نوع الاستشارة')}
                  </label>
                  <select
                    value={formData.interest}
                    onChange={(e) => setFormData({ ...formData, interest: e.target.value })}
                    className="w-full bg-burgundy-900/80 border border-gold/30 rounded-xl px-3 py-2.5 text-xs text-champagne focus:outline-none focus:border-gold cursor-pointer"
                  >
                    <option value="Bespoke Private Flacon Creation">
                      {language === 'ar' ? 'ابتكار عطر خاص' : 'Bespoke Perfume Formulation'}
                    </option>
                    <option value="Bridal & Royal Gift Coffret">
                      {language === 'ar' ? 'تجهيز صناديق الهدايا والعرائس' : 'Bridal & VIP Gift Trunk'}
                    </option>
                    <option value="Private Salon Discovery">
                      {language === 'ar' ? 'جلسة تذوق عطري خاصة' : 'Private Salon Discovery'}
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-cinzel uppercase text-gold tracking-wider block mb-1">
                  {t(language, 'Special Preferences', 'ملاحظات وتفضيلات خاصة')}
                </label>
                <textarea
                  rows={3}
                  placeholder={
                    language === 'ar'
                      ? 'النوتات العطرية المفضلة، الموعد المقترح...'
                      : 'Preferred olfactory notes, desired date, engraving crest...'
                  }
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full bg-burgundy-900/80 border border-gold/30 rounded-xl p-3 text-xs text-champagne focus:outline-none focus:border-gold"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-widest rounded-full hover:scale-105 transition-transform flex items-center justify-center gap-2 shadow-lg shadow-gold/25"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {t(
                    language,
                    'Transmit Request to Master Perfumer',
                    'إرسال الطلب إلى خبير العطور'
                  )}
                </span>
              </button>
            </form>
          </div>
        ) : (
          <div className="text-center py-8 space-y-4">
            <div className="w-16 h-16 rounded-full bg-gold/20 border-2 border-gold flex items-center justify-center text-gold mx-auto animate-bounce">
              <Check className="w-8 h-8" />
            </div>
            <h4 className="font-cinzel text-2xl font-bold text-white tracking-wide">
              {t(language, 'Request Received with Honor', 'تم استلام طلبكم بكل ترحيب')}
            </h4>
            <p className="font-cormorant italic text-lg text-gold-light">
              {t(
                language,
                '“Your request is now in the care of LA DOLCE MAISON Private Concierge.”',
                '« سيتواصل معكم مستشار الدار الخاص خلال ٢٤ ساعة لتأكيد موعدكم. »'
              )}
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="px-8 py-3 bg-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-widest rounded-full hover:bg-gold-light transition-colors"
            >
              {t(language, 'Close', 'إغلاق')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
