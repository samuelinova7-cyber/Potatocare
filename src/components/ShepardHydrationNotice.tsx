import { useState } from 'react';
import { Droplets, Heart, X } from 'lucide-react';
import { KittenCharacter } from './KittenCharacter';

interface ShepardHydrationNoticeProps {
  visible: boolean;
  onViewNow: () => void;
  onDismiss: () => void;
  onPetShepard?: () => void;
}

const FLOATING_HEARTS = [
  { id: 'sh1', left: '6px', top: '-10px', size: 15, color: '#FF5C96', delay: '0s', dur: '2.1s' },
  { id: 'sh2', left: '54px', top: '-16px', size: 12, color: '#FF9EC2', delay: '-0.8s', dur: '2.5s' },
  { id: 'sh3', left: '30px', top: '-22px', size: 13, color: '#FFD15C', delay: '-1.4s', dur: '2.3s' },
];

export function ShepardHydrationNotice({
  visible,
  onViewNow,
  onDismiss,
  onPetShepard,
}: ShepardHydrationNoticeProps) {
  const [hopping, setHopping] = useState(false);

  if (!visible) return null;

  const handleShepardTap = () => {
    setHopping(true);
    onPetShepard?.();
    window.setTimeout(() => setHopping(false), 680);
  };

  return (
    <aside
      className="anim-shepard-notice-in fixed bottom-3 left-3 z-50 flex max-w-[min(94vw,410px)] items-end gap-2.5 sm:bottom-5 sm:left-5"
      role="status"
      aria-live="polite"
      aria-label="Aviso de atualização do Shepard sobre hidratação"
    >
      {/* Shepard peeking joyfully from the bottom-left corner with tiny floating hearts */}
      <div className="relative shrink-0">
        <div
          className="pointer-events-none absolute -top-2 right-0 left-0 h-10"
          aria-hidden="true"
        >
          {FLOATING_HEARTS.map((h) => (
            <span
              key={h.id}
              className="anim-music-particle absolute"
              style={
                {
                  left: h.left,
                  top: h.top,
                  '--px': h.id === 'sh2' ? '12px' : '-8px',
                  '--py': '-26px',
                  '--pdur': h.dur,
                  '--pdelay': h.delay,
                } as React.CSSProperties
              }
            >
              <Heart
                style={{ width: h.size, height: h.size, color: h.color, fill: h.color }}
                strokeWidth={1.8}
              />
            </span>
          ))}
        </div>

        <KittenCharacter
          variant="shepard"
          name="Shepard"
          sleeping={false}
          hopping={hopping}
          loving={true}
          onClick={handleShepardTap}
          size={86}
        />
      </div>

      {/* Rounded milky-white speech bubble pointing to Shepard */}
      <div className="relative flex-1 rounded-[24px] rounded-bl-md border-2 border-[#FFC2DC] bg-white/97 p-3.5 shadow-[0_16px_38px_-10px_rgba(122,45,86,0.34)] backdrop-blur-md">
        <button
          type="button"
          onClick={onDismiss}
          className="absolute top-2.5 right-2.5 inline-flex h-7 w-7 items-center justify-center rounded-xl text-[#9B7A8B] transition-colors hover:bg-[#FFF0F6] hover:text-[#4A2538]"
          aria-label="Fechar aviso"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="pr-6 font-display text-xs font-bold text-[#D9467B]">
          Novidade do Shepard
        </p>

        <p className="mt-1 text-xs font-semibold leading-relaxed text-[#4A2538] sm:text-[13px]">
          Olha, para tomar cuidado da sua hidratação. Agora a aba de hidratação tá ajustada com as
          suas necessidades, dá uma olhada. E se manter hidratada vai ficar cada vez mais linda.
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onViewNow}
            className="jelly-btn jelly-btn-aqua inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold whitespace-nowrap"
          >
            <Droplets className="h-3.5 w-3.5 fill-white" />
            Ver agora
          </button>

          <button
            type="button"
            onClick={onDismiss}
            className="jelly-btn jelly-btn-cream inline-flex min-h-[38px] items-center justify-center rounded-xl px-3.5 py-1.5 text-xs font-bold whitespace-nowrap text-[#7A4E64]"
          >
            Ok
          </button>
        </div>
      </div>
    </aside>
  );
}
