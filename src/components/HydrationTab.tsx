import { useState } from 'react';
import { Check, Droplets, Moon, RotateCcw, Settings2, Sparkles, Sun } from 'lucide-react';
import type { AccessoryId, MusicMode, XpRules } from '../types';
import { getHydrationStage } from '../utils/gameState';
import { PotatoCharacter } from './PotatoCharacter';
import { KittenCharacter } from './KittenCharacter';

interface HydrationTabProps {
  petName: string;
  accessories: AccessoryId[];
  waterBottlesToday: boolean[];
  xpRules: XpRules;
  musicPlaying: boolean;
  musicMode: MusicMode;
  secretStageCompleted: boolean;
  onToggleBottle: (index: number) => void;
  onResetBottles: () => void;
  onToggleLullaby: () => void;
  onOpenWaterSettings: () => void;
  onOpenSecretStage: () => void;
}

const BOTTLE_LABELS = ['1ª garrafa', '2ª garrafa', '3ª garrafa', '4ª garrafa'] as const;

export function HydrationTab({
  petName,
  accessories,
  waterBottlesToday,
  xpRules,
  musicPlaying,
  musicMode,
  secretStageCompleted,
  onToggleBottle,
  onResetBottles,
  onToggleLullaby,
  onOpenWaterSettings,
  onOpenSecretStage,
}: HydrationTabProps) {
  const [poppingIdx, setPoppingIdx] = useState<number | null>(null);

  const bottles =
    waterBottlesToday.length === 4 ? waterBottlesToday : [false, false, false, false];
  const filledCount = bottles.filter(Boolean).length;
  const totalMl = filledCount * 1000;
  const goalMl = Math.max(4000, xpRules.waterIdealMl || 4000);
  const progressPct = filledCount * 25; // Exact 25% steps: 0, 25, 50, 75, 100
  const allDone = filledCount === 4;
  const stage = getHydrationStage(totalMl, 4000);
  const isLullabyActive = musicPlaying && musicMode === 'lullaby';

  const stageTitle = allDone
    ? `${petName} completou os 4 L hoje! Maravilhosa!`
    : filledCount === 3
      ? `${petName} está radiante! Falta só 1 garrafinha!`
      : filledCount === 2
        ? 'Metade do caminho! O brotinho está viçoso e brilhando!'
        : filledCount === 1
          ? 'Ótimo começo! Primeira garrafinha garantida!'
          : `${petName} está esperando a primeira garrafinha do dia!`;

  const handleBottleClick = (index: number) => {
    setPoppingIdx(index);
    window.setTimeout(() => {
      setPoppingIdx((curr) => (curr === index ? null : curr));
    }, 450);
    onToggleBottle(index);
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
      {/* Left: Evolving Hydrated Potato Scene */}
      <section className="kawaii-card overflow-hidden rounded-[28px] p-4 sm:p-5 lg:col-span-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#4A2538]">
              Cantinho da Hidratação
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-[#0369A1]">{stageTitle}</p>
          </div>
          <button
            type="button"
            onClick={onOpenWaterSettings}
            className="jelly-btn jelly-btn-cream inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl px-3.5 text-xs font-bold whitespace-nowrap shrink-0"
          >
            <Settings2 className="h-4 w-4 text-[#0284C7]" />
            Metas
          </button>
        </div>

        {/* Live Hydration Stage */}
        <div
          className="relative mt-4 flex min-h-[260px] flex-col items-center justify-end overflow-hidden rounded-[24px] border-2 border-[#BAE6FD] px-4 pt-6 pb-4 transition-all duration-500"
          style={{
            background:
              stage === 'radiant'
                ? 'radial-gradient(circle at 50% 45%, #CCFBF1 0%, #E0F2FE 52%, #FFF5FA 100%)'
                : stage === 'glowing'
                  ? 'radial-gradient(circle at 50% 50%, #E0F2FE 0%, #F0F9FF 60%, #FFF5FA 100%)'
                  : 'linear-gradient(180deg, #F0F9FF 0%, #FFF5FA 100%)',
          }}
        >
          {/* Floating aqua sparkles when hydrated */}
          {stage !== 'dry' && (
            <div className="pointer-events-none absolute top-4 left-6 anim-twinkle">
              <Droplets className="h-6 w-6 fill-[#38BDF8] text-[#0284C7]" />
            </div>
          )}
          {(stage === 'glowing' || stage === 'radiant') && (
            <div
              className="pointer-events-none absolute top-5 right-7 anim-twinkle"
              style={{ animationDelay: '0.7s' }}
            >
              <Sparkles className="h-6 w-6 text-[#2DD4BF]" />
            </div>
          )}
          {allDone && (
            <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-full border-2 border-[#A7F3D0] bg-white/95 px-3.5 py-1 font-display text-xs font-bold text-[#047857] shadow-sm whitespace-nowrap">
              ✨ 4/4 Garrafinhas · 100% Hidratada!
            </div>
          )}

          {/* Squad cheering around Potato */}
          <div className="relative z-10 flex w-full items-end justify-center gap-1 sm:gap-4">
            <KittenCharacter
              variant="shepard"
              name="Shepard"
              sleeping={stage === 'dry'}
              hopping={allDone}
              loving={allDone || stage === 'glowing'}
              onClick={() => {}}
              size={72}
            />
            <PotatoCharacter
              mood={allDone ? 'radiant' : stage === 'dry' ? 'sleepy' : 'happy'}
              accessories={accessories}
              hydrationStage={stage}
              interactive={false}
              size={156}
            />
            <div className="flex flex-col items-center gap-1 sm:flex-row sm:items-end">
              <KittenCharacter
                variant="naely"
                name="Naely"
                sleeping={stage === 'dry'}
                hopping={allDone}
                onClick={() => {}}
                size={62}
              />
              <KittenCharacter
                variant="naya"
                name="Nayan"
                sleeping={stage === 'dry'}
                hopping={allDone}
                onClick={() => {}}
                size={62}
              />
            </div>
          </div>
        </div>

        {/* Dedicated Bedtime Lullaby Button */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#DDD6FE] bg-gradient-to-r from-[#F5F3FF] via-[#EFF6FF] to-[#FFF7FB] p-3.5">
          <div className="min-w-0">
            <p className="font-display text-sm font-bold text-[#433878]">
              Modo Dormir (Música Lenta)
            </p>
            <p className="text-xs font-semibold text-[#6E6094]">
              {isLullabyActive
                ? 'Tocando versão lenta e quentinha para relaxar...'
                : 'Versão bem lenta e suave da musiquinha para pegar no sono.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleLullaby}
            className={`jelly-btn inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0 sm:text-sm ${
              isLullabyActive ? 'jelly-btn-lilac' : 'jelly-btn-cream'
            }`}
          >
            {isLullabyActive ? (
              <>
                <Sun className="h-4 w-4 text-[#FFE066]" />
                Pausar Lullaby
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 fill-[#A77BE8] text-[#7F51C4]" />
                Música para Dormir
              </>
            )}
          </button>
        </div>
      </section>

      {/* Right: 4 Kawaii 1L Bottles, 25%-step Progress, Info Card & Secret Stage */}
      <div className="flex flex-col gap-4 lg:col-span-5">
        <section className="kawaii-card rounded-[28px] p-4 sm:p-5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-display text-base font-bold text-[#0369A1]">
              <Droplets className="h-5 w-5 fill-[#38BDF8] text-[#0284C7]" />
              Meta Diária: 4 L
            </span>
            <span className="font-display text-lg font-bold text-[#4A2538] tabular-nums">
              {filledCount}/4 · {progressPct}%
            </span>
          </div>

          {/* Stepped 25% Progress Bar */}
          <div className="relative mt-3 h-5 w-full overflow-hidden rounded-full border-2 border-[#BAE6FD] bg-[#F0F9FF]">
            <div
              className="h-full rounded-full transition-all duration-500 ease-out"
              style={{
                width: `${progressPct}%`,
                background: allDone
                  ? 'linear-gradient(90deg, #38BDF8 0%, #2DD4BF 55%, #FFD15C 100%)'
                  : 'linear-gradient(90deg, #7DD3FC 0%, #38BDF8 55%, #2DD4BF 100%)',
              }}
            />
            {[25, 50, 75].map((mark) => (
              <span
                key={mark}
                className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white/80"
                style={{ left: `${mark}%` }}
                aria-hidden="true"
              />
            ))}
          </div>

          <p className="mt-2 text-center text-[11px] font-bold text-[#0369A1] tabular-nums">
            {totalMl / 1000} L de {Math.max(4, Math.round(goalMl / 1000))} L · toque em cada garrafinha para marcar ou desfazer
          </p>

          {/* 4 Interactive Kawaii 1 L Water Bottles */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            {bottles.map((filled, idx) => {
              const isPopping = poppingIdx === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleBottleClick(idx)}
                  aria-pressed={filled}
                  aria-label={`${BOTTLE_LABELS[idx]} (1 litro): ${
                    filled ? 'tomada. Toque para desfazer.' : 'pendente. Toque para marcar como tomada.'
                  }`}
                  className={`group relative flex flex-col items-center rounded-[22px] border-2 px-2 py-3 transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#38BDF8]/50 ${
                    filled
                      ? 'border-[#38BDF8] bg-gradient-to-b from-[#E0F2FE] via-[#ECFEFF] to-[#FFFDF4] shadow-[0_6px_0_0_#7DD3FC]'
                      : 'border-[#DCEEF8] bg-[#F8FCFF] shadow-[0_4px_0_0_#DCEEF8] hover:border-[#7DD3FC] hover:bg-[#F0F9FF]'
                  } active:translate-y-1 ${isPopping ? 'anim-bottle-pop' : ''}`}
                >
                  {/* Completed seal + sparkles */}
                  {filled && (
                    <>
                      <span
                        className="pointer-events-none absolute top-2 left-2 anim-twinkle text-xs text-[#F5B324]"
                        aria-hidden="true"
                      >
                        ✦
                      </span>
                      <span
                        className="absolute top-2 right-2 inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#2EC28B] text-white shadow-sm"
                        aria-hidden="true"
                      >
                        <Check className="h-3.5 w-3.5 stroke-[3.2]" />
                      </span>
                    </>
                  )}

                  {/* Cute Pastel Kawaii 1L Bottle SVG */}
                  <svg
                    width="64"
                    height="82"
                    viewBox="0 0 72 92"
                    fill="none"
                    className="select-none transition-transform duration-200 group-hover:scale-105"
                    aria-hidden="true"
                  >
                    <defs>
                      <clipPath id={`bottleClip-${idx}`}>
                        <rect x="14" y="24" width="44" height="60" rx="16" />
                      </clipPath>
                      <linearGradient id={`aquaGrad-${idx}`} x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#7DD3FC" />
                        <stop offset="52%" stopColor="#38BDF8" />
                        <stop offset="100%" stopColor="#14B8A6" />
                      </linearGradient>
                    </defs>

                    {/* Cap */}
                    <rect
                      x="25"
                      y="6"
                      width="22"
                      height="10"
                      rx="4"
                      fill={filled ? '#FF8AB5' : '#D5E5F0'}
                      stroke="#522B3E"
                      strokeWidth="2.8"
                    />
                    {/* Bottle neck collar */}
                    <rect
                      x="23"
                      y="15"
                      width="26"
                      height="9"
                      rx="4"
                      fill={filled ? '#FFE3F0' : '#FFFFFF'}
                      stroke="#522B3E"
                      strokeWidth="2.6"
                    />

                    {/* Main glass body background */}
                    <rect
                      x="14"
                      y="24"
                      width="44"
                      height="60"
                      rx="16"
                      fill="#FFFFFF"
                      stroke="#522B3E"
                      strokeWidth="3"
                    />

                    {/* Rising sky-blue / turquoise water fill clipped inside bottle */}
                    <g clipPath={`url(#bottleClip-${idx})`}>
                      <rect
                        x="14"
                        y={filled ? 28 : 86}
                        width="44"
                        height={filled ? 58 : 0}
                        fill={`url(#aquaGrad-${idx})`}
                        style={{ transition: 'all 420ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                      />
                      {filled && (
                        <>
                          {/* Top shimmer wave */}
                          <ellipse cx="36" cy="29" rx="22" ry="4" fill="#BAE6FD" opacity="0.88" />
                          {/* Animated tiny bubbles */}
                          <circle
                            cx="25"
                            cy="68"
                            r="3"
                            fill="#FFFFFF"
                            opacity="0.72"
                            className="anim-water-bubble"
                            style={{ '--bdur': '2.1s', '--bdelay': `${idx * -0.4}s` } as React.CSSProperties}
                          />
                          <circle
                            cx="46"
                            cy="62"
                            r="2.4"
                            fill="#FFFFFF"
                            opacity="0.72"
                            className="anim-water-bubble"
                            style={{ '--bdur': '1.9s', '--bdelay': `${idx * -0.7}s` } as React.CSSProperties}
                          />
                          <circle
                            cx="34"
                            cy="74"
                            r="2"
                            fill="#E0F2FE"
                            opacity="0.8"
                            className="anim-water-bubble"
                            style={{ '--bdur': '2.4s', '--bdelay': `${idx * -0.2}s` } as React.CSSProperties}
                          />
                        </>
                      )}
                    </g>

                    {/* Subtle measurement lines on empty bottle */}
                    {!filled && (
                      <g stroke="#B8D4E6" strokeWidth="2" strokeLinecap="round">
                        <line x1="20" y1="42" x2="27" y2="42" />
                        <line x1="20" y1="54" x2="31" y2="54" />
                        <line x1="20" y1="66" x2="27" y2="66" />
                      </g>
                    )}

                    {/* Cute kawaii face inside bottle */}
                    {filled ? (
                      <g>
                        <path
                          d="M27 52C28.5 48.5 31.5 48.5 33 52"
                          stroke="#114059"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                        <path
                          d="M39 52C40.5 48.5 43.5 48.5 45 52"
                          stroke="#114059"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                        <path
                          d="M33 58C34.5 60.5 37.5 60.5 39 58"
                          stroke="#114059"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        />
                        <ellipse cx="24" cy="56" rx="3.2" ry="1.8" fill="#FF9EC2" opacity="0.72" />
                        <ellipse cx="48" cy="56" rx="3.2" ry="1.8" fill="#FF9EC2" opacity="0.72" />
                      </g>
                    ) : (
                      <g opacity="0.5">
                        <circle cx="30" cy="53" r="2.2" fill="#7A9CB3" />
                        <circle cx="42" cy="53" r="2.2" fill="#7A9CB3" />
                        <path
                          d="M33.5 58.5C34.8 59.8 37.2 59.8 38.5 58.5"
                          stroke="#7A9CB3"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                        />
                      </g>
                    )}

                    {/* Glossy vertical bottle shine */}
                    <path
                      d="M21 32V68"
                      stroke="#FFFFFF"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      opacity="0.75"
                    />
                  </svg>

                  <span
                    className={`mt-1 font-display text-xs font-bold ${
                      filled ? 'text-[#0284C7]' : 'text-[#7A4E64]'
                    }`}
                  >
                    {BOTTLE_LABELS[idx]} · 1 L
                  </span>
                  <span
                    className={`mt-0.5 text-[11px] font-bold ${
                      filled ? 'text-[#1B8C62]' : 'text-[#8DA8BA]'
                    }`}
                  >
                    {filled ? 'Tomada! (+25%)' : 'Toque p/ marcar'}
                  </span>
                </button>
              );
            })}
          </div>

          {filledCount > 0 && (
            <button
              type="button"
              onClick={onResetBottles}
              className="jelly-btn jelly-btn-cream mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-2xl px-4 py-1.5 text-xs font-bold text-[#7A4E64]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Limpar garrafinhas de hoje
            </button>
          )}

          {/* Discreet Medical Adjustment Disclaimer */}
          <p className="mt-3 rounded-xl bg-[#F0F9FF] px-3 py-2 text-[11px] font-semibold leading-relaxed text-[#4C6E85]">
            Meta ajustada para 4 garrafinhas de 1 L (4 L/dia). Você pode ajustar conforme sua rotina
            ou orientação médica em Metas.
          </p>
        </section>

        {/* Short Educational Card */}
        <section className="kawaii-card rounded-[26px] p-4 sm:p-5">
          <h3 className="font-display text-base font-bold text-[#4A2538]">
            Por que a água ajuda tanto?
          </h3>
          <p className="mt-1.5 text-xs font-semibold leading-relaxed text-[#7A4E64]">
            A hidratação ajuda o corpo a <strong>absorver melhor os remédios</strong>, mantém o
            raciocínio leve e melhora a <strong>qualidade do sono</strong> durante a noite.
            Pequenos goles ao longo do dia fazem toda a diferença!
          </p>

          {!secretStageCompleted && (
            <button
              type="button"
              onClick={onOpenSecretStage}
              className="jelly-btn jelly-btn-gold mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-bold"
            >
              <Sparkles className="h-4 w-4" />
              Jogar Fase Secreta (Nível 1 → 2)
            </button>
          )}
        </section>
      </div>
    </div>
  );
}
