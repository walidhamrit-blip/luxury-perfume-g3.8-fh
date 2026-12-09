import React from 'react';
import { CollectionItem } from '../types';

interface BeautyArticleVisualProps {
  item: CollectionItem;
  isLarge?: boolean;
}

type VisualArchetype =
  | 'lipstick'
  | 'palette'
  | 'cushion'
  | 'lipoil'
  | 'mascara'
  | 'serum'
  | 'jar'
  | 'mist'
  | 'extrait'
  | 'attar'
  | 'candle'
  | 'coffret';

function resolveArchetype(item: CollectionItem): {
  archetype: VisualArchetype;
  primaryColor: string;
  secondaryColor: string;
  glowColor: string;
} {
  const id = item.id;

  if (id === 'mkp-1') {
    return {
      archetype: 'lipstick',
      primaryColor: '#be123c',
      secondaryColor: '#d4af37',
      glowColor: 'rgba(190, 18, 60, 0.45)',
    };
  }
  if (id === 'mkp-2' || id === 'mkp-6') {
    return {
      archetype: 'palette',
      primaryColor: id === 'mkp-6' ? '#e11d48' : '#d97706',
      secondaryColor: '#f5d77f',
      glowColor: id === 'mkp-6' ? 'rgba(225, 29, 72, 0.4)' : 'rgba(217, 119, 6, 0.42)',
    };
  }
  if (id === 'mkp-3') {
    return {
      archetype: 'cushion',
      primaryColor: '#e6c39c',
      secondaryColor: '#d4af37',
      glowColor: 'rgba(212, 175, 55, 0.42)',
    };
  }
  if (id === 'mkp-4') {
    return {
      archetype: 'lipoil',
      primaryColor: '#db2777',
      secondaryColor: '#fbbf24',
      glowColor: 'rgba(219, 39, 119, 0.42)',
    };
  }
  if (id === 'mkp-5') {
    return {
      archetype: 'mascara',
      primaryColor: '#1e293b',
      secondaryColor: '#d4af37',
      glowColor: 'rgba(212, 175, 55, 0.35)',
    };
  }
  if (id === 'skin-1' || id === 'skin-2') {
    return {
      archetype: 'serum',
      primaryColor: '#f59e0b',
      secondaryColor: '#fde68a',
      glowColor: 'rgba(245, 158, 11, 0.48)',
    };
  }
  if (id === 'skin-3' || id === 'skin-4' || id === 'hair-2' || id === 'bath-2' || id === 'bath-3') {
    const isRuby = id === 'bath-3' || id === 'skin-3';
    return {
      archetype: 'jar',
      primaryColor: isRuby ? '#9f1239' : '#d97706',
      secondaryColor: '#f5d77f',
      glowColor: isRuby ? 'rgba(159, 18, 57, 0.42)' : 'rgba(217, 119, 6, 0.42)',
    };
  }
  if (id === 'skin-5' || id === 'hair-1' || id === 'bath-1') {
    return {
      archetype: 'mist',
      primaryColor: '#e11d48',
      secondaryColor: '#f5d77f',
      glowColor: 'rgba(225, 29, 72, 0.4)',
    };
  }
  if (item.category === 'oud-attars') {
    return {
      archetype: 'attar',
      primaryColor: '#92400e',
      secondaryColor: '#d4af37',
      glowColor: 'rgba(212, 175, 55, 0.45)',
    };
  }
  if (item.category === 'haute-parfumerie') {
    return {
      archetype: 'extrait',
      primaryColor: id === 'ext-2' ? '#6d28d9' : '#9f1239',
      secondaryColor: '#d4af37',
      glowColor: id === 'ext-2' ? 'rgba(109, 40, 217, 0.45)' : 'rgba(159, 18, 57, 0.45)',
    };
  }
  if (item.category === 'maison') {
    return {
      archetype: 'candle',
      primaryColor: '#7f1d1d',
      secondaryColor: '#d4af37',
      glowColor: 'rgba(212, 175, 55, 0.42)',
    };
  }
  return {
    archetype: 'coffret',
    primaryColor: '#881337',
    secondaryColor: '#d4af37',
    glowColor: 'rgba(212, 175, 55, 0.45)',
  };
}

export const BeautyArticleVisual: React.FC<BeautyArticleVisualProps> = ({
  item,
  isLarge = false,
}) => {
  const { archetype, primaryColor, secondaryColor, glowColor } = resolveArchetype(item);
  const uid = item.id.replace(/[^a-zA-Z0-9_-]/g, '');

  return (
    <div className="relative group flex flex-col items-center justify-center p-3 select-none">
      {/* Pure ambient aura — zero background image */}
      <div
        className="absolute inset-4 rounded-full blur-3xl transition-all duration-700 pointer-events-none group-hover:scale-125"
        style={{
          background: glowColor,
          opacity: isLarge ? 0.65 : 0.38,
        }}
      />

      <div
        className={`relative z-10 transition-transform duration-700 ease-out ${
          isLarge
            ? 'w-56 h-72 animate-bottle-zoom group-hover:scale-[1.15]'
            : 'w-44 h-[210px] group-hover:scale-[1.14]'
        }`}
      >
        <svg
          viewBox="0 0 220 260"
          className="w-full h-full drop-shadow-[0_22px_35px_rgba(0,0,0,0.88)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`gold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#926f1b" />
              <stop offset="28%" stopColor="#f9e596" />
              <stop offset="52%" stopColor="#d4af37" />
              <stop offset="78%" stopColor="#fff2b2" />
              <stop offset="100%" stopColor="#78570d" />
            </linearGradient>

            <linearGradient id={`body-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={primaryColor} stopOpacity="0.95" />
              <stop offset="55%" stopColor={primaryColor} stopOpacity="0.88" />
              <stop offset="100%" stopColor="#190308" stopOpacity="0.98" />
            </linearGradient>

            <linearGradient id={`shine-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
              <stop offset="22%" stopColor="#ffffff" stopOpacity="0.08" />
              <stop offset="78%" stopColor="#ffffff" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.38" />
            </linearGradient>

            <radialGradient id={`pearl-${uid}`} cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor={secondaryColor} />
              <stop offset="100%" stopColor={primaryColor} />
            </radialGradient>
          </defs>

          {/* Subtle golden floating pedestal shadow */}
          <ellipse cx="110" cy="242" rx="58" ry="7" fill="rgba(212,175,55,0.22)" />

          {archetype === 'lipstick' && (
            <g>
              {/* Velvet bullet */}
              <path
                d="M92 92 L92 52 C92 34, 128 24, 128 48 L128 92 Z"
                fill={`url(#body-${uid})`}
              />
              <ellipse cx="110" cy="40" rx="14" ry="8" fill="#fb7185" opacity="0.45" />
              {/* Gold inner collar */}
              <rect x="86" y="90" width="48" height="44" rx="3" fill={`url(#gold-${uid})`} />
              <line x1="86" y1="102" x2="134" y2="102" stroke="#5c4008" strokeWidth="1.2" />
              {/* Chiselled Baroque Case */}
              <rect
                x="78"
                y="132"
                width="64"
                height="98"
                rx="8"
                fill={`url(#gold-${uid})`}
                stroke="#fff3b8"
                strokeWidth="1"
              />
              <rect
                x="84"
                y="140"
                width="52"
                height="82"
                rx="5"
                fill="rgba(35,5,13,0.72)"
                stroke={`url(#gold-${uid})`}
                strokeWidth="1.2"
              />
              <circle cx="110" cy="181" r="15" fill="none" stroke={`url(#gold-${uid})`} strokeWidth="1.5" />
              <text
                x="110"
                y="185"
                textAnchor="middle"
                fill="#f8e496"
                fontSize="10"
                fontFamily="Cinzel, serif"
                fontWeight="700"
              >
                LDM
              </text>
            </g>
          )}

          {archetype === 'palette' && (
            <g>
              {/* Open top mirror lid */}
              <rect
                x="38"
                y="36"
                width="144"
                height="88"
                rx="12"
                fill={`url(#gold-${uid})`}
                stroke="#fff2b2"
                strokeWidth="1.2"
              />
              <rect x="46" y="44" width="128" height="72" rx="8" fill="#1e060d" />
              <rect x="50" y="48" width="120" height="64" rx="6" fill={`url(#shine-${uid})`} opacity="0.55" />
              <text
                x="110"
                y="84"
                textAnchor="middle"
                fill="#f8e496"
                fontSize="8.5"
                fontFamily="Cinzel, serif"
                letterSpacing="2"
              >
                LA DOLCE MAISON
              </text>
              {/* Hinge */}
              <rect x="48" y="123" width="124" height="7" rx="3" fill={`url(#gold-${uid})`} />
              {/* Lower 4-pan palette */}
              <rect
                x="30"
                y="130"
                width="160"
                height="94"
                rx="12"
                fill="#22050d"
                stroke={`url(#gold-${uid})`}
                strokeWidth="3"
              />
              <rect x="43" y="144" width="30" height="64" rx="5" fill="#f7e3b5" />
              <rect x="78" y="144" width="30" height="64" rx="5" fill="#f4a29e" />
              <rect x="113" y="144" width="30" height="64" rx="5" fill="#d97706" />
              <rect x="148" y="144" width="30" height="64" rx="5" fill={primaryColor} />
              <rect x="43" y="144" width="135" height="64" rx="5" fill={`url(#shine-${uid})`} opacity="0.28" />
            </g>
          )}

          {archetype === 'cushion' && (
            <g>
              {/* Open upper gold baroque lid */}
              <ellipse
                cx="110"
                cy="82"
                rx="58"
                ry="46"
                fill={`url(#gold-${uid})`}
                stroke="#fff4bc"
                strokeWidth="1.5"
              />
              <ellipse cx="110" cy="82" rx="46" ry="35" fill="#23050d" stroke={`url(#gold-${uid})`} strokeWidth="1.2" />
              <circle cx="110" cy="82" r="20" fill="none" stroke={`url(#gold-${uid})`} strokeWidth="1.5" />
              <text
                x="110"
                y="86"
                textAnchor="middle"
                fill="#f8e496"
                fontSize="10"
                fontFamily="Cinzel, serif"
                fontWeight="700"
              >
                24K
              </text>
              {/* Lower cushion base */}
              <ellipse
                cx="110"
                cy="176"
                rx="64"
                ry="44"
                fill={`url(#gold-${uid})`}
                stroke="#fff4bc"
                strokeWidth="1.5"
              />
              <ellipse cx="110" cy="172" rx="50" ry="32" fill="#e8c39e" stroke="#78570d" strokeWidth="1.5" />
              <ellipse cx="136" cy="182" rx="24" ry="15" fill="#fffaf0" stroke="#d4af37" strokeWidth="1" />
            </g>
          )}

          {archetype === 'lipoil' && (
            <g>
              {/* Gold sculpted wand cap */}
              <rect x="90" y="30" width="40" height="62" rx="8" fill={`url(#gold-${uid})`} />
              <circle cx="110" cy="26" r="9" fill={`url(#gold-${uid})`} />
              {/* Crystal vial */}
              <rect
                x="80"
                y="92"
                width="60"
                height="136"
                rx="16"
                fill={`url(#body-${uid})`}
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="2"
              />
              {/* Suspended 24K gold flakes */}
              <circle cx="96" cy="126" r="2.2" fill="#fde68a" />
              <circle cx="122" cy="142" r="1.8" fill="#fde68a" />
              <circle cx="105" cy="168" r="2.5" fill="#fde68a" />
              <circle cx="124" cy="192" r="2" fill="#fde68a" />
              <circle cx="95" cy="198" r="1.6" fill="#fde68a" />
              <rect x="92" y="135" width="36" height="48" rx="5" fill="rgba(24,3,9,0.78)" stroke={`url(#gold-${uid})`} />
              <text x="110" y="158" textAnchor="middle" fill="#f8e496" fontSize="8" fontFamily="Cinzel, serif" fontWeight="700">
                24K
              </text>
              <text x="110" y="171" textAnchor="middle" fill="#ffffff" fontSize="6.5" fontFamily="Cinzel, serif">
                LIP OIL
              </text>
              <rect x="80" y="92" width="60" height="136" rx="16" fill={`url(#shine-${uid})`} />
            </g>
          )}

          {archetype === 'mascara' && (
            <g>
              {/* Sculpted mascara tube */}
              <rect
                x="72"
                y="46"
                width="42"
                height="182"
                rx="12"
                fill="#130308"
                stroke={`url(#gold-${uid})`}
                strokeWidth="2.5"
              />
              <rect x="72" y="46" width="42" height="62" rx="10" fill={`url(#gold-${uid})`} />
              <text
                x="93"
                y="162"
                textAnchor="middle"
                fill="#f8e496"
                fontSize="8"
                fontFamily="Cinzel, serif"
                writingMode="tb"
              >
                OBSIDIAN
              </text>
              {/* Arabian Kajal wand leaning alongside */}
              <g transform="rotate(10 144 135)">
                <line x1="142" y1="42" x2="142" y2="222" stroke={`url(#gold-${uid})`} strokeWidth="8" strokeLinecap="round" />
                <polygon points="138,44 146,44 142,26" fill="#0f172a" />
                <ellipse cx="142" cy="64" rx="10" ry="18" fill="#0f172a" opacity="0.9" />
              </g>
            </g>
          )}

          {archetype === 'serum' && (
            <g>
              {/* Crystal bulb dropper */}
              <path d="M98 48 C98 24, 122 24, 122 48 L122 66 L98 66 Z" fill="rgba(255,255,255,0.85)" stroke="#d4af37" strokeWidth="1.2" />
              <rect x="90" y="66" width="40" height="28" rx="4" fill={`url(#gold-${uid})`} />
              {/* Faceted crystal bottle */}
              <polygon
                points="74,104 146,104 158,132 148,228 72,228 62,132"
                fill={`url(#body-${uid})`}
                stroke={`url(#gold-${uid})`}
                strokeWidth="2"
              />
              {/* Inner pipette + 24K flakes */}
              <line x1="110" y1="94" x2="110" y2="198" stroke="rgba(255,255,255,0.5)" strokeWidth="4" />
              <circle cx="84" cy="136" r="2.2" fill="#fff7cc" />
              <circle cx="136" cy="144" r="2.4" fill="#fff7cc" />
              <circle cx="88" cy="196" r="2" fill="#fff7cc" />
              <circle cx="132" cy="202" r="2.2" fill="#fff7cc" />
              {/* Gold cartouche */}
              <rect x="82" y="136" width="56" height="54" rx="8" fill="rgba(26,4,10,0.84)" stroke={`url(#gold-${uid})`} strokeWidth="1.6" />
              <text x="110" y="158" textAnchor="middle" fill="#f8e496" fontSize="9.5" fontFamily="Cinzel, serif" fontWeight="700">
                24K GOLD
              </text>
              <text x="110" y="174" textAnchor="middle" fill="#f7f1e5" fontSize="6.5" fontFamily="Cinzel, serif" letterSpacing="1">
                ELIXIR
              </text>
              <polygon points="74,104 146,104 158,132 148,228 72,228 62,132" fill={`url(#shine-${uid})`} />
            </g>
          )}

          {archetype === 'jar' && (
            <g>
              {/* Crown finial handle */}
              <path
                d="M92 78 C92 58, 128 58, 128 78"
                fill="none"
                stroke={`url(#gold-${uid})`}
                strokeWidth="5"
                strokeLinecap="round"
              />
              {/* Ornate gold dome lid */}
              <rect
                x="52"
                y="78"
                width="116"
                height="40"
                rx="12"
                fill={`url(#gold-${uid})`}
                stroke="#fff5c0"
                strokeWidth="1.4"
              />
              <line x1="56" y1="98" x2="164" y2="98" stroke="#6b4c0b" strokeWidth="1.2" strokeDasharray="4 3" />
              {/* Faceted crystal cream jar */}
              <path
                d="M46 122 L174 122 L164 218 C162 226, 152 230, 110 230 C68 230, 58 226, 56 218 Z"
                fill={`url(#body-${uid})`}
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="2"
              />
              <rect x="70" y="146" width="80" height="50" rx="7" fill="rgba(24,3,9,0.85)" stroke={`url(#gold-${uid})`} strokeWidth="1.6" />
              <text x="110" y="168" textAnchor="middle" fill="#f8e496" fontSize="8.5" fontFamily="Cinzel, serif" fontWeight="700">
                ROYAL CRÈME
              </text>
              <text x="110" y="183" textAnchor="middle" fill="#f7f1e5" fontSize="6.5" fontFamily="Cinzel, serif" letterSpacing="1">
                24K ALCHEMY
              </text>
              <path
                d="M46 122 L174 122 L164 218 C162 226, 152 230, 110 230 C68 230, 58 226, 56 218 Z"
                fill={`url(#shine-${uid})`}
              />
            </g>
          )}

          {archetype === 'mist' && (
            <g>
              {/* Vintage couture atomizer bulb & tassel */}
              <ellipse cx="60" cy="64" rx="22" ry="14" fill={`url(#gold-${uid})`} />
              <path d="M82 64 Q96 64 102 72" fill="none" stroke={`url(#gold-${uid})`} strokeWidth="4" />
              <rect x="94" y="64" width="32" height="32" rx="5" fill={`url(#gold-${uid})`} />
              {/* Frosted rose-crystal bottle */}
              <rect
                x="66"
                y="96"
                width="88"
                height="132"
                rx="22"
                fill={`url(#body-${uid})`}
                stroke={`url(#gold-${uid})`}
                strokeWidth="2"
              />
              <rect x="82" y="132" width="56" height="62" rx="6" fill="rgba(26,4,10,0.82)" stroke={`url(#gold-${uid})`} strokeWidth="1.5" />
              <text x="110" y="158" textAnchor="middle" fill="#f8e496" fontSize="8.5" fontFamily="Cinzel, serif" fontWeight="700">
                SILK MIST
              </text>
              <text x="110" y="174" textAnchor="middle" fill="#f7f1e5" fontSize="6.5" fontFamily="Cinzel, serif">
                ROSE &amp; MUSK
              </text>
              <rect x="66" y="96" width="88" height="132" rx="22" fill={`url(#shine-${uid})`} />
            </g>
          )}

          {(archetype === 'extrait' || archetype === 'attar') && (
            <g>
              {/* Filigree sphere or crystal stopper */}
              {archetype === 'attar' ? (
                <circle cx="110" cy="54" r="24" fill={`url(#gold-${uid})`} stroke="#fff5c0" strokeWidth="1.5" />
              ) : (
                <polygon points="86,42 134,42 142,58 126,74 94,74 78,58" fill={`url(#pearl-${uid})`} stroke={`url(#gold-${uid})`} strokeWidth="1.5" />
              )}
              <rect x="92" y="76" width="36" height="24" rx="4" fill={`url(#gold-${uid})`} />
              {/* Royal flacon */}
              <polygon
                points="68,104 152,104 162,128 154,228 66,228 58,128"
                fill={`url(#body-${uid})`}
                stroke={`url(#gold-${uid})`}
                strokeWidth="2.2"
              />
              {/* Keyhole emblem */}
              <circle cx="110" cy="156" r="18" fill="rgba(22,3,8,0.85)" stroke={`url(#gold-${uid})`} strokeWidth="1.8" />
              <circle cx="110" cy="151" r="4.5" fill="#f8e496" />
              <polygon points="107,154 113,154 115,166 105,166" fill="#f8e496" />
              <text x="110" y="198" textAnchor="middle" fill="#f8e496" fontSize="7.5" fontFamily="Cinzel, serif" fontWeight="700" letterSpacing="1.5">
                EXTRAIT ROYAL
              </text>
              <polygon points="68,104 152,104 162,128 154,228 66,228 58,128" fill={`url(#shine-${uid})`} />
            </g>
          )}

          {archetype === 'candle' && (
            <g>
              {/* Warm golden candle flame */}
              <path d="M110 38 C118 52, 118 66, 110 72 C102 66, 102 52, 110 38 Z" fill="#fde047" />
              <path d="M110 48 C114 56, 114 64, 110 69 C106 64, 106 56, 110 48 Z" fill="#ffffff" />
              {/* Burgundy vessel */}
              <path
                d="M62 82 L158 82 L150 226 C148 232, 72 232, 70 226 Z"
                fill={`url(#body-${uid})`}
                stroke={`url(#gold-${uid})`}
                strokeWidth="2.4"
              />
              <circle cx="110" cy="152" r="24" fill="rgba(22,3,8,0.78)" stroke={`url(#gold-${uid})`} strokeWidth="1.8" />
              <text x="110" y="156" textAnchor="middle" fill="#f8e496" fontSize="10" fontFamily="Cinzel, serif" fontWeight="700">
                LDM
              </text>
              <path d="M62 82 L158 82 L150 226 C148 232, 72 232, 70 226 Z" fill={`url(#shine-${uid})`} />
            </g>
          )}

          {archetype === 'coffret' && (
            <g>
              {/* Open imperial velvet trunk */}
              <rect x="40" y="42" width="140" height="82" rx="10" fill="#3b0714" stroke={`url(#gold-${uid})`} strokeWidth="2.5" />
              <circle cx="110" cy="83" r="20" fill="none" stroke={`url(#gold-${uid})`} strokeWidth="1.8" />
              <text x="110" y="87" textAnchor="middle" fill="#f8e496" fontSize="9" fontFamily="Cinzel, serif" fontWeight="700">
                1888
              </text>
              <rect x="34" y="128" width="152" height="96" rx="10" fill="#24040c" stroke={`url(#gold-${uid})`} strokeWidth="2.8" />
              <rect x="46" y="140" width="128" height="72" rx="6" fill="rgba(248,228,150,0.14)" stroke={`url(#gold-${uid})`} strokeWidth="1" />
              {/* Mini flacons + lipstick inside trunk */}
              <rect x="58" y="152" width="22" height="44" rx="4" fill={`url(#gold-${uid})`} />
              <rect x="88" y="152" width="22" height="44" rx="4" fill="#be123c" stroke={`url(#gold-${uid})`} />
              <rect x="118" y="152" width="22" height="44" rx="4" fill="#d97706" stroke={`url(#gold-${uid})`} />
              <circle cx="156" cy="174" r="13" fill={`url(#gold-${uid})`} />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
