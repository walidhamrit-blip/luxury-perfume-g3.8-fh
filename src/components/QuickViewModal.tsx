import React from 'react';
import { X, ShoppingBag, Feather } from 'lucide-react';
import { MuskFragrance, CollectionItem } from '../types';
import { PerfumeBottleVisual } from './PerfumeBottleVisual';
import { luxuryAudio } from '../services/audio';

interface QuickViewModalProps {
  item: MuskFragrance | CollectionItem | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: MuskFragrance | CollectionItem) => void;
  onOpenEngravingModal?: (musk: MuskFragrance) => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  item,
  isOpen,
  onClose,
  onAddToCart,
  onOpenEngravingModal,
}) => {
  if (!isOpen || !item) return null;

  const isMusk = 'arabicName' in item;
  const musk = isMusk ? (item as MuskFragrance) : null;

  const handleAdd = () => {
    luxuryAudio.playSpray();
    onAddToCart(item);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md select-none">
      <div className="relative max-w-3xl w-full glass-panel-glow rounded-3xl p-6 sm:p-8 border border-gold/40 shadow-2xl">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-champagne/60 hover:text-gold transition-colors hover:bg-gold/10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          
          {/* Visual Display */}
          <div className="flex justify-center items-center bg-burgundy-950/70 p-6 rounded-2xl border border-gold/20">
            {musk ? (
              <div className="w-48 h-64 flex items-center justify-center">
                <PerfumeBottleVisual musk={musk} isHero={false} />
              </div>
            ) : (
              <div className="w-48 h-64 rounded-2xl overflow-hidden border border-gold/30">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-4 text-left">
            {musk && (
              <div className="font-amiri text-2xl text-gold-light font-bold">
                {musk.arabicName}
              </div>
            )}

            <div>
              <span className="text-[10px] font-cinzel uppercase tracking-widest text-gold font-bold">
                {'badge' in item ? item.badge : (item as CollectionItem).tag}
              </span>
              <h3 className="font-cinzel text-2xl font-bold text-white mt-1">
                {item.name}
              </h3>
              {'subTitle' in item && (
                <p className="font-cormorant italic text-base text-gold-light">
                  {item.subTitle}
                </p>
              )}
            </div>

            <p className="text-xs sm:text-sm text-champagne/80 font-light leading-relaxed">
              {'description' in item ? item.description : (item as CollectionItem).desc}
            </p>

            {/* Olfactory Accords */}
            <div className="p-3.5 rounded-xl glass-panel border border-gold/20 space-y-1 text-xs">
              {musk ? (
                <>
                  <div><strong className="text-gold font-cinzel uppercase text-[10px]">Tête :</strong> <span className="text-champagne/80 font-light">{musk.topNotes}</span></div>
                  <div><strong className="text-gold font-cinzel uppercase text-[10px]">Cœur :</strong> <span className="text-champagne/80 font-light">{musk.heartNotes}</span></div>
                  <div><strong className="text-gold font-cinzel uppercase text-[10px]">Fond :</strong> <span className="text-champagne/80 font-light">{musk.baseNotes}</span></div>
                </>
              ) : (
                <div><strong className="text-gold font-cinzel uppercase text-[10px]">Accords Clés :</strong> <span className="text-champagne/80 font-light">{(item as CollectionItem).notes}</span></div>
              )}
            </div>

            {/* Price & Actions */}
            <div className="pt-4 flex items-center justify-between border-t border-gold/20">
              <div>
                <div className="font-cinzel text-2xl font-bold text-gold-emboss">
                  {item.price} €
                </div>
                <div className="text-[10px] text-champagne/60 uppercase">
                  {item.volume}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {musk && onOpenEngravingModal && (
                  <button
                    onClick={() => {
                      onClose();
                      onOpenEngravingModal(musk);
                    }}
                    className="p-3 rounded-full glass-panel border border-gold/40 text-gold hover:border-gold hover:text-white transition-all"
                    title="Graver ce flacon"
                  >
                    <Feather className="w-4 h-4" />
                  </button>
                )}

                <button
                  onClick={handleAdd}
                  className="px-6 py-3 rounded-full bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-widest hover:scale-105 transition-all flex items-center gap-2 shadow-lg shadow-gold/20"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Ajouter au Panier</span>
                </button>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
