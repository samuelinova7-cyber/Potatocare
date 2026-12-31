interface GuitarStandProps {
  hasGuitarOnStand: boolean;
  onClick: () => void;
}

export function GuitarStand({ hasGuitarOnStand, onClick }: GuitarStandProps) {
  const stroke = '#522B3E';

  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative inline-flex cursor-pointer flex-col items-center focus:outline-none focus-visible:ring-4 focus-visible:ring-[#F5B324]/60 rounded-2xl transition-transform duration-150 hover:scale-105 active:scale-95"
      aria-label={
        hasGuitarOnStand
          ? 'Pegar o violãozinho do suporte para a Potato tocar'
          : 'Guardar o violãozinho no suporte'
      }
      title={
        hasGuitarOnStand
          ? 'Toque para a Potato pegar o violãozinho!'
          : 'Toque para guardar o violãozinho no suporte'
      }
    >
      <svg
        width="64"
        height="88"
        viewBox="0 0 76 104"
        fill="none"
        className="h-[68px] w-[50px] select-none drop-shadow-[0_6px_10px_rgba(122,60,90,0.2)] sm:h-[88px] sm:w-[64px]"
        aria-hidden="true"
      >
        {/* Floor contact shadow */}
        <ellipse cx="38" cy="96" rx="22" ry="5" fill="#C486A2" opacity="0.24" />

        {/* Back leg of wooden A-frame stand */}
        <line
          x1="38"
          y1="42"
          x2="45"
          y2="92"
          stroke="#7A4B3A"
          strokeWidth="4.2"
          strokeLinecap="round"
        />

        {/* Upright neck support pole (visible mostly when empty) */}
        <line
          x1="38"
          y1="26"
          x2="38"
          y2="86"
          stroke={stroke}
          strokeWidth="5.4"
          strokeLinecap="round"
        />
        <line
          x1="38"
          y1="26"
          x2="38"
          y2="86"
          stroke="#C68B66"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* Neck cradle U-holder */}
        <path
          d="M28 24C28 29 32 31 38 31C44 31 48 29 48 24"
          stroke={stroke}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M28 24C28 29 32 31 38 31C44 31 48 29 48 24"
          stroke="#FF8EB8"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Front A-frame legs */}
        <line
          x1="38"
          y1="42"
          x2="19"
          y2="92"
          stroke={stroke}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <line
          x1="38"
          y1="42"
          x2="19"
          y2="92"
          stroke="#D79E77"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <line
          x1="38"
          y1="42"
          x2="57"
          y2="92"
          stroke={stroke}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <line
          x1="38"
          y1="42"
          x2="57"
          y2="92"
          stroke="#D79E77"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Cute little pink rubber foot caps */}
        <circle cx="19" cy="92" r="3.6" fill="#FF8EB8" stroke={stroke} strokeWidth="2" />
        <circle cx="57" cy="92" r="3.6" fill="#FF8EB8" stroke={stroke} strokeWidth="2" />

        {/* Kawaii Acoustic Guitar resting upright on the stand */}
        {hasGuitarOnStand && (
          <g transform="translate(38, 52) rotate(-5)">
            {/* Neck */}
            <rect
              x="-4.2"
              y="-38"
              width="8.4"
              height="36"
              rx="3"
              fill="#3F2116"
              stroke={stroke}
              strokeWidth="2.2"
            />
            <line x1="-3.2" y1="-28" x2="3.2" y2="-28" stroke="#D9B89C" strokeWidth="1" opacity="0.65" />
            <line x1="-3.2" y1="-19" x2="3.2" y2="-19" stroke="#D9B89C" strokeWidth="1" opacity="0.65" />
            <line x1="-3.2" y1="-10" x2="3.2" y2="-10" stroke="#D9B89C" strokeWidth="1" opacity="0.65" />

            {/* Headstock */}
            <rect
              x="-6.6"
              y="-48"
              width="13.2"
              height="12"
              rx="3.6"
              fill="#2E160E"
              stroke={stroke}
              strokeWidth="2.1"
            />
            <circle cx="-7.8" cy="-45" r="2" fill="#FFD15C" stroke={stroke} strokeWidth="1.2" />
            <circle cx="-7.8" cy="-39.5" r="2" fill="#FFD15C" stroke={stroke} strokeWidth="1.2" />
            <circle cx="7.8" cy="-45" r="2" fill="#FFD15C" stroke={stroke} strokeWidth="1.2" />
            <circle cx="7.8" cy="-39.5" r="2" fill="#FFD15C" stroke={stroke} strokeWidth="1.2" />

            {/* Upper & lower body (dark brown walnut/mahogany wood) */}
            <ellipse
              cx="0"
              cy="4"
              rx="13.5"
              ry="12"
              fill="#7A442C"
              stroke={stroke}
              strokeWidth="2.5"
            />
            <ellipse
              cx="0"
              cy="22"
              rx="17.5"
              ry="16.5"
              fill="#5B311E"
              stroke={stroke}
              strokeWidth="2.5"
            />
            <path d="M-9 10C-10 18 -9 26 -10 34" stroke="#3E1F12" strokeWidth="1" strokeLinecap="round" opacity="0.45" />
            <path d="M9 10C10 18 9 26 10 34" stroke="#3E1F12" strokeWidth="1" strokeLinecap="round" opacity="0.45" />
            <ellipse cx="-6.5" cy="18" rx="4" ry="8.5" fill="#A66B4E" opacity="0.48" />

            {/* Soundhole with tiny pink heart */}
            <circle cx="0" cy="10" r="6.4" fill="#2A140E" stroke="#E8B97A" strokeWidth="1.7" />
            <path
              d="M0 12.2C0 12.2 -2.6 10.4 -2.6 8.6C-2.6 7.5 -1.8 6.8 -0.9 6.8C-0.3 6.8 0 7.2 0 7.6C0.2 7.2 0.6 6.8 1.2 6.8C2.1 6.8 2.9 7.5 2.9 8.6C2.9 10.4 0 12.2 0 12.2Z"
              fill="#FF8AB5"
              opacity="0.92"
            />

            {/* Bridge */}
            <rect x="-6.5" y="25" width="13" height="4.2" rx="2" fill="#2E160E" stroke={stroke} strokeWidth="1.5" />

            {/* Delicate strings */}
            <line x1="-2.6" y1="25" x2="-2.6" y2="-39" stroke="#FFF4E0" strokeWidth="0.9" opacity="0.88" />
            <line x1="0" y1="25" x2="0" y2="-39" stroke="#FFF4E0" strokeWidth="0.9" opacity="0.88" />
            <line x1="2.6" y1="25" x2="2.6" y2="-39" stroke="#FFF4E0" strokeWidth="0.9" opacity="0.88" />
          </g>
        )}

        {/* Bottom cradle arms holding guitar safely */}
        <path
          d="M21 82C21 88 26 89 30 89"
          stroke={stroke}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M21 82C21 88 26 89 30 89"
          stroke="#FF8EB8"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M55 82C55 88 50 89 46 89"
          stroke={stroke}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M55 82C55 88 50 89 46 89"
          stroke="#FF8EB8"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Little gold heart badge at stand center when empty */}
        {!hasGuitarOnStand && (
          <path
            d="M38 50C38 50 33.8 47.2 33.8 44.6C33.8 43 35 42 36.3 42C37 42 37.6 42.5 38 43C38.4 42.5 39 42 39.7 42C41 42 42.2 43 42.2 44.6C42.2 47.2 38 50 38 50Z"
            fill="#FFD15C"
            stroke={stroke}
            strokeWidth="1.6"
          />
        )}
      </svg>
    </button>
  );
}
