import { Music2, Pause } from 'lucide-react';

interface MusicButtonProps {
  playing: boolean;
  onToggle: () => void;
}

const PARTICLES = [
  { id: 'p1', glyph: '♪', color: '#FF5C96', left: '18%', px: '-14px', py: '-34px', durPlay: '1.7s', durPause: '3.4s', delay: '0s' },
  { id: 'p2', glyph: '✦', color: '#F5B324', left: '52%', px: '6px', py: '-38px', durPlay: '1.9s', durPause: '3.9s', delay: '-0.55s' },
  { id: 'p3', glyph: '♡', color: '#B185F0', left: '80%', px: '15px', py: '-32px', durPlay: '1.8s', durPause: '3.6s', delay: '-1.1s' },
  { id: 'p4', glyph: '♪', color: '#FFE066', left: '36%', px: '-6px', py: '-40px', durPlay: '2.1s', durPause: '4.2s', delay: '-1.45s' },
] as const;

export function MusicButton({ playing, onToggle }: MusicButtonProps) {
  return (
    <div className="relative inline-flex items-center justify-center shrink-0">
      {/* Continuously floating mini pastel particles rising out of the button */}
      <div
        className="pointer-events-none absolute -top-2 left-0 right-0 h-8 overflow-visible"
        aria-hidden="true"
      >
        {PARTICLES.map((p) => (
          <span
            key={p.id}
            className="anim-music-particle absolute bottom-0 select-none text-[11px] font-bold leading-none drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)]"
            style={
              {
                left: p.left,
                color: p.color,
                opacity: playing ? 0.95 : 0.45,
                '--px': p.px,
                '--py': p.py,
                '--pdur': playing ? p.durPlay : p.durPause,
                '--pdelay': p.delay,
              } as React.CSSProperties
            }
          >
            {p.glyph}
          </span>
        ))}
      </div>

      {/* Subtle spinning pastel aura ring when music is playing */}
      {playing && (
        <span
          className="anim-music-ring pointer-events-none absolute -inset-1 rounded-[20px] opacity-75"
          style={{
            background:
              'conic-gradient(from 0deg, #ff7eb3, #c69bff, #ffe08a, #ff7eb3)',
            filter: 'blur(4px)',
          }}
          aria-hidden="true"
        />
      )}

      {/* Tactile 3D Kawaii Jelly Music Button */}
      <button
        type="button"
        data-music-btn="true"
        onClick={onToggle}
        className={`jelly-btn jelly-btn-music relative inline-flex h-[42px] min-w-[44px] items-center justify-center gap-1.5 rounded-2xl px-3 font-display text-xs font-bold whitespace-nowrap shrink-0 sm:px-3.5 sm:text-sm ${
          playing ? 'anim-music-groove anim-music-glow' : 'anim-music-glow'
        }`}
        aria-label={playing ? 'Pausar musiquinha fofa' : 'Tocar musiquinha fofa'}
        title={playing ? 'Pausar musiquinha (caixinha de música)' : 'Tocar musiquinha fofa'}
      >
        <span className="relative inline-flex items-center justify-center">
          <Music2 className="h-[18px] w-[18px] stroke-[2.6] text-white drop-shadow-[0_1px_1px_rgba(120,40,80,0.45)]" />
          {!playing && (
            <span
              className="absolute -right-1.5 -bottom-1 inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-white text-[#C04A76] shadow-sm"
              aria-hidden="true"
            >
              <Pause className="h-2 w-2 fill-[#C04A76]" />
            </span>
          )}
        </span>
        <span className="hidden text-white drop-shadow-[0_1px_1px_rgba(120,40,80,0.45)] sm:inline">
          {playing ? 'Tocando' : 'Música'}
        </span>
      </button>
    </div>
  );
}
