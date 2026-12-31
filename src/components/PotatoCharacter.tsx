import type { AccessoryId, HydrationStage } from '../types';

export type PotatoMood = 'sleepy' | 'happy' | 'radiant' | 'petted' | 'celebrate';

interface PotatoCharacterProps {
  mood: PotatoMood;
  accessories: AccessoryId[];
  hydrationStage?: HydrationStage;
  guitarStrumming?: boolean;
  onStrumGuitar?: () => void;
  onClick?: () => void;
  size?: number;
  interactive?: boolean;
  className?: string;
}

export function PotatoCharacter({
  mood,
  accessories,
  hydrationStage,
  guitarStrumming = false,
  onStrumGuitar,
  onClick,
  size = 190,
  interactive = true,
  className = '',
}: PotatoCharacterProps) {
  const stroke = '#522B3E';
  const has = (id: AccessoryId) => accessories.includes(id);

  const animClass =
    mood === 'celebrate'
      ? 'anim-potato-jump'
      : mood === 'petted'
        ? 'anim-potato-pet'
        : mood === 'sleepy'
          ? 'anim-potato-sleepy'
          : 'anim-potato-breathe';

  const isJoyful = mood === 'celebrate' || mood === 'radiant' || mood === 'happy';

  const svg = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 220 220"
      fill="none"
      className={`${animClass} select-none drop-shadow-[0_12px_18px_rgba(122,60,90,0.22)] ${className}`}
      role={interactive ? undefined : 'img'}
      aria-label="Batatinha kawaii"
    >
      <defs>
        <radialGradient id="potatoBodyGrad" cx="40%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FBE3BE" />
          <stop offset="58%" stopColor="#F2CA95" />
          <stop offset="100%" stopColor="#E1AB71" />
        </radialGradient>
        <linearGradient id="wingGradL" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FFDFF0" />
        </linearGradient>
        <linearGradient id="crownGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFE675" />
          <stop offset="100%" stopColor="#F5A623" />
        </linearGradient>
        <linearGradient id="bowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF9EC2" />
          <stop offset="100%" stopColor="#FF5A97" />
        </linearGradient>
        <linearGradient id="scarfGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#CBB0FA" />
          <stop offset="50%" stopColor="#E4D4FF" />
          <stop offset="100%" stopColor="#B490F0" />
        </linearGradient>
        <radialGradient id="hydrationAuraGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.58" />
          <stop offset="58%" stopColor="#2DD4BF" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="waterDropGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="50%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0EA5E9" />
        </linearGradient>
      </defs>

      {/* Hydration sky-blue / turquoise aura behind Potato */}
      {(hydrationStage === 'glowing' || hydrationStage === 'radiant') && (
        <g className="anim-twinkle">
          <circle
            cx="110"
            cy="122"
            r={hydrationStage === 'radiant' ? 96 : 86}
            fill="url(#hydrationAuraGrad)"
          />
          {hydrationStage === 'radiant' && (
            <circle
              cx="110"
              cy="122"
              r="84"
              fill="none"
              stroke="#5EEAD4"
              strokeWidth="2.4"
              strokeDasharray="6 8"
              opacity="0.72"
            />
          )}
        </g>
      )}

      {/* Soft rug contact shadow */}
      <ellipse cx="110" cy="196" rx="58" ry="11" fill="#C486A2" opacity="0.24" />

      {/* Level 6: Halo glow */}
      {has('halo') && (
        <g className="anim-bubble-bob">
          <ellipse
            cx="110"
            cy="26"
            rx="34"
            ry="9"
            fill="none"
            stroke="#FFD84D"
            strokeWidth="5.5"
            opacity="0.95"
          />
          <ellipse
            cx="110"
            cy="26"
            rx="34"
            ry="9"
            fill="none"
            stroke="#FFF9D6"
            strokeWidth="2"
          />
          <path
            d="M150 20L151.6 24.4L156 26L151.6 27.6L150 32L148.4 27.6L144 26L148.4 24.4L150 20Z"
            fill="#FFD43B"
          />
          <path
            d="M70 28L71.2 31.2L74.4 32.4L71.2 33.6L70 36.8L68.8 33.6L65.6 32.4L68.8 31.2L70 28Z"
            fill="#FFD43B"
          />
        </g>
      )}

      {/* Level 5: Fairy Angel Wings (behind body) */}
      {has('wings') && (
        <g>
          {/* Left wing */}
          <g className="anim-wing-left">
            <path
              d="M66 122C42 98 16 102 22 126C26 141 44 143 58 140C40 146 34 158 46 164C58 170 72 156 76 142"
              fill="url(#wingGradL)"
              stroke={stroke}
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M54 126C42 118 33 119 32 126" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
          </g>
          {/* Right wing */}
          <g className="anim-wing-right">
            <path
              d="M154 122C178 98 204 102 198 126C194 141 176 143 162 140C180 146 186 158 174 164C162 170 148 156 144 142"
              fill="url(#wingGradL)"
              stroke={stroke}
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M166 126C178 118 187 119 188 126" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
          </g>
        </g>
      )}

      {/* Cute little stubby feet */}
      <ellipse cx="88" cy="186" rx="14" ry="10" fill="#E3AE74" stroke={stroke} strokeWidth="3.8" />
      <ellipse cx="132" cy="186" rx="14" ry="10" fill="#E3AE74" stroke={stroke} strokeWidth="3.8" />

      {/* Main squishy potato body */}
      <path
        d="M110 56C148 56 174 86 174 129C174 168 148 190 110 190C72 190 46 168 46 129C46 86 72 56 110 56Z"
        fill="url(#potatoBodyGrad)"
        stroke={stroke}
        strokeWidth="4.2"
      />

      {/* Soft plush forehead shine */}
      <ellipse cx="88" cy="83" rx="14" ry="7" transform="rotate(-24 88 83)" fill="#FFF4DF" opacity="0.68" />
      <circle cx="106" cy="74" r="3.5" fill="#FFF4DF" opacity="0.65" />

      {/* Natural cute potato dimples (subtle, plush!) */}
      <circle cx="67" cy="154" r="3.2" fill="#D59A62" opacity="0.45" />
      <circle cx="151" cy="148" r="2.8" fill="#D59A62" opacity="0.45" />
      <circle cx="144" cy="96" r="2.5" fill="#D59A62" opacity="0.38" />

      {/* Stubby arms / paws */}
      {isJoyful ? (
        <>
          <path
            d="M52 126C38 112 40 98 52 104C58 107 60 116 61 124"
            fill="#F2CA95"
            stroke={stroke}
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M168 126C182 112 180 98 168 104C162 107 160 116 159 124"
            fill="#F2CA95"
            stroke={stroke}
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <>
          <path
            d="M52 132C40 138 42 152 54 149"
            fill="#F2CA95"
            stroke={stroke}
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M168 132C180 138 178 152 166 149"
            fill="#F2CA95"
            stroke={stroke}
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}

      {/* Level 4: Cozy Lilac Star Scarf */}
      {has('scarf') && (
        <g>
          <path
            d="M56 154C82 169 138 169 164 154C164 163 158 170 152 172C128 181 92 181 68 172C62 170 56 163 56 154Z"
            fill="url(#scarfGrad)"
            stroke={stroke}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Trailing scarf tail */}
          <path
            d="M128 168L142 186L127 190L117 171Z"
            fill="#B490F0"
            stroke={stroke}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Gold star charm */}
          <path
            d="M110 165L112.4 170.2L118 170.8L113.8 174.6L115 180.2L110 177.2L105 180.2L106.2 174.6L102 170.8L107.6 170.2L110 165Z"
            fill="#FFD43B"
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* Rosy Blush Cheeks */}
      <ellipse cx="76" cy="136" rx="12" ry="7.5" fill="#FF92B4" opacity={mood === 'petted' || mood === 'celebrate' ? 0.85 : 0.62} />
      <ellipse cx="144" cy="136" rx="12" ry="7.5" fill="#FF92B4" opacity={mood === 'petted' || mood === 'celebrate' ? 0.85 : 0.62} />
      <path d="M72 136L74 134M77 136L79 134" stroke="#FF5C94" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
      <path d="M141 136L143 134M146 136L148 134" stroke="#FF5C94" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />

      {/* Eyes & Mouth by mood */}
      {mood === 'sleepy' && (
        <g>
          {/* Droopy cozy sleepy eyes */}
          <path d="M78 122C82 127 90 127 94 122" stroke={stroke} strokeWidth="3.8" strokeLinecap="round" />
          <path d="M126 122C130 127 138 127 142 122" stroke={stroke} strokeWidth="3.8" strokeLinecap="round" />
          {/* Little sleepy wavy mouth */}
          <path d="M104 139C106 142 114 142 116 139" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {(mood === 'celebrate' || mood === 'petted') && (
        <g>
          {/* Super joyful curved ^ ^ eyes */}
          <path d="M78 123C82 114 90 114 94 123" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
          <path d="M126 123C130 114 138 114 142 123" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
          {/* Big happy open smile */}
          <path
            d="M98 134C98 148 122 148 122 134Z"
            fill="#FF7B9C"
            stroke={stroke}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <ellipse cx="110" cy="142" rx="6" ry="3.2" fill="#FFB3C6" />
        </g>
      )}

      {(mood === 'happy' || mood === 'radiant') && (
        <g>
          {/* Big sparkling round eyes */}
          <circle cx="86" cy="120" r="8.2" fill={stroke} />
          <circle cx="83.4" cy="117" r="3" fill="#FFFFFF" />
          <circle cx="88.5" cy="122.5" r="1.4" fill="#FFFFFF" />

          <circle cx="134" cy="120" r="8.2" fill={stroke} />
          <circle cx="131.4" cy="117" r="3" fill="#FFFFFF" />
          <circle cx="136.5" cy="122.5" r="1.4" fill="#FFFFFF" />

          {/* Sweet smiling cat-mouth / happy grin */}
          <path
            d="M101 135C103.5 140 107.5 140 110 135C112.5 140 116.5 140 119 135"
            stroke={stroke}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* Radiant sparkles around face */}
      {(mood === 'radiant' || mood === 'celebrate') && (
        <g className="anim-twinkle">
          <path d="M40 78L42.5 85L49.5 87.5L42.5 90L40 97L37.5 90L30.5 87.5L37.5 85L40 78Z" fill="#FFD15C" />
          <path d="M180 74L182 79.5L187.5 81.5L182 83.5L180 89L178 83.5L172.5 81.5L178 79.5L180 74Z" fill="#FF84B7" />
        </g>
      )}

      {/* Hydrated sparkling water droplets floating near Potato */}
      {(hydrationStage === 'fresh' ||
        hydrationStage === 'glowing' ||
        hydrationStage === 'radiant') && (
        <g className="anim-bubble-bob">
          <path
            d="M36 108C36 108 28 119 28 124.5C28 129 31.6 132.5 36 132.5C40.4 132.5 44 129 44 124.5C44 119 36 108 36 108Z"
            fill="url(#waterDropGrad)"
            stroke="#0284C7"
            strokeWidth="2.2"
          />
          <circle cx="33.5" cy="123" r="2" fill="#FFFFFF" opacity="0.85" />
          {(hydrationStage === 'glowing' || hydrationStage === 'radiant') && (
            <>
              <path
                d="M184 102C184 102 177 111.5 177 116.5C177 120.4 180.1 123.5 184 123.5C187.9 123.5 191 120.4 191 116.5C191 111.5 184 102 184 102Z"
                fill="url(#waterDropGrad)"
                stroke="#0284C7"
                strokeWidth="2"
              />
              <circle cx="182" cy="115" r="1.7" fill="#FFFFFF" opacity="0.85" />
            </>
          )}
          {hydrationStage === 'radiant' && (
            <>
              <path
                d="M52 62L54 67.5L59.5 69.5L54 71.5L52 77L50 71.5L44.5 69.5L50 67.5L52 62Z"
                fill="#38BDF8"
              />
              <path
                d="M168 60L169.8 64.8L174.5 66.5L169.8 68.2L168 73L166.2 68.2L161.5 66.5L166.2 64.8L168 60Z"
                fill="#2DD4BF"
              />
            </>
          )}
        </g>
      )}

      {/* Level 1: Cute Sprout (grows lusher as Potato hydrates) */}
      {has('sprout') && !has('crown') && (
        <g transform={has('bow') ? 'translate(-22, -4) rotate(-14 110 58)' : ''}>
          <path
            d="M110 58C110 47 110 41 112 36"
            stroke={
              hydrationStage === 'radiant' || hydrationStage === 'glowing'
                ? '#15803D'
                : '#4D8B4E'
            }
            strokeWidth={hydrationStage === 'radiant' ? '4.2' : '3.6'}
            strokeLinecap="round"
          />
          <path
            d="M111 42C99 39 94 28 104 25C112 22 114 34 111 42Z"
            fill={
              hydrationStage === 'radiant'
                ? '#4ADE80'
                : hydrationStage === 'glowing'
                  ? '#5EE88F'
                  : hydrationStage === 'fresh'
                    ? '#6CE581'
                    : '#7AE582'
            }
            stroke={stroke}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M112 40C121 31 132 33 128 42C125 49 116 45 112 40Z"
            fill={
              hydrationStage === 'radiant'
                ? '#22C55E'
                : hydrationStage === 'glowing'
                  ? '#34D399'
                  : '#57CC70'
            }
            stroke={stroke}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {(hydrationStage === 'fresh' ||
            hydrationStage === 'glowing' ||
            hydrationStage === 'radiant') && (
            <circle cx="104" cy="30" r="2.2" fill="#E0F2FE" opacity="0.92" />
          )}
        </g>
      )}

      {/* Level 2: Glossy Pink Bow */}
      {has('bow') && (
        <g transform={has('crown') ? 'translate(-32, 8) rotate(-22 110 62)' : 'translate(0, 0)'}>
          <path
            d="M108 58C96 42 75 44 76 59C77 73 97 68 108 61Z"
            fill="url(#bowGrad)"
            stroke={stroke}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            d="M112 58C124 42 145 44 144 59C143 73 123 68 112 61Z"
            fill="url(#bowGrad)"
            stroke={stroke}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <circle cx="110" cy="59.5" r="7.5" fill="#FFD15C" stroke={stroke} strokeWidth="3" />
          <circle cx="107.8" cy="57.4" r="2.2" fill="#FFFFFF" opacity="0.8" />
        </g>
      )}

      {/* Level 3: Golden Crown */}
      {has('crown') && (
        <g>
          <path
            d="M84 62L80 35L98 48L110 29L122 48L140 35L136 62Z"
            fill="url(#crownGrad)"
            stroke={stroke}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Tiny heart gem on crown */}
          <path
            d="M110 56C110 56 105.5 52.8 105.5 49.8C105.5 48.2 106.7 47 108.1 47C109 47 109.7 47.6 110 48.3C110.3 47.6 111 47 111.9 47C113.3 47 114.5 48.2 114.5 49.8C114.5 52.8 110 56 110 56Z"
            fill="#FF5C96"
            stroke={stroke}
            strokeWidth="1.6"
          />
          {/* Little round pearl tips */}
          <circle cx="80" cy="34" r="4" fill="#FFF3BF" stroke={stroke} strokeWidth="2.2" />
          <circle cx="110" cy="28" r="4.8" fill="#FFF3BF" stroke={stroke} strokeWidth="2.2" />
          <circle cx="140" cy="34" r="4" fill="#FFF3BF" stroke={stroke} strokeWidth="2.2" />
        </g>
      )}
      {/* Special Gift: Kawaii Acoustic Guitar held lovingly by Potato */}
      {has('guitar') && (
        <g
          className={guitarStrumming ? 'anim-guitar-strum' : ''}
          style={onStrumGuitar ? { cursor: 'pointer' } : undefined}
          onClick={
            onStrumGuitar
              ? (e) => {
                  e.stopPropagation();
                  onStrumGuitar();
                }
              : undefined
          }
        >
          <g transform="translate(116, 158) rotate(-26)">
            {/* Guitar neck */}
            <rect
              x="20"
              y="-6"
              width="52"
              height="12"
              rx="4"
              fill="#3F2116"
              stroke={stroke}
              strokeWidth="2.8"
            />
            {/* Fret lines */}
            <line x1="34" y1="-5" x2="34" y2="5" stroke="#D9B89C" strokeWidth="1.2" opacity="0.65" />
            <line x1="46" y1="-5" x2="46" y2="5" stroke="#D9B89C" strokeWidth="1.2" opacity="0.65" />
            <line x1="58" y1="-5" x2="58" y2="5" stroke="#D9B89C" strokeWidth="1.2" opacity="0.65" />
            {/* Cute headstock */}
            <rect
              x="68"
              y="-9.5"
              width="16"
              height="19"
              rx="5"
              fill="#2E160E"
              stroke={stroke}
              strokeWidth="2.6"
            />
            <circle cx="72" cy="-11" r="2.6" fill="#FFD15C" stroke={stroke} strokeWidth="1.6" />
            <circle cx="80" cy="-11" r="2.6" fill="#FFD15C" stroke={stroke} strokeWidth="1.6" />
            <circle cx="72" cy="11" r="2.6" fill="#FFD15C" stroke={stroke} strokeWidth="1.6" />
            <circle cx="80" cy="11" r="2.6" fill="#FFD15C" stroke={stroke} strokeWidth="1.6" />

            {/* Guitar body (upper & lower bout — rich dark walnut/mahogany wood) */}
            <ellipse
              cx="14"
              cy="0"
              rx="18"
              ry="16.5"
              fill="#7A442C"
              stroke={stroke}
              strokeWidth="3"
            />
            <ellipse
              cx="-10"
              cy="0"
              rx="23"
              ry="21.5"
              fill="#5B311E"
              stroke={stroke}
              strokeWidth="3"
            />
            {/* Subtle wood grain lines */}
            <path d="M-26 -8C-14 -11 -2 -9 10 -11" stroke="#3E1F12" strokeWidth="1.2" strokeLinecap="round" opacity="0.48" />
            <path d="M-28 9C-14 12 0 10 14 12" stroke="#3E1F12" strokeWidth="1.2" strokeLinecap="round" opacity="0.48" />
            {/* Soft warm varnish highlight */}
            <ellipse cx="-14" cy="-9" rx="9" ry="4.5" fill="#A66B4E" opacity="0.52" />

            {/* Rosette & tiny pink heart soundhole */}
            <circle cx="4" cy="0" r="8.8" fill="#2A140E" stroke="#E8B97A" strokeWidth="2.2" />
            <path
              d="M4 3.4C4 3.4 0.5 1 0.5 -1.4C0.5 -2.8 1.6 -3.8 2.8 -3.8C3.5 -3.8 4 -3.2 4 -2.6C4.2 -3.2 4.7 -3.8 5.4 -3.8C6.6 -3.8 7.6 -2.8 7.6 -1.4C7.6 1 4 3.4 4 3.4Z"
              fill="#FF8AB5"
              opacity="0.9"
            />

            {/* Bridge */}
            <rect x="-24" y="-8.5" width="5.5" height="17" rx="2.5" fill="#2E160E" stroke={stroke} strokeWidth="1.8" />

            {/* Delicate strings */}
            <line x1="-21" y1="-4.5" x2="71" y2="-4.5" stroke="#FFF4E0" strokeWidth="1" opacity="0.88" />
            <line x1="-21" y1="-1.5" x2="71" y2="-1.5" stroke="#FFF4E0" strokeWidth="1" opacity="0.88" />
            <line x1="-21" y1="1.5" x2="71" y2="1.5" stroke="#FFF4E0" strokeWidth="1" opacity="0.88" />
            <line x1="-21" y1="4.5" x2="71" y2="4.5" stroke="#FFF4E0" strokeWidth="1" opacity="0.88" />

            {/* Cute little pastel guitar strap edge */}
            <path d="M-24 -16L-32 -23" stroke="#FF85B1" strokeWidth="4.2" strokeLinecap="round" />
            {/* Tiny paw resting lightly over the guitar */}
            <ellipse cx="-6" cy="18" rx="9" ry="7.2" fill="#F2CA95" stroke={stroke} strokeWidth="2.8" />
          </g>
        </g>
      )}
    </svg>
  );

  if (!interactive) {
    return svg;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative inline-flex cursor-pointer items-center justify-center rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-[#A77BE8]/60"
      aria-label={
        has('guitar')
          ? 'Fazer carinho na Potato ou tocar o violãozinho dela'
          : 'Fazer carinho na Potato'
      }
      title={
        has('guitar')
          ? 'Toque no violãozinho para solar notinhas, ou na Potato para fazer carinho!'
          : 'Toque para fazer carinho na Potato!'
      }
    >
      {svg}
    </button>
  );
}
