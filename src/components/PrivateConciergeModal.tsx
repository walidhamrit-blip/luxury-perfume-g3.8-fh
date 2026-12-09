import React, { useState } from 'react';
import { X, Crown, Check, Mail, Phone, MapPin, Sparkles } from 'lucide-react';
import { luxuryAudio } from '../services/audio';

interface PrivateConciergeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivateConciergeModal: React.FC<PrivateConciergeModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    salon: 'Florence — Palazzo della Scala',
    interest: 'Création d’un Flacon Privé Sur-Mesure',
    message: '',
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    luxuryAudio.playKeyholeUnlock();
    setSubmitted(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md select-none overflow-y-auto">
      <div className="relative max-w-xl w-full glass-panel-glow rounded-3xl p-6 sm:p-8 border border-gold/40 shadow-[0_0_60px_rgba(212,175,55,0.25)] my-8">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-champagne/60 hover:text-gold transition-colors hover:bg-gold/10"
        >
          <X className="w-5 h-5" />
        </button>

        {!submitted ? (
          <div>
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 text-xs font-cinzel uppercase text-gold tracking-widest font-bold mb-1">
                <Crown className="w-4 h-4" />
                <span>Salons Privés & Conciergerie</span>
              </div>
              <h3 className="font-cinzel text-2xl sm:text-3xl font-bold text-white">
                Rendez-Vous Haute Parfumerie
              </h3>
              <p className="font-cormorant italic text-sm text-gold-light/90">
                « Pour une consultation privée ou la composition d'une formule unique »
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              <div>
                <label className="text-xs font-cinzel uppercase text-gold tracking-wider block mb-1">
                  Nom & Titre de Civilité *
                </label>
                <input
                  required
                  type="text"
                  placeholder="Ex: Altesse, Comte, Madame..."
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-burgundy-900/80 border border-gold/30 rounded-xl px-4 py-2.5 text-xs text-champagne focus:outline-none focus:border-gold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-cinzel uppercase text-gold tracking-wider block mb-1">
                    Courriel Privé *
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gold/60" />
                    <input
                      required
                      type="email"
                      placeholder="votre.courriel@domaine.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-burgundy-900/80 border border-gold/30 rounded-xl pl-9 pr-3 py-2.5 text-xs text-champagne focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-cinzel uppercase text-gold tracking-wider block mb-1">
                    Téléphone Concierge
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gold/60" />
                    <input
                      type="tel"
                      placeholder="+33 6 00 00 00 00"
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
                    Salon de Rendez-Vous
                  </label>
                  <div className="relative">
                    <MapPin className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gold/60" />
                    <select
                      value={formData.salon}
                      onChange={(e) => setFormData({ ...formData, salon: e.target.value })}
                      className="w-full bg-burgundy-900/80 border border-gold/30 rounded-xl pl-9 pr-3 py-2.5 text-xs text-champagne focus:outline-none focus:border-gold cursor-pointer"
                    >
                      <option value="Florence — Palazzo della Scala">Florence — Palazzo della Scala</option>
                      <option value="Paris — Place Vendôme">Paris — Place Vendôme</option>
                      <option value="Grasse — Bastide des Fleurs">Grasse — Bastide des Fleurs</option>
                      <option value="Dubaï — Downtown Opera House">Dubaï — Downtown Opera House</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-cinzel uppercase text-gold tracking-wider block mb-1">
                    Nature du Vœu
                  </label>
                  <select
                    value={formData.interest}
                    onChange={(e) => setFormData({ ...formData, interest: e.target.value })}
                    className="w-full bg-burgundy-900/80 border border-gold/30 rounded-xl px-3 py-2.5 text-xs text-champagne focus:outline-none focus:border-gold cursor-pointer"
                  >
                    <option value="Création d’un Flacon Privé Sur-Mesure">Création d’un Flacon Sur-Mesure</option>
                    <option value="Réservation Salon Privé Découverte">Réservation Salon Privé</option>
                    <option value="Cadeau Protocolaire d’Exception">Cadeau Protocolaire</option>
                    <option value="Acquisition Collection Complète">Acquisition Collection Complète</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-cinzel uppercase text-gold tracking-wider block mb-1">
                  Précisions & Désirs Particuliers
                </label>
                <textarea
                  rows={3}
                  placeholder="Notes olfactives de prédilection, date souhaitée, armoiries..."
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
                <span>Transmettre la Demande au Maître Parfumeur</span>
              </button>
            </form>
          </div>
        ) : (
          <div className="text-center py-8 space-y-4">
            <div className="w-16 h-16 rounded-full bg-gold/20 border-2 border-gold flex items-center justify-center text-gold mx-auto animate-bounce">
              <Check className="w-8 h-8" />
            </div>
            <h4 className="font-cinzel text-2xl font-bold text-white tracking-wide">
              Demande Reçue avec Honneur
            </h4>
            <p className="font-cormorant italic text-lg text-gold-light">
              « Votre requête est désormais entre les mains de la Conciergerie Privée de La Dolce Maison. »
            </p>
            <p className="text-xs text-champagne/80 max-w-md mx-auto">
              Un Maître Parfumeur prendra contact sous 24 heures pour convenir des modalités de votre réception privée à <strong>{formData.salon}</strong>.
            </p>
            <button
              onClick={handleReset}
              className="px-8 py-3 bg-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-widest rounded-full hover:bg-gold-light transition-colors"
            >
              Fermer
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
