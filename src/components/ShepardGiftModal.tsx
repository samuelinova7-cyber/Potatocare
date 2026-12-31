import { useEffect, useState } from 'react';
import { Gift, Heart, Music2, Sparkles, X } from 'lucide-react';
import { PotatoCharacter } from './PotatoCharacter';
import { KittenCharacter } from './KittenCharacter';
import type { AccessoryId } from '../types';

interface ShepardGiftModalProps {
  open: boolean;
  alreadyClaimed: boolean;
  accessories: AccessoryId[];
  onPlayOpenSound: () => void;
  onClaimGift: () => void;
  onOpenMiniPlayer: () => void;
  onClose: () => void;
}

const GIFT_CONFETTI = [
  { id: 'gc1', x: 50, y: 45, tx: -92, ty: -82, rot: -180, color: '#FF699D' },
  { id: 'gc2', x: 50, y: 45, tx: 95, ty: -76, rot: 210, color: '#FFD15C' },
  { id: 'gc3', x: 50, y: 45, tx: -58, ty: -108, rot: -240, color: '#B185F0' },
  { id: 'gc4', x: 50, y: 45, tx: 60, ty: -112, rot: 160, color: '#4ADE80' },
  { id: 'gc5', x: 50, y: 45, tx: -118, ty: -24, rot: -130, color: '#6CB8F6' },
  { id: 'gc6', x: 50, y: 45, tx: 118, ty: -28, rot: 190, color: '#FF9E75' },
  { id: 'gc7', x: 50, y: 45, tx: -26, ty: -118, rot: -90, color: '#FF9EC2' },
  { id: 'gc8', x: 50, y: 45, tx: 28, ty: -114, rot: 110, color: '#FFE066' },
  { id: 'gc9', x: 50, y: 45, tx: -84, ty: -46, rot: -200, color: '#C084FC' },
  { id: 'gc10', x: 50, y: 45, tx: 86, ty: -42, rot: 220, color: '#5EEAD4' },
];

export function ShepardGiftModal({
  open,
  alreadyClaimed,
  accessories,
  onPlayOpenSound,
  onClaimGift,
  onOpenMiniPlayer,
  onClose,
}: ShepardGiftModalProps) {
  const [step, setStep] = useState<'wrapped' | 'opening' | 'revealed'>('wrapped');
  const [shepardHop, setShepardHop] = useState(false);

  useEffect(() => {
    if (open) {
      setStep(alreadyClaimed ? 'revealed' : 'wrapped');
    }
  }, [open, alreadyClaimed]);

  if (!open) return null;

  const handleOpenBox = () => {
    if (step !== 'wrapped') return;
    onPlayOpenSound();
    setStep('opening');
    window.setTimeout(() => {
      setStep('revealed');
      onClaimGift();
    }, 620);
  };

  const previewAccessories: AccessoryId[] = accessories.includes('guitar')
    ? accessories
    : [...accessories, 'guitar'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#4A2538]/48 p-4 backdrop-blur-[4px]"
      onClick={step === 'revealed' ? onClose : undefined}
      role="dialog"
      aria-modal="true"
      aria-label="Presentinho do Shepard para a Potato"
    >
      <div
        className="anim-modal-in relative w-full max-w-md overflow-hidden rounded-[30px] border-[3px] border-[#FFD15C] bg-gradient-to-b from-[#FFF8FB] via-[#FFF1F7] to-[#FFFDF5] p-6 text-center shadow-[0_24px_60px_-14px_rgba(120,40,80,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="jelly-btn jelly-btn-cream absolute top-3.5 right-3.5 inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#4A2538]"
          aria-label="Fechar presentinho"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Pastel Confetti Burst during opening & reveal */}
        {(step === 'opening' || step === 'revealed') && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {GIFT_CONFETTI.map((c) => (
              <span
                key={`${step}-${c.id}`}
                className="anim-confetti-burst absolute text-sm font-bold"
                style={
                  {
                    left: `${c.x}%`,
                    top: `${c.y}%`,
                    color: c.color,
                    '--tx': `${c.tx}px`,
                    '--ty': `${c.ty}px`,
                    '--rot': `${c.rot}deg`,
                  } as React.CSSProperties
                }
              >
                {c.tx > 0 ? '✦' : '♪'}
              </span>
            ))}
          </div>
        )}

        <div className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FFE3F0] via-[#FFF3C4] to-[#F3E8FF] px-3 py-1 font-display text-xs font-bold text-[#9C4A76] shadow-sm">
          <Sparkles className="h-3.5 w-3.5 text-[#F5B324]" />
          {alreadyClaimed ? 'Lembrança Especial' : 'Atualização Especial'}
        </div>

        <h2 className="mt-2 font-display text-2xl font-bold text-[#4A2538]">
          Presentinho do Shepard
        </h2>

        {step !== 'revealed' ? (
          <div className="mt-4 flex flex-col items-center">
            {/* Animated Kawaii Gift Box */}
            <div className="relative flex h-44 w-44 items-center justify-center">
              <div
                className={`relative flex flex-col items-center ${
                  step === 'wrapped' ? 'anim-gift-wobble' : ''
                }`}
              >
                {/* Box Lid */}
                <div
                  className={`relative z-20 -mb-2 h-11 w-36 rounded-2xl border-[3px] border-[#4A2538] bg-gradient-to-b from-[#FF8EC0] to-[#FF5C96] shadow-sm ${
                    step === 'opening' ? 'anim-gift-lid-pop' : ''
                  }`}
                >
                  {/* Golden Ribbon Bow */}
                  <div className="absolute -top-6 left-1/2 flex -translate-x-1/2 items-center">
                    <span className="h-6 w-7 -rotate-12 rounded-full border-[2.5px] border-[#4A2538] bg-[#FFD15C]" />
                    <span className="-ml-2 h-5 w-5 rounded-full border-[2.5px] border-[#4A2538] bg-[#FFE680]" />
                    <span className="-ml-2 h-6 w-7 rotate-12 rounded-full border-[2.5px] border-[#4A2538] bg-[#FFD15C]" />
                  </div>
                  <div className="mx-auto h-full w-6 border-x-[2.5px] border-[#4A2538] bg-[#FFD15C]" />
                </div>

                {/* Box Base */}
                <div className="relative z-10 h-24 w-32 rounded-b-2xl border-[3px] border-[#4A2538] bg-gradient-to-b from-[#FF9EC6] to-[#FF72A7] shadow-[0_10px_22px_-8px_rgba(173,78,120,0.4)]">
                  <div className="mx-auto h-full w-6 border-x-[2.5px] border-[#4A2538] bg-[#FFD15C]" />
                  <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-5 border-y-[2.5px] border-[#4A2538] bg-[#FFD15C]" />
                </div>
              </div>
            </div>

            <p className="mt-1 max-w-xs text-sm font-semibold leading-relaxed text-[#7A4E64]">
              O Shepard preparou uma surpresa bem especial para celebrar o talento lindo da Potato!
            </p>

            <button
              type="button"
              onClick={handleOpenBox}
              disabled={step === 'opening'}
              className="jelly-btn jelly-btn-gift mt-5 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-6 py-2.5 font-display text-base font-bold"
            >
              <Gift className="h-5 w-5" />
              {step === 'opening' ? 'Abrindo...' : 'Abrir presentinho!'}
            </button>
          </div>
        ) : (
          <div className="mt-3 flex flex-col items-center">
            {/* Scene: Shepard handing the kawaii guitar to Potato */}
            <div className="relative flex w-full items-end justify-center gap-1 rounded-[24px] border-2 border-[#FFD2E5] bg-gradient-to-b from-[#FFF3FA] via-[#FFF9E8] to-[#FCEAF2] px-4 pt-5 pb-3">
              <span
                className="pointer-events-none absolute top-3 left-5 anim-twinkle text-base text-[#F5B324]"
                aria-hidden="true"
              >
                ✦
              </span>
              <span
                className="pointer-events-none absolute top-4 right-6 anim-bubble-bob text-base font-bold text-[#FF5C96]"
                aria-hidden="true"
              >
                ♪
              </span>
              <span
                className="pointer-events-none absolute top-11 left-1/2 -translate-x-1/2 anim-bubble-bob"
                aria-hidden="true"
              >
                <Heart className="h-5 w-5 fill-[#FF5C96] text-[#FF5C96]" />
              </span>

              <div className="shrink-0 -mr-3">
                <KittenCharacter
                  variant="shepard"
                  name="Shepard"
                  sleeping={false}
                  hopping={shepardHop}
                  loving={true}
                  size={84}
                  onClick={() => {
                    setShepardHop(true);
                    window.setTimeout(() => setShepardHop(false), 680);
                  }}
                />
              </div>

              <div className="shrink-0">
                <PotatoCharacter
                  mood="celebrate"
                  accessories={previewAccessories}
                  guitarStrumming={true}
                  interactive={false}
                  size={132}
                />
              </div>
            </div>

            <p className="mt-4 rounded-2xl border border-[#FFD2E5] bg-white px-4 py-3 text-sm font-semibold leading-relaxed text-[#4A2538] shadow-sm">
              “Pra cantora e violonista mais maravilhosa do meu mundo! Que cada acorde seu encha o
              quartinho de paz, música e corações. Te amo muito, minha Potato!”
              <span className="mt-1.5 block text-xs font-bold text-[#D9467B]">
                — Com amor, Shepard (e a torcida da Naely e do Nayan!)
              </span>
            </p>

            <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#7A4E64]">
              <Music2 className="h-3.5 w-3.5 text-[#C97744]" />
              Violãozinho salvo nos acessórios + modo acústico desbloqueado!
            </p>

            <div className="mt-4 flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={onOpenMiniPlayer}
                className="jelly-btn jelly-btn-guitar inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-2 font-display text-sm font-bold"
              >
                <Music2 className="h-4 w-4" />
                Abrir Violãozinho
              </button>
              <button
                type="button"
                onClick={onClose}
                className="jelly-btn jelly-btn-cream inline-flex min-h-[46px] items-center justify-center rounded-2xl px-5 py-2 font-display text-sm font-bold"
              >
                Guardar com carinho
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
