export type KittenVariant = 'shepard' | 'naely' | 'naya';

interface KittenCharacterProps {
  variant: KittenVariant;
  name: string;
  sleeping: boolean;
  hopping: boolean;
  loving?: boolean;
  onClick: () => void;
  size?: number;
}

export function KittenCharacter({
  variant,
  name,
  sleeping,
  hopping,
  loving = false,
  onClick,
  size = 86,
}: KittenCharacterProps) {
  const stroke = variant === 'shepard' ? '#17111C' : '#522B3E';

  const animClass = hopping
    ? 'anim-kitten-hop'
    : sleeping
      ? 'anim-kitten-sleep'
      : 'anim-potato-breathe';

  const palette =
    variant === 'shepard'
      ? {
          fur: '#2E2536',
          furHighlight: '#463952',
          earInner: '#8F5B78',
          collar: '#312E59',
          belly: '#3D3247',
          labelBg: 'rgba(46, 37, 54, 0.86)',
          labelText: '#FFF4FA',
        }
      : variant === 'naely'
        ? {
            fur: '#FFC285',
            furHighlight: '#FFDDB8',
            earInner: '#FFA4B6',
            collar: '#FF6FA3',
            belly: '#FFF6EB',
            labelBg: 'rgba(255, 250, 244, 0.9)',
            labelText: '#6A3B22',
          }
        : {
            fur: '#C6AEFA',
            furHighlight: '#E3D5FF',
            earInner: '#F6B8D6',
            collar: '#5E60A8',
            belly: '#F6F1FF',
            labelBg: 'rgba(250, 247, 255, 0.9)',
            labelText: '#493275',
          };

  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative inline-flex cursor-pointer flex-col items-center rounded-full p-1 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FF85B1]/60"
      aria-label={`Fazer carinho em ${name}`}
      title={`Toque para fazer carinho em ${name}!`}
    >
      {/* Cute floating Zzz when sleeping */}
      {sleeping && !hopping && !loving && (
        <div className="pointer-events-none absolute -top-2 right-1 select-none font-display text-xs font-bold text-[#9C6BE3]">
          <span className="anim-zzz-1 inline-block">z</span>
          <span className="anim-zzz-2 inline-block text-[10px]">z</span>
        </div>
      )}

      {/* Tiny heart floating over Shepard when loving */}
      {variant === 'shepard' && loving && (
        <div className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 anim-bubble-bob">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#FF5C96">
            <path
              d="M12 21s-7.5-4.7-9.6-9.1C.8 8.4 3 4.8 6.8 4.8c2.1 0 3.7 1.1 5.2 2.9 1.5-1.8 3.1-2.9 5.2-2.9 3.8 0 6 3.6 4.4 7.1C19.5 16.3 12 21 12 21z"
              stroke="#FFFFFF"
              strokeWidth="1.6"
            />
          </svg>
        </div>
      )}

      <svg
        width={size}
        height={size}
        viewBox="0 0 116 116"
        fill="none"
        className={`${animClass} select-none drop-shadow-[0_6px_10px_rgba(74,37,56,0.22)] transition-transform duration-150 group-hover:scale-105`}
      >
        {/* Contact shadow */}
        <ellipse cx="58" cy="100" rx="34" ry="7" fill="#A66D8A" opacity="0.24" />

        {/* Tail */}
        <path
          d={
            hopping || loving
              ? 'M86 80C102 72 104 48 91 44'
              : 'M85 88C99 90 102 76 92 72'
          }
          stroke={stroke}
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d={
            hopping || loving
              ? 'M86 80C102 72 104 48 91 44'
              : 'M85 88C99 90 102 76 92 72'
          }
          stroke={variant === 'naely' ? '#EE9548' : palette.fur}
          strokeWidth="6.5"
          strokeLinecap="round"
        />

        {/* Ears */}
        <path
          d="M28 45L25 20L47 33Z"
          fill={palette.fur}
          stroke={stroke}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path d="M31 39L30 27L42 34Z" fill={palette.earInner} />

        <path
          d="M88 45L91 20L69 33Z"
          fill={palette.fur}
          stroke={stroke}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path d="M85 39L86 27L74 34Z" fill={palette.earInner} />

        {/* Tiny gothic silver ear piercing ring for Shepard */}
        {variant === 'shepard' && (
          <circle cx="88.5" cy="30" r="3" fill="none" stroke="#F8D86A" strokeWidth="1.8" />
        )}

        {/* Body (chubby plush kitty loaf) */}
        <path
          d="M58 30C83 30 96 51 96 74C96 91 81 98 58 98C35 98 20 91 20 74C20 51 33 30 58 30Z"
          fill={palette.fur}
          stroke={stroke}
          strokeWidth="3.5"
        />

        {/* Soft forehead highlight */}
        <ellipse
          cx="43"
          cy="44"
          rx="10"
          ry="4.5"
          transform="rotate(-24 43 44)"
          fill={palette.furHighlight}
          opacity="0.65"
        />

        {/* Naely: cute warm orange tabby stripes */}
        {variant === 'naely' && (
          <g stroke="#E28238" strokeWidth="3.2" strokeLinecap="round" opacity="0.82">
            <path d="M58 33V41" />
            <path d="M49 35L51 42" />
            <path d="M67 35L65 42" />
            <path d="M24 68H32" />
            <path d="M92 68H84" />
          </g>
        )}

        {/* Nayan: balanced dual-tone soft violet/periwinkle forehead crescent */}
        {variant === 'naya' && (
          <g opacity="0.9">
            <path
              d="M25 56C29 41 43 32 58 32C51 42 41 53 25 56Z"
              fill="#97C1F5"
              opacity="0.52"
            />
            <path
              d="M91 56C87 41 73 32 58 32C65 42 75 53 91 56Z"
              fill="#F8B4D4"
              opacity="0.55"
            />
            {/* Small golden neutral star mark on forehead */}
            <path
              d="M58 36L59.4 39.6L63 41L59.4 42.4L58 46L56.6 42.4L53 41L56.6 39.6L58 36Z"
              fill="#FFE066"
              stroke={stroke}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* Shepard: iconic stylish blonde hair tuft on gothic black kitty */}
        {variant === 'shepard' && (
          <g>
            <path
              d="M36 42C34 30 47 21 63 23C74 24 81 30 82 39C74 35 66 36 60 44C56 37 49 36 44 45C41 40 39 40 36 42Z"
              fill="#FCE181"
              stroke={stroke}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M46 28C54 25 65 25 72 30"
              stroke="#FFF4BF"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.85"
            />
          </g>
        )}

        {/* Belly patch */}
        <ellipse cx="58" cy="84" rx="19" ry="11" fill={palette.belly} opacity="0.88" />

        {/* Collar & Charm */}
        {variant === 'shepard' && (
          <g>
            <path d="M33 72C47 78 69 78 83 72" stroke="#252B52" strokeWidth="6" strokeLinecap="round" />
            <path d="M33 72C47 78 69 78 83 72" stroke="#D9A83B" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="3 5" />
            {/* Gold heart charm pointing toward Potato */}
            <path
              d="M58 84C58 84 52.5 80.5 52.5 77.2C52.5 75.5 53.8 74.3 55.4 74.3C56.5 74.3 57.4 74.9 58 75.8C58.6 74.9 59.5 74.3 60.6 74.3C62.2 74.3 63.5 75.5 63.5 77.2C63.5 80.5 58 84 58 84Z"
              fill="#F5B82E"
              stroke={stroke}
              strokeWidth="1.9"
            />
          </g>
        )}

        {variant === 'naely' && (
          <g>
            <path d="M33 72C47 78 69 78 83 72" stroke="#FF70A6" strokeWidth="5.2" strokeLinecap="round" />
            {/* Sweet cream-pink little bow */}
            <path d="M57 77C51 71 45 73 46 78C47 82 53 80 57 78Z" fill="#FFF1F6" stroke={stroke} strokeWidth="2" />
            <path d="M59 77C65 71 71 73 70 78C69 82 63 80 59 78Z" fill="#FFF1F6" stroke={stroke} strokeWidth="2" />
            <circle cx="58" cy="77.5" r="3" fill="#FFD15C" stroke={stroke} strokeWidth="1.8" />
          </g>
        )}

        {variant === 'naya' && (
          <g>
            {/* Bicolor balanced collar: cool indigo left + warm peach right */}
            <path d="M33 72C42 76 50 77 58 77" stroke="#6E78C9" strokeWidth="5.2" strokeLinecap="round" />
            <path d="M58 77C66 77 74 76 83 72" stroke="#F7A08E" strokeWidth="5.2" strokeLinecap="round" />
            <circle cx="58" cy="78" r="4.6" fill="#FFE066" stroke={stroke} strokeWidth="2" />
          </g>
        )}

        {/* Cute front paws */}
        <ellipse cx="42" cy="95" rx="8.5" ry="5.5" fill={palette.fur} stroke={stroke} strokeWidth="2.8" />
        <ellipse cx="74" cy="95" rx="8.5" ry="5.5" fill={palette.fur} stroke={stroke} strokeWidth="2.8" />

        {/* Rosy cheeks (Shepard's glow brighter when loving!) */}
        <ellipse
          cx="38"
          cy="63"
          rx={variant === 'shepard' && loving ? 8 : 6.2}
          ry={variant === 'shepard' && loving ? 4.8 : 3.8}
          fill={variant === 'shepard' ? '#FF6B9E' : '#FF92B4'}
          opacity={variant === 'shepard' && loving ? 0.92 : variant === 'shepard' ? 0.6 : 0.65}
        />
        <ellipse
          cx="78"
          cy="63"
          rx={variant === 'shepard' && loving ? 8 : 6.2}
          ry={variant === 'shepard' && loving ? 4.8 : 3.8}
          fill={variant === 'shepard' ? '#FF6B9E' : '#FF92B4'}
          opacity={variant === 'shepard' && loving ? 0.92 : variant === 'shepard' ? 0.6 : 0.65}
        />

        {/* Eyes */}
        {sleeping && !hopping && !loving ? (
          <>
            <path
              d="M40 55C43 59 48 59 51 55"
              stroke={variant === 'shepard' ? '#FFF0F6' : stroke}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M65 55C68 59 73 59 76 55"
              stroke={variant === 'shepard' ? '#FFF0F6' : stroke}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </>
        ) : loving && variant === 'shepard' ? (
          /* Adorable pink heart eyes when Shepard celebrates Potato! */
          <>
            <path
              d="M45.5 59.5C45.5 59.5 40 56 40 52.8C40 51.1 41.4 49.8 43 49.8C44 49.8 45 50.4 45.5 51.2C46 50.4 47 49.8 48 49.8C49.6 49.8 51 51.1 51 52.8C51 56 45.5 59.5 45.5 59.5Z"
              fill="#FF699D"
            />
            <path
              d="M70.5 59.5C70.5 59.5 65 56 65 52.8C65 51.1 66.4 49.8 68 49.8C69 49.8 70 50.4 70.5 51.2C71 50.4 72 49.8 73 49.8C74.6 49.8 76 51.1 76 52.8C76 56 70.5 59.5 70.5 59.5Z"
              fill="#FF699D"
            />
          </>
        ) : hopping ? (
          <>
            <path
              d="M40 56C43 50 48 50 51 56"
              stroke={variant === 'shepard' ? '#FFF0F6' : stroke}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M65 56C68 50 73 50 76 56"
              stroke={variant === 'shepard' ? '#FFF0F6' : stroke}
              strokeWidth="3"
              strokeLinecap="round"
            />
          </>
        ) : variant === 'shepard' ? (
          /* Confident gleaming amber-gold gothic cat eyes */
          <>
            <circle cx="45.5" cy="54.5" r="4.8" fill="#FFD966" />
            <ellipse cx="46" cy="54.5" rx="2.2" ry="3.6" fill="#231929" />
            <circle cx="44" cy="52.6" r="1.4" fill="#FFFFFF" />

            <circle cx="70.5" cy="54.5" r="4.8" fill="#FFD966" />
            <ellipse cx="71" cy="54.5" rx="2.2" ry="3.6" fill="#231929" />
            <circle cx="69" cy="52.6" r="1.4" fill="#FFFFFF" />
          </>
        ) : (
          <>
            <circle cx="45.5" cy="54.5" r="4.4" fill={stroke} />
            <circle cx="44.1" cy="52.9" r="1.6" fill="#FFFFFF" />
            <circle cx="70.5" cy="54.5" r="4.4" fill={stroke} />
            <circle cx="69.1" cy="52.9" r="1.6" fill="#FFFFFF" />
          </>
        )}

        {/* Nose & mouth */}
        <ellipse
          cx="58"
          cy="60"
          rx="2.6"
          ry="1.8"
          fill={variant === 'shepard' ? '#FF87B2' : '#FF75A0'}
        />
        <path
          d="M53 63.5C54.8 66 56.8 65.5 58 63.5C59.2 65.5 61.2 66 63 63.5"
          stroke={variant === 'shepard' ? '#FFF0F6' : stroke}
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Whiskers */}
        <path
          d="M24 59L33 60.5M24 64L33 63.5"
          stroke={variant === 'shepard' ? '#D6C8E0' : stroke}
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.65"
        />
        <path
          d="M92 59L83 60.5M92 64L83 63.5"
          stroke={variant === 'shepard' ? '#D6C8E0' : stroke}
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.65"
        />
      </svg>

      {/* Crisp readable name tag underneath */}
      <span
        className="mt-0.5 rounded-full px-2 py-0.5 font-display text-[11px] font-bold tracking-tight shadow-sm whitespace-nowrap"
        style={{ backgroundColor: palette.labelBg, color: palette.labelText }}
      >
        {name}
      </span>
    </button>
  );
}
