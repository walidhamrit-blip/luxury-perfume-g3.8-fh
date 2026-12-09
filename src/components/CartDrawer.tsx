import React, { useState } from 'react';
import { ShoppingBag, X, Trash2, Gift, Sparkles, ShieldCheck, Check } from 'lucide-react';
import { CartItem } from '../types';
import { MUSK_COLLECTION } from '../data/perfumes';
import { luxuryAudio } from '../services/audio';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onRemoveItem: (cartId: number) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  onRemoveItem,
  onClearCart,
}) => {
  const [selectedSamples, setSelectedSamples] = useState<string[]>(['grenade', 'tahara']);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState(false);

  if (!isOpen) return null;

  const totalAmount = cart.reduce((sum, item) => sum + item.price, 0);

  const toggleSample = (id: string) => {
    luxuryAudio.playChime(1.3);
    if (selectedSamples.includes(id)) {
      setSelectedSamples(selectedSamples.filter((s) => s !== id));
    } else {
      if (selectedSamples.length < 2) {
        setSelectedSamples([...selectedSamples, id]);
      } else {
        // Replace first
        setSelectedSamples([selectedSamples[1], id]);
      }
    }
  };

  const handleCheckout = () => {
    luxuryAudio.playKeyholeUnlock();
    setIsCheckingOut(true);
    setTimeout(() => {
      setIsCheckingOut(false);
      setOrderConfirmed(true);
    }, 1500);
  };

  const handleResetOrder = () => {
    onClearCart();
    setOrderConfirmed(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden select-none">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-500"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
        <div className="w-screen max-w-md bg-[#130207] border-l border-gold/30 shadow-[0_0_60px_rgba(0,0,0,0.9)] p-6 flex flex-col justify-between overflow-y-auto">
          
          {/* Header */}
          <div>
            <div className="flex items-center justify-between border-b border-gold/20 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gold/15 border border-gold/40 flex items-center justify-center text-gold">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-cinzel text-sm uppercase tracking-[0.2em] text-white font-bold">
                    Votre Écrin Royal
                  </h3>
                  <div className="text-[10px] text-champagne/60 font-cinzel">
                    {cart.length} {cart.length <= 1 ? 'Création' : 'Créations'} dans le coffret
                  </div>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-1.5 rounded-full text-champagne/60 hover:text-gold transition-colors hover:bg-gold/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* If Order Confirmed Screen */}
            {orderConfirmed ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-gold/20 border-2 border-gold flex items-center justify-center text-gold mx-auto animate-bounce">
                  <Check className="w-8 h-8" />
                </div>
                <h4 className="font-cinzel text-2xl font-bold text-white tracking-wide">
                  Commande Célébrée
                </h4>
                <p className="font-cormorant italic text-lg text-gold-light">
                  « Votre flacon est désormais confié aux maîtres scelleurs de Florence. »
                </p>
                <div className="p-4 rounded-xl glass-panel border border-gold/30 text-xs text-champagne/80 text-left space-y-2">
                  <div><strong>N° de Coffret :</strong> LDM-{Math.floor(100000 + Math.random() * 900000)}</div>
                  <div><strong>Sceau :</strong> Cire bordeaux & monogramme royal</div>
                  <div><strong>Échantillons offerts :</strong> 2 x 2ml inclus</div>
                  <div><strong>Livraison :</strong> Gants blancs sous 48h</div>
                </div>
                <button
                  onClick={handleResetOrder}
                  className="w-full py-3.5 bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-widest rounded-full hover:scale-105 transition-transform"
                >
                  Poursuivre la Visite de la Maison
                </button>
              </div>
            ) : (
              <>
                {/* Cart Items List */}
                <div className="divide-y divide-gold/15 overflow-y-auto max-h-[42vh] mt-4 pr-1">
                  {cart.length === 0 ? (
                    <div className="text-center py-16 space-y-3">
                      <Sparkles className="w-8 h-8 text-gold/40 mx-auto" />
                      <p className="font-cormorant italic text-lg text-champagne/60">
                        Votre panier est encore vierge de fragrances...
                      </p>
                      <button
                        onClick={onClose}
                        className="px-5 py-2 rounded-full border border-gold/40 text-gold text-xs font-cinzel uppercase tracking-widest hover:bg-gold hover:text-burgundy-950 transition-colors"
                      >
                        Découvrir les Muscs
                      </button>
                    </div>
                  ) : (
                    cart.map((item) => (
                      <div key={item.cartId} className="py-4 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-14 rounded-lg bg-burgundy-900/80 border border-gold/30 flex items-center justify-center p-1 flex-shrink-0 relative">
                            {item.colorHex && (
                              <div
                                className="w-4 h-8 rounded-sm shadow-sm"
                                style={{ backgroundColor: item.colorHex }}
                              />
                            )}
                            {item.image && (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="max-h-full object-contain"
                              />
                            )}
                          </div>
                          <div>
                            <h4 className="font-cinzel text-xs text-white font-bold line-clamp-1">
                              {item.name}
                            </h4>
                            {item.arabicName && (
                              <div className="font-amiri text-xs text-gold-light/90">
                                {item.arabicName}
                              </div>
                            )}
                            <div className="text-xs text-gold-emboss font-semibold">
                              {item.price} € <span className="text-[10px] text-champagne/50">({item.volume})</span>
                            </div>
                            {item.engraving && (
                              <div className="text-[10px] text-gold-light italic">
                                ✦ Gravure : « {item.engraving} »
                              </div>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            luxuryAudio.playChime(0.9);
                            onRemoveItem(item.cartId);
                          }}
                          className="text-champagne/40 hover:text-rose-400 p-1.5 transition-colors"
                          title="Retirer cet article"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Free 2ml Samples Selector */}
                {cart.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gold/20">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5 text-xs font-cinzel uppercase text-gold font-bold">
                        <Gift className="w-3.5 h-3.5 text-gold-light" />
                        <span>2 Échantillons Découverte Offerts</span>
                      </div>
                      <span className="text-[10px] text-champagne/60 font-cinzel">
                        {selectedSamples.length}/2 sélectionnés
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 max-h-24 overflow-y-auto pr-1">
                      {MUSK_COLLECTION.slice(0, 6).map((m) => {
                        const isChosen = selectedSamples.includes(m.id);
                        return (
                          <button
                            key={m.id}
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
                            <span className="truncate">{m.name.replace('Musk ', '')}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer & Checkout Action */}
          {!orderConfirmed && cart.length > 0 && (
            <div className="border-t border-gold/20 pt-4 space-y-3 mt-4">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-champagne/70">
                  <span>Sous-total des essences</span>
                  <span>{totalAmount} €</span>
                </div>
                <div className="flex justify-between text-champagne/70">
                  <span>Écrin Royal avec Sceau & Ruban</span>
                  <span className="text-gold font-medium">Offert</span>
                </div>
                <div className="flex justify-between text-champagne/70">
                  <span>Livraison Haute Joaillerie</span>
                  <span className="text-gold font-medium">Offerte</span>
                </div>
                <div className="flex justify-between text-white font-cinzel text-sm font-bold border-t border-gold/20 pt-2">
                  <span>Total Précieux</span>
                  <span className="text-gold-emboss text-lg">{totalAmount} €</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[10px] text-champagne/60 justify-center">
                <ShieldCheck className="w-3.5 h-3.5 text-gold" />
                <span>Paiement Crypté SSL & Garantie d'Authenticité</span>
              </div>

              <button
                disabled={isCheckingOut}
                onClick={handleCheckout}
                className="w-full py-4 bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-[0.25em] rounded-full hover:scale-102 transition-transform shadow-xl shadow-gold/25 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isCheckingOut ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>Scellement de la Commande...</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Finaliser la Commande Royale</span>
                  </>
                )}
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
