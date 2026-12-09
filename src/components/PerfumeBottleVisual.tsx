import React from 'react';
import { MuskFragrance } from '../types';
import { useStore } from '../context/StoreContext';
import { tAlt } from '../utils/i18n';

interface PerfumeBottleVisualProps {
  musk: MuskFragrance;
  isHero?: boolean;
  engravingText?: string;
  forceSvgRender?: boolean;
}

export const PerfumeBottleVisual: React.FC<PerfumeBottleVisualProps> = ({
  musk,
  isHero = false,
  engravingText = '',
  forceSvgRender = false,
}) => {
  const { language } = useStore();
  // Only render custom studio photo in Hero / Presentation showcase (never inside article cards, which stay 100% background-free)
  if (isHero && musk.isCustomImage && musk.image && !forceSvgRender) {
    return (
      <div className="relative group flex flex-col items-center justify-center p-2 select-none cursor-zoom-in">
        {/* Dynamic color glow aura */}
        <div
          className="absolute inset-0 rounded-full blur-3xl transition-all duration-1000 pointer-events-none group-hover:scale-125 group-hover:opacity-90"
          style={{
            background: musk.glowHex,
            opacity: 0.72,
            transform: 'scale(1.15)',
          }}
        />

        {/* Ambient specular highlight */}
        <div className="absolute top-1/4 w-36 h-36 bg-amber-200/25 rounded-full blur-2xl pointer-events-none transition-transform duration-700 group-hover:scale-125" />

        {/* Studio bottle photo with breathing presentation zoom + deep hover zoom */}
        <div className="relative z-10 flex items-center justify-center animate-bottle-zoom">
          <img
            src={musk.image}
            alt={tAlt(
              language,
              `${musk.nameEn} — LA DOLCE MAISON`,
              `${musk.arabicName} — LA DOLCE MAISON`
            )}
            width={640}
            height={960}
            decoding="async"
            fetchPriority="high"
            className="object-contain drop-shadow-[0_25px_40px_rgba(0,0,0,0.92)] transition-transform duration-700 ease-out group-hover:scale-[1.18] max-h-[380px] sm:max-h-[440px] md:max-h-[480px] rounded-2xl"
          />

          {/* Real-time custom gold engraving overlay for photo view */}
          {engravingText && (
            <div
              className="absolute bottom-16 sm:bottom-20 z-20 px-3 py-1 bg-burgundy-950/80 backdrop-blur-md rounded border border-gold/60 shadow-lg text-center font-cinzel text-gold text-xs tracking-[0.25em] uppercase font-bold italic transition-all duration-300 animate-pulse"
            >
              ✦ {engravingText} ✦
            </div>
          )}
        </div>
      </div>
    );
  }

  // High-precision SVG Chromatic Glass Shader (isolated background-free crystal flacon with presentation zoom)
  return (
    <div className={`relative group flex flex-col items-center justify-center p-3 select-none ${isHero ? 'cursor-zoom-in' : ''}`}>
      {/* Background color glow halo */}
      <div
        className="absolute inset-0 rounded-full blur-3xl transition-all duration-1000 pointer-events-none group-hover:scale-125"
        style={{
          background: musk.glowHex,
          opacity: isHero ? 0.75 : 0.42,
          transform: isHero ? 'scale(1.2)' : 'scale(0.95)',
        }}
      />

      <div
        className={`relative z-10 transition-transform duration-700 ease-out ${
          isHero
            ? 'w-64 sm:w-72 h-[380px] sm:h-[440px] animate-bottle-zoom group-hover:scale-[1.18]'
            : 'w-44 h-[240px] group-hover:scale-[1.14]'
        }`}
      >
        <svg
          viewBox="0 0 200 300"
          className="w-full h-full drop-shadow-[0_25px_45px_rgba(0,0,0,0.95)]"
        >
          <defs>
            {/* Liquid perfume shader gradient */}
            <linearGradient id={`liquid-${musk.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={musk.colorHex} stopOpacity="0.88" />
              <stop offset="45%" stopColor={musk.colorHex} stopOpacity="0.95" />
              <stop offset="85%" stopColor="#1a0408" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#0d0104" stopOpacity="0.98" />
            </linearGradient>

            {/* Inner fluid glow */}
            <radialGradient id={`glow-${musk.id}`} cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.3" />
              <stop offset="50%" stopColor={musk.colorHex} stopOpacity="0.6" />
              <stop offset="100%" stopColor="#0a0104" stopOpacity="0.9" />
            </radialGradient>

            {/* Glass reflection beam */}
            <linearGradient id={`glassShine-${musk.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.5" />
              <stop offset="18%" stopColor="#ffffff" stopOpacity="0.12" />
              <stop offset="40%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="75%" stopColor="#ffffff" stopOpacity="0.05" />
              <stop offset="92%" stopColor="#ffffff" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.6" />
            </linearGradient>

            {/* White Alabaster / Carrara Marble Spherical Stopper Gradient */}
            <radialGradient id="capGrad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="45%" stopColor="#f4f5f5" />
              <stop offset="75%" stopColor="#d5dbe0" />
              <stop offset="100%" stopColor="#9da6af" />
            </radialGradient>

            {/* Gold metallic accent */}
            <linearGradient id="goldCollar" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff3be" />
              <stop offset="50%" stopColor="#d4af37" />
              <stop offset="100%" stopColor="#856414" />
            </linearGradient>
          </defs>

          {/* Ground contact shadow */}
          <ellipse cx="100" cy="286" rx="72" ry="12" fill="rgba(0,0,0,0.75)" filter="blur(6px)" />

          {/* Heavy Crystal Glass Base (Bottom thick glass wall) */}
          <rect
            x="32"
            y="255"
            width="136"
            height="18"
            rx="5"
            fill="rgba(255, 255, 255, 0.2)"
            stroke="rgba(255, 255, 255, 0.4)"
            strokeWidth="1.5"
          />

          {/* Flacon Rectangular Body (Liquid core) */}
          <rect
            x="32"
            y="94"
            width="136"
            height="172"
            rx="14"
            fill={`url(#liquid-${musk.id})`}
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="2.5"
          />

          {/* Inner Caustic Highlight */}
          <rect
            x="36"
            y="98"
            width="128"
            height="164"
            rx="12"
            fill={`url(#glow-${musk.id})`}
            opacity="0.75"
          />

          {/* Polished Glass Specular Reflections */}
          <rect
            x="32"
            y="94"
            width="136"
            height="172"
            rx="14"
            fill={`url(#glassShine-${musk.id})`}
            pointerEvents="none"
          />

          {/* Center Calligraphy & IBRAQ Crest */}
          <g fill="#ffffff" opacity="0.95" className="drop-shadow">
            {/* Arabic calligraphy "مسك" */}
            <text
              x="100"
              y="148"
              textAnchor="middle"
              fontFamily="'Amiri', serif"
              fontSize="30"
              fontWeight="bold"
              letterSpacing="1"
            >
              مسك
            </text>

            {/* Specific Fragrance Arabic Name */}
            <text
              x="100"
              y="174"
              textAnchor="middle"
              fontFamily="'Amiri', serif"
              fontSize="16"
              fontWeight="bold"
            >
              {musk.arabicName.replace('مسك', '').trim()}
            </text>

            {/* IBRAQ Geometric Seal */}
            <g transform="translate(100, 206) scale(0.85)">
              <polygon
                points="0,-14 9,0 0,14 -9,0"
                fill="none"
                stroke="#ffffff"
                strokeWidth="1.6"
              />
              <circle cx="0" cy="0" r="2.5" fill="#ffffff" />
            </g>

            {/* Brand Signature */}
            <text
              x="100"
              y="235"
              textAnchor="middle"
              fontFamily="'Cinzel', serif"
              fontSize="13"
              letterSpacing="5"
              fontWeight="600"
            >
              IBRAQ
            </text>

            {/* Sub-label */}
            <text
              x="100"
              y="248"
              textAnchor="middle"
              fontFamily="'Cinzel', serif"
              fontSize="7.5"
              letterSpacing="3"
              opacity="0.8"
            >
              HAUTE PARFUMERIE
            </text>
          </g>

          {/* Real-time Custom Gold Engraving on Glass */}
          {engravingText && (
            <g transform="translate(100, 263)">
              <rect
                x="-55"
                y="-10"
                width="110"
                height="18"
                rx="4"
                fill="rgba(14, 2, 5, 0.85)"
                stroke="#d4af37"
                strokeWidth="0.8"
              />
              <text
                x="0"
                y="3"
                textAnchor="middle"
                fontFamily="'Cinzel', serif"
                fontSize="8"
                letterSpacing="2"
                fill="#fbf0b9"
                fontWeight="bold"
              >
                ✦ {engravingText.toUpperCase()} ✦
              </text>
            </g>
          )}

          {/* Flacon Neck in Chiselled Gold/Silver Ring */}
          <rect
            x="82"
            y="78"
            width="36"
            height="18"
            rx="3"
            fill="url(#goldCollar)"
            stroke="rgba(255,255,255,0.6)"
            strokeWidth="1"
          />
          <line
            x1="82"
            y1="87"
            x2="118"
            y2="87"
            stroke="#5d440c"
            strokeWidth="1.2"
          />

          {/* Spherical White Alabaster Stopper */}
          <circle
            cx="100"
            cy="50"
            r="35"
            fill="url(#capGrad)"
            stroke="#cbd5e1"
            strokeWidth="1.6"
          />

          {/* Arabesque Engravings on the Stopper */}
          <g fill="none" stroke="#64748b" strokeWidth="1.3" opacity="0.8">
            <path d="M84 50 C88 36, 112 36, 116 50 C112 64, 88 64, 84 50 Z" />
            <path d="M92 44 C95 38, 105 38, 108 44" />
            <path d="M92 56 C95 62, 105 62, 108 56" />
            <circle cx="100" cy="50" r="3" fill="#94a3b8" />
          </g>

          {/* Top light glint on stopper */}
          <ellipse cx="90" cy="32" rx="10" ry="4" fill="#ffffff" opacity="0.65" />
        </svg>
      </div>
    </div>
  );
};
