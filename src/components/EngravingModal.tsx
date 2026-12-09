import React, { useState } from 'react';
import { X, Feather, Sparkles, Check } from 'lucide-react';
import { MuskFragrance } from '../types';
import { PerfumeBottleVisual } from './PerfumeBottleVisual';
import { luxuryAudio } from '../services/audio';

interface EngravingModalProps {
  musk: MuskFragrance | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmEngraving: (musk: MuskFragrance, text: string, ribbon: string) => void;
}

export const EngravingModal: React.FC<EngravingModalProps> = ({
  musk,
  isOpen,
  onClose,
  onConfirmEngraving,
}) => {
  const [text, setText] = useState('');
  const [selectedRibbon, setSelectedRibbon] = useState('Bordeaux Velours');

  if (!isOpen || !musk) return null;

  const ribbons = [
    { id: 'bordeaux', name: 'Bordeaux Velours', hex: '#68182f' },
    { id: 'or', name: 'Or Florentin', hex: '#d4af37' },
    { id: 'emeraude', name: 'Vert Émeraude', hex: '#064e3b' },
    { id: 'noir', name: 'Noir Ébène', hex: '#18181b' },
  ];

  const handleConfirm = () => {
    luxuryAudio.playSpray();
    onConfirmEngraving(musk, text.trim(), selectedRibbon);
    setText('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md select-none">
      <div className="relative max-w-2xl w-full glass-panel-glow rounded-3xl p-6 sm:p-8 border border-gold/40 shadow-[0_0_60px_rgba(212,175,55,0.25)]">
        
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-champagne/60 hover:text-gold transition-colors hover:bg-gold/10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 text-xs font-cinzel uppercase text-gold tracking-widest font-bold mb-1">
            <Feather className="w-4 h-4" />
            <span>Atelier de Haute Gravure</span>
          </div>
          <h3 className="font-cinzel text-2xl sm:text-3xl font-bold text-white">
            Personnalisation de Votre Flacon
          </h3>
          <p className="font-cormorant italic text-sm text-gold-light/90">
            « Gravé à la feuille d'or 24 carats par nos maîtres calligraphes florentins »
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
          
          {/* Live Bottle Visual Preview */}
          <div className="flex flex-col items-center justify-center bg-burgundy-950/60 p-4 rounded-2xl border border-gold/20">
            <PerfumeBottleVisual
              musk={musk}
              isHero={false}
              engravingText={text || 'VOS INITIALES'}
            />
            <div className="text-[10px] font-cinzel uppercase tracking-widest text-gold-light/80 mt-2">
              Aperçu en Direct sur Verre
            </div>
          </div>

          {/* Configuration Form */}
          <div className="space-y-5 text-left">
            <div>
              <label className="text-xs font-cinzel uppercase text-gold tracking-wider block mb-1.5 font-bold">
                Texte Gravé (18 Caractères Max)
              </label>
              <input
                type="text"
                maxLength={18}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Ex: H. & M. • 1888"
                className="w-full bg-burgundy-900/90 border border-gold/40 rounded-xl px-4 py-3 text-sm text-champagne placeholder:text-champagne/40 focus:outline-none focus:border-gold font-cinzel uppercase tracking-wider"
              />
              <div className="text-[10px] text-champagne/60 mt-1 flex justify-between">
                <span>Lettres majuscules & chiffres</span>
                <span>{text.length}/18</span>
              </div>
            </div>

            {/* Ribbon Selection */}
            <div>
              <label className="text-xs font-cinzel uppercase text-gold tracking-wider block mb-2 font-bold">
                Ruban de Soie & Sceau
              </label>
              <div className="grid grid-cols-2 gap-2">
                {ribbons.map((ribbon) => {
                  const isSelected = selectedRibbon === ribbon.name;
                  return (
                    <button
                      key={ribbon.id}
                      onClick={() => setSelectedRibbon(ribbon.name)}
                      className={`p-2 rounded-xl border text-left text-xs font-cinzel transition-all flex items-center gap-2 ${
                        isSelected
                          ? 'border-gold bg-gold/15 text-white font-bold'
                          : 'border-white/10 text-champagne/70 hover:border-gold/40'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full inline-block border border-white/30"
                        style={{ backgroundColor: ribbon.hex }}
                      />
                      <span className="truncate text-[11px]">{ribbon.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Courtesy info */}
            <div className="p-3 rounded-xl bg-gold/10 border border-gold/25 text-[11px] text-champagne/80 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
              <span>
                Prestation de gravure & pose du ruban florentin <strong>offerte</strong> par la Maison pour toute commande en ligne.
              </span>
            </div>

            {/* Confirm button */}
            <button
              onClick={handleConfirm}
              className="w-full py-3.5 bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-widest rounded-full hover:scale-105 transition-transform flex items-center justify-center gap-2 shadow-lg shadow-gold/25"
            >
              <Check className="w-4 h-4" />
              <span>Confirmer la Gravure & Ajouter au Coffret</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
