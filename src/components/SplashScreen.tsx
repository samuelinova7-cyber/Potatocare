import { useEffect, useState } from 'react';
import { Heart, Sparkles } from 'lucide-react';
import { KittenCharacter } from './KittenCharacter';
import potatoAppIcon from '../assets/images/potato_care_app_icon_1798548411213.jpg';

const SHEPARD_QUOTES = [
  'Oi, minha celebridade! Já tomou sua aguinha hoje?',
  'Você é a coisa mais linda do mundo, Potato!',
  'Lembrete do Shepard: uma estrela como você precisa brilhar hidratada!',
  'Preparando suas poções com muito carinho... te amo, minha Potato!',
  'O Shepard, a Naely e o Nayan estão prontos para cuidar de você hoje!',
  'Você é a minha celebridade favorita. Não esquece o remedinho!',
  'Bateu a dúvida se tomou o remédio? Relaxa, o checklist tá aqui pra você!',
  'Respira fundo, bebe um golinho de água e vamos evoluir juntos!',
];

interface SplashScreenProps {
  onFinish: () => void;
  onPetSound?: () => void;
}

interface MiniHeart {
  id: number;
  x: number;
  drift: number;
}

export function SplashScreen({ onFinish, onPetSound }: SplashScreenProps) {
  const [quoteIdx, setQuoteIdx] = useState(() =>
    Math.floor(Math.random() * SHEPARD_QUOTES.length)
  );
  const [progress, setProgress] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);
  const [hopping, setHopping] = useState(false);
  const [hearts, setHearts] = useState<MiniHeart[]>([]);

  // Smooth ~3.0s loading progress bar + fade out
  useEffect(() => {
    const durationMs = 3000;
    const start = performance.now();
    let rafId = 0;
    let finished = false;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, (elapsed / durationMs) * 100);
      setProgress(pct);

      if (elapsed >= durationMs && !finished) {
        finished = true;
        setFadingOut(true);
        window.setTimeout(() => onFinish(), 480);
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [onFinish]);

  const handleSkip = () => {
    if (fadingOut) return;
    setProgress(100);
    setFadingOut(true);
    window.setTimeout(() => onFinish(), 320);
  };

  const handleTapShepard = () => {
    onPetSound?.();
    setQuoteIdx((prev) => {
      if (SHEPARD_QUOTES.length <= 1) return prev;
      let next = prev;
      while (next === prev) {
        next = Math.floor(Math.random() * SHEPARD_QUOTES.length);
      }
      return next;
    });
    setHopping(true);
    window.setTimeout(() => setHopping(false), 580);

    const id = Date.now() + Math.random();
    const drift = (Math.random() - 0.5) * 44;
    setHearts((prev) => [...prev, { id, x: 50 + (Math.random() - 0.5) * 20, drift }]);
    window.setTimeout(() => {
      setHearts((prev) => prev.filter((h) => h.id !== id));
    }, 1050);
  };

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 transition-opacity duration-500 ${
        fadingOut ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        background: 'linear-gradient(165deg, #FFF7FB 0%, #FFE6F1 52%, #F4E6FF 100%)',
      }}
      role="status"
      aria-label="Carregando Potato Care"
    >
      {/* Subtle floating hearts & sparkles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {[
          { left: '12%', top: '18%', size: 18, color: '#FF9EC2', delay: '0s' },
          { left: '84%', top: '22%', size: 16, color: '#FFE066', delay: '0.6s' },
          { left: '18%', top: '76%', size: 14, color: '#C69BFF', delay: '1.1s' },
          { left: '80%', top: '72%', size: 20, color: '#FFB3D1', delay: '0.4s' },
          { left: '48%', top: '10%', size: 14, color: '#FFE082', delay: '1.4s' },
        ].map((s, idx) => (
          <div
            key={idx}
            className="anim-twinkle absolute"
            style={{ left: s.left, top: s.top, animationDelay: s.delay }}
          >
            <svg width={s.size} height={s.size} viewBox="0 0 24 24" fill={s.color}>
              <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
            </svg>
          </div>
        ))}
      </div>

      {/* Main Cardless Centered Stage */}
      <div className="relative z-10 flex w-full max-w-sm flex-col items-center text-center">
        {/* Brand Lockup */}
        <div className="flex items-center gap-2.5">
          <img
            src={potatoAppIcon}
            alt="Potato Care"
            className="h-12 w-12 rounded-2xl border-2 border-[#FFC2DC] object-cover shadow-[0_4px_0_0_#F2AEC9]"
          />
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#4A2538]">
            Potato Care
          </h1>
        </div>

        {/* Milky Speech Bubble from Shepard */}
        <div className="relative mt-6 w-full rounded-[26px] border-2 border-[#FFC4DC] bg-white/95 px-5 py-4 shadow-[0_12px_28px_-12px_rgba(173,78,120,0.28)]">
          <p className="font-display text-[15px] font-semibold leading-snug text-[#4A2538]">
            {SHEPARD_QUOTES[quoteIdx]}
          </p>
          <span
            className="absolute -bottom-2.5 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-[#FFC4DC] bg-white"
            aria-hidden="true"
          />
        </div>

        {/* Interactive Shepard Character */}
        <div className="relative mt-4 flex items-center justify-center">
          {/* Mini hearts bursting when tapping Shepard */}
          {hearts.map((h) => (
            <span
              key={h.id}
              className="anim-heart-pet pointer-events-none absolute top-4 z-20"
              style={
                {
                  left: `${h.x}%`,
                  '--drift': `${h.drift}px`,
                  '--drift-y': '-62px',
                } as React.CSSProperties
              }
            >
              <Heart className="h-5 w-5 fill-[#FF5C96] text-white" />
            </span>
          ))}

          <KittenCharacter
            variant="shepard"
            name="Shepard"
            sleeping={false}
            hopping={hopping}
            loving={true}
            onClick={handleTapShepard}
            size={122}
          />
        </div>

        <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#8A5D72]">
          <Sparkles className="h-3 w-3 text-[#F5B324]" />
          Toque no Shepard para ver outro recadinho!
        </p>

        {/* Rounded Gradient Progress Bar with Sliding Mini Heart */}
        <div className="mt-6 w-full">
          <div className="relative h-4 w-full rounded-full border-2 border-[#FFC4DC] bg-white/90 p-0.5 shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#FF75A8] via-[#C69BFF] to-[#FFD15C] transition-[width] duration-75"
              style={{ width: `${Math.max(4, progress)}%` }}
            />
            <span
              className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 transition-[left] duration-75"
              style={{ left: `${Math.min(96, Math.max(4, progress))}%` }}
              aria-hidden="true"
            >
              <Heart className="h-5 w-5 fill-[#FF5C96] text-white drop-shadow-sm" />
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs font-bold text-[#7A4E64]">
            <span>Preparando o quartinho...</span>
            <span className="tabular-nums">{Math.round(progress)}%</span>
          </div>
        </div>

        {/* Discreet Skip Button */}
        <button
          type="button"
          onClick={handleSkip}
          className="jelly-btn jelly-btn-cream mt-6 inline-flex min-h-[38px] items-center rounded-2xl px-5 py-1.5 text-xs font-bold text-[#7A4E64]"
        >
          Pular
        </button>
      </div>
    </div>
  );
}
