interface GuitarButtonProps {
  active: boolean;
  playing: boolean;
  onClick: () => void;
}

const GUITAR_PARTICLES = [
  { id: 'gp1', glyph: '♪', color: '#FF5C96', left: '16%', px: '-12px', py: '-30px', durPlay: '1.8s', durPause: '3.6s', delay: '0s' },
  { id: 'gp2', glyph: '✦', color: '#F5B324', left: '50%', px: '5px', py: '-34px', durPlay: '2.0s', durPause: '4.0s', delay: '-0.6s' },
  { id: 'gp3', glyph: '♫', color: '#B185F0', left: '82%', px: '13px', py: '-28px', durPlay: '1.9s', durPause: '3.8s', delay: '-1.15s' },
] as const;

export function GuitarButton({ active, playing, onClick }: GuitarButtonProps) {
  return (
    <div className="relative inline-flex shrink-0 items-center justify-center">
      {/* Gentle rising musical notes & sparkles */}
      <div
        className="pointer-events-none absolute -top-2 right-0 left-0 h-7 overflow-visible"
        aria-hidden="true"
      >
        {GUITAR_PARTICLES.map((p) => (
          <span
            key={p.id}
            className="anim-music-particle absolute bottom-0 select-none text-[11px] font-bold leading-none drop-shadow-[0_1px_2px_rgba(255,255,255,0.95)]"
            style={
              {
                left: p.left,
                color: p.color,
                opacity: playing || active ? 0.95 : 0.55,
                '--px': p.px,
                '--py': p.py,
                '--pdur': playing || active ? p.durPlay : p.durPause,
                '--pdelay': p.delay,
              } as React.CSSProperties
            }
          >
            {p.glyph}
          </span>
        ))}
      </div>

      <button
        type="button"
        data-music-btn="true"
        onClick={onClick}
        className={`jelly-btn jelly-btn-guitar relative inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 sm:text-sm ${
          playing || active ? 'anim-music-glow' : ''
        }`}
        aria-label="Abrir mini-player de violãozinho acústico"
        aria-expanded={active}
        title="Abrir mini-player acústico do violãozinho"
      >
        {/* Cute Kawaii Acoustic Guitar SVG */}
        <svg
          width="20"
          height="20"
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
          className="shrink-0 drop-shadow-[0_1px_1px_rgba(90,40,25,0.3)]"
        >
          <g transform="rotate(36 14 14)">
            <rect x="12.2" y="2.5" width="3.6" height="9.5" rx="1.4" fill="#3F2116" stroke="#2E160E" strokeWidth="1.5" />
            <circle cx="14" cy="3.2" r="1.8" fill="#2E160E" stroke="#4A2538" strokeWidth="1.2" />
            <ellipse cx="14" cy="14.2" rx="4.6" ry="3.8" fill="#7A442C" stroke="#2E160E" strokeWidth="1.5" />
            <ellipse cx="14" cy="19.6" rx="6.2" ry="5.2" fill="#5B311E" stroke="#2E160E" strokeWidth="1.5" />
            <circle cx="14" cy="16.4" r="2.1" fill="#2A140E" stroke="#E8B97A" strokeWidth="0.8" />
            <rect x="11.6" y="21.1" width="4.8" height="1.5" rx="0.7" fill="#2E160E" />
          </g>
        </svg>
        <span className="text-[#4A2538]">Violão</span>
      </button>
    </div>
  );
}
