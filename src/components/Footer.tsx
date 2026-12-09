import React, { useState } from 'react';
import { Mail, Check, ArrowRight, ShieldCheck, MapPin, Sparkles } from 'lucide-react';
import { ASSETS } from '../data/perfumes';
import { luxuryAudio } from '../services/audio';

export const Footer: React.FC = () => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    luxuryAudio.playSpray();
    setNewsletterDone(true);
  };

  return (
    <footer className="border-t border-gold/25 bg-[#0b0104] pt-20 pb-12 relative z-20 select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Top: Newsletter / Le Salon Épistolaire */}
        <div className="glass-panel-glow p-8 sm:p-10 rounded-3xl border border-gold/30 max-w-4xl mx-auto text-center relative overflow-hidden">
          <div className="inline-flex items-center gap-2 text-xs font-cinzel uppercase text-gold tracking-widest font-bold mb-2">
            <Sparkles className="w-4 h-4 text-gold-light" />
            <span>Le Salon Épistolaire</span>
          </div>
          <h3 className="font-cinzel text-2xl sm:text-3xl font-bold text-white mb-2">
            Recevoir les Décrets Secrets de la Maison
          </h3>
          <p className="font-cormorant italic text-base sm:text-lg text-gold-light/90 max-w-xl mx-auto mb-6">
            Inscrivez-vous pour recevoir nos invitations aux lancements privés, tirages numérotés et fûts d'exception.
          </p>

          {!newsletterDone ? (
            <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <div className="relative flex-1">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gold/60" />
                <input
                  required
                  type="email"
                  placeholder="Votre courriel d'esthète..."
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="w-full bg-burgundy-950/90 border border-gold/40 rounded-full pl-10 pr-4 py-3 text-xs text-champagne placeholder:text-champagne/40 focus:outline-none focus:border-gold"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-full bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-widest hover:scale-105 transition-all flex items-center justify-center gap-1.5 shadow-md shadow-gold/20"
              >
                <span>Rejoindre</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <div className="inline-flex items-center gap-2 text-xs font-cinzel uppercase text-gold bg-gold/15 px-6 py-2.5 rounded-full border border-gold/40">
              <Check className="w-4 h-4" />
              <span>Votre adresse a été inscrite sur notre registre doré.</span>
            </div>
          )}
        </div>

        {/* Middle: Brand seal & Locations */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 text-left pt-6 border-t border-gold/15">
          
          {/* Col 1: Emblem & Philosophy */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={ASSETS.logoFull}
                alt="La Dolce Maison"
                className="h-16 w-auto object-contain drop-shadow-[0_2px_15px_rgba(212,175,55,0.4)]"
              />
            </div>
            <p className="font-cormorant italic text-sm text-champagne/70 leading-relaxed">
              « Gardiens du secret de la serrure florentine et de l'âme des douze muscs les plus rares. »
            </p>
            <div className="flex items-center gap-2 text-[11px] text-gold font-cinzel">
              <ShieldCheck className="w-4 h-4" />
              <span>Haute Parfumerie Artisanale</span>
            </div>
          </div>

          {/* Col 2: Salons & Boutiques */}
          <div className="space-y-3">
            <h4 className="font-cinzel text-xs uppercase tracking-widest text-gold font-bold">
              Salons & Demeures
            </h4>
            <div className="space-y-2 text-xs text-champagne/70 font-light">
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gold/70 flex-shrink-0 mt-0.5" />
                <span>Florence — Palazzo della Scala, Via de' Tornabuoni</span>
              </div>
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gold/70 flex-shrink-0 mt-0.5" />
                <span>Paris — Place Vendôme, Salon Privé</span>
              </div>
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gold/70 flex-shrink-0 mt-0.5" />
                <span>Grasse — Bastide des Fleurs Séculaires</span>
              </div>
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gold/70 flex-shrink-0 mt-0.5" />
                <span>Dubaï — Downtown Opera Boulevard</span>
              </div>
            </div>
          </div>

          {/* Col 3: Collections */}
          <div className="space-y-3">
            <h4 className="font-cinzel text-xs uppercase tracking-widest text-gold font-bold">
              Collections Impériales
            </h4>
            <ul className="space-y-1.5 text-xs text-champagne/70 font-light">
              <li><a href="#circulaire" className="hover:text-gold transition-colors">Les 12 Muscs IBRAQ</a></li>
              <li><a href="#discovery-set" className="hover:text-gold transition-colors">Le Cercle Céleste (Coffret)</a></li>
              <li><a href="#catalogue" className="hover:text-gold transition-colors">Extraits Rares (32%)</a></li>
              <li><a href="#catalogue" className="hover:text-gold transition-colors">Bougies & Bakhoor Royal</a></li>
              <li><a href="#catalogue" className="hover:text-gold transition-colors">Soins & Huiles Or 24K</a></li>
            </ul>
          </div>

          {/* Col 4: Maison Services */}
          <div className="space-y-3">
            <h4 className="font-cinzel text-xs uppercase tracking-widest text-gold font-bold">
              Haute Conciergerie
            </h4>
            <ul className="space-y-1.5 text-xs text-champagne/70 font-light">
              <li><span className="text-champagne/90">Livraison gants blancs sécurisée</span></li>
              <li><span className="text-champagne/90">Gravure dorée offerte sur flacon</span></li>
              <li><span className="text-champagne/90">Sceau de cire sur mesure</span></li>
              <li><span className="text-champagne/90">Concierge VIP disponible 7j/7</span></li>
            </ul>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="border-t border-gold/15 pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] text-champagne/50 font-light gap-4">
          <div>
            © {new Date().getFullYear()} LA DOLCE MAISON & IBRAQ PARFUMS. TOUS DROITS RÉSERVÉS.
          </div>
          <div className="font-cinzel text-gold/70 tracking-[0.25em] text-xs">
            FLORENCE — GRASSE — DUBAÏ — PARIS
          </div>
        </div>

      </div>
    </footer>
  );
};
