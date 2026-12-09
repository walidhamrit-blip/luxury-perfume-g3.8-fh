import React, { useState } from 'react';
import { Sparkles, X, ArrowRight, RotateCcw, ShoppingBag, Eye } from 'lucide-react';
import { MuskFragrance } from '../types';
import { MUSK_COLLECTION } from '../data/perfumes';
import { luxuryAudio } from '../services/audio';
import { useStore } from '../context/StoreContext';

interface FragranceQuizProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectResult: (musk: MuskFragrance) => void;
  onAddToCart: (musk: MuskFragrance) => void;
}

interface Question {
  id: number;
  title: string;
  subtitle: string;
  options: {
    label: string;
    detail: string;
    muskTarget: string;
  }[];
}

const QUESTIONS: Question[] = [
  {
    id: 1,
    title: 'Quel sillage désirez-vous imprimer sur votre passage ?',
    subtitle: 'La projection définit la relation intime entre votre essence et le monde.',
    options: [
      {
        label: 'Un voile intime et sacré',
        detail: 'Une douceur laiteuse seconde peau, pure et immaculée.',
        muskTarget: 'tahara',
      },
      {
        label: 'Une caresse fruitée et voluptueuse',
        detail: 'La gourmandise noble de la grenade et des roses royales.',
        muskTarget: 'grenade',
      },
      {
        label: 'Un souffle d’océan et de vent frais',
        detail: 'La limpidité du coton poudré et des embruns marins.',
        muskTarget: 'power',
      },
      {
        label: 'Une alchimie d’or chaud et de miel',
        detail: 'Le rayonnement flamboyant du safran et des résines solaires.',
        muskTarget: 'ambre',
      },
    ],
  },
  {
    id: 2,
    title: 'À quel instant vos sens sont-ils les plus éveillés ?',
    subtitle: 'Le rythme solaire influence les réfractions de chaque fragrance.',
    options: [
      {
        label: 'L’Aurore printanière',
        detail: 'La rosée fraîche sur les feuilles de verger et de figuier.',
        muskTarget: 'pistache',
      },
      {
        label: 'Le Zénith ensoleillé',
        detail: 'Les agrumes mûrs baignés par le soleil de Sicile.',
        muskTarget: 'mandarine',
      },
      {
        label: 'Le Crépuscule florentin',
        detail: 'L’heure bleue où fleurissent les pivoines et les roses de Taïf.',
        muskTarget: 'rose',
      },
      {
        label: 'La Nuit secrète des palais',
        detail: 'Le silence impérial, le cuir de Cordoue et le bois d’agar sombre.',
        muskTarget: 'kaki',
      },
    ],
  },
  {
    id: 3,
    title: 'Quelle texture précieuse vous attire irrésistiblement ?',
    subtitle: 'La sensation tactile transcrite en architecture olfactive.',
    options: [
      {
        label: 'Le Velours améthyste profond',
        detail: 'La somptuosité de l’iris noir et de l’orchidée pourpre.',
        muskTarget: 'violette',
      },
      {
        label: 'L’Argent massif poli',
        detail: 'L’élégance froide du poivre noir, de l’encens et de l’ébène.',
        muskTarget: 'argent',
      },
      {
        label: 'Le Céladon et la glace cristalline',
        detail: 'Le frisson revigorant de la menthe givrée et du thé vert.',
        muskTarget: 'menthe',
      },
      {
        label: 'Le Saphir bleu des profondeurs',
        detail: 'La puissance minérale de la baie de genièvre et de l’ambre gris.',
        muskTarget: 'sapphire',
      },
    ],
  },
];

export const FragranceQuiz: React.FC<FragranceQuizProps> = ({
  isOpen,
  onClose,
  onSelectResult,
  onAddToCart,
}) => {
  const { formatPrice } = useStore();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);
  const [resultMusk, setResultMusk] = useState<MuskFragrance | null>(null);

  if (!isOpen) return null;

  const handleSelectOption = (targetMuskId: string) => {
    luxuryAudio.playChime(1.1);
    const updated = [...selectedAnswers, targetMuskId];
    setSelectedAnswers(updated);

    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Determine best match (last selected or majority)
      const matchedId = updated[updated.length - 1] || 'grenade';
      const matched = MUSK_COLLECTION.find((m) => m.id === matchedId) || MUSK_COLLECTION[0];
      setResultMusk(matched);
      luxuryAudio.playKeyholeUnlock();
    }
  };

  const handleReset = () => {
    setCurrentStep(0);
    setSelectedAnswers([]);
    setResultMusk(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md select-none">
      <div className="relative max-w-2xl w-full glass-panel-glow rounded-3xl p-6 sm:p-8 border border-gold/40 shadow-[0_0_60px_rgba(212,175,55,0.25)]">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-champagne/60 hover:text-gold transition-colors hover:bg-gold/10"
        >
          <X className="w-5 h-5" />
        </button>

        {!resultMusk ? (
          <div>
            {/* Step indicator */}
            <div className="flex items-center justify-between mb-6 border-b border-gold/20 pb-3">
              <div className="inline-flex items-center gap-2 text-xs font-cinzel uppercase text-gold tracking-widest font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Diagnostic Olfactif Sur-Mesure</span>
              </div>
              <div className="text-xs font-cinzel text-champagne/60">
                Étape {currentStep + 1} sur {QUESTIONS.length}
              </div>
            </div>

            {/* Question Details */}
            <div className="text-center mb-8">
              <h3 className="font-cinzel text-xl sm:text-2xl font-bold text-white mb-2">
                {QUESTIONS[currentStep].title}
              </h3>
              <p className="font-cormorant italic text-sm text-gold-light/90">
                {QUESTIONS[currentStep].subtitle}
              </p>
            </div>

            {/* Options list */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {QUESTIONS[currentStep].options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(option.muskTarget)}
                  className="group p-4 rounded-2xl glass-panel border border-gold/25 hover:border-gold hover:bg-gold/10 text-left transition-all duration-300 hover:scale-[1.02]"
                >
                  <div className="font-cinzel text-xs font-bold text-white group-hover:text-gold uppercase tracking-wider mb-1">
                    {option.label}
                  </div>
                  <div className="text-xs text-champagne/70 font-light">
                    {option.detail}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* RESULT SCREEN */
          <div className="text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/20 border border-gold/40 text-gold text-xs font-cinzel uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Votre Révélation Olfactive</span>
            </div>

            <div>
              <div className="font-amiri text-2xl text-gold-light font-bold">
                {resultMusk.arabicName}
              </div>
              <h3 className="font-cinzel text-2xl sm:text-3xl font-bold text-white mt-1">
                {resultMusk.name}
              </h3>
              <p className="font-cormorant italic text-lg text-gold-light">
                {resultMusk.subTitle}
              </p>
            </div>

            <div className="p-4 rounded-2xl glass-panel border border-gold/30 max-w-md mx-auto text-xs text-champagne/80 font-light">
              <p className="font-cormorant italic text-sm text-gold-light/90 mb-2">
                {resultMusk.poeticVerse}
              </p>
              <p>{resultMusk.description}</p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <button
                onClick={() => {
                  onSelectResult(resultMusk);
                  onClose();
                }}
                className="px-6 py-3 rounded-full border border-gold text-gold font-cinzel text-xs uppercase tracking-widest hover:bg-gold hover:text-burgundy-950 transition-colors flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                <span>Explorer sur le Piédestal</span>
              </button>

              <button
                type="button"
                disabled={(resultMusk.stock ?? 20) <= 0}
                onClick={() => {
                  onAddToCart(resultMusk);
                  onClose();
                }}
                className="px-8 py-3 rounded-full bg-gradient-to-r from-gold via-gold-light to-gold text-burgundy-950 font-cinzel text-xs font-bold uppercase tracking-widest hover:scale-105 transition-transform flex items-center gap-2 shadow-lg shadow-gold/20 disabled:opacity-40 disabled:pointer-events-none"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Acquire This Essence — {formatPrice(resultMusk.price)}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div>
              <button
                onClick={handleReset}
                className="text-[11px] font-cinzel uppercase text-champagne/50 hover:text-gold tracking-widest inline-flex items-center gap-1 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Recommencer le diagnostic</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
