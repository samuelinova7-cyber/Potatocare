import { Droplets, Moon, RotateCcw, Settings2, Sparkles, Sun } from 'lucide-react';
import type { AccessoryId, MusicMode, XpRules } from '../types';
import { formatLiters, getHydrationStage } from '../utils/gameState';
import { PotatoCharacter } from './PotatoCharacter';
import { KittenCharacter } from './KittenCharacter';

interface HydrationTabProps {
  petName: string;
  accessories: AccessoryId[];
  waterMlToday: number;
  waterLogsToday: number[];
  xpRules: XpRules;
  musicPlaying: boolean;
  musicMode: MusicMode;
  secretStageCompleted: boolean;
  onAddWater: (ml: number) => void;
  onUndoWater: () => void;
  onToggleLullaby: () => void;
  onOpenWaterSettings: () => void;
  onOpenSecretStage: () => void;
}

export function HydrationTab({
  petName,
  accessories,
  waterMlToday,
  waterLogsToday,
  xpRules,
  musicPlaying,
  musicMode,
  secretStageCompleted,
  onAddWater,
  onUndoWater,
  onToggleLullaby,
  onOpenWaterSettings,
  onOpenSecretStage,
}: HydrationTabProps) {
  const idealMl = Math.max(500, xpRules.waterIdealMl || 5000);
  const perfectMl = Math.max(idealMl, xpRules.waterPerfectMl || 6000);
  const stage = getHydrationStage(waterMlToday, idealMl);
  const pctPerfect = Math.min(100, Math.round((waterMlToday / perfectMl) * 100));
  const idealMarkerPct = Math.min(100, Math.round((idealMl / perfectMl) * 100));
  const reachedIdeal = waterMlToday >= idealMl;
  const reachedPerfect = waterMlToday >= perfectMl;

  const isLullabyActive = musicPlaying && musicMode === 'lullaby';

  const stageTitle =
    stage === 'radiant'
      ? reachedPerfect
        ? `${petName} está com hidratação perfeita!`
        : `${petName} atingiu a Meta Ideal!`
      : stage === 'glowing'
        ? `${petName} está brilhando em azul-celeste!`
        : stage === 'fresh'
          ? 'O brotinho já está ficando mais viçoso!'
          : `${petName} quer um golinho de água!`;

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

          {/* Squad cheering around Potato */}
          <div className="relative z-10 flex w-full items-end justify-center gap-1 sm:gap-4">
            <KittenCharacter
              variant="shepard"
              name="Shepard"
              sleeping={stage === 'dry'}
              hopping={reachedIdeal}
              loving={reachedIdeal || stage === 'glowing'}
              onClick={() => {}}
              size={72}
            />
            <PotatoCharacter
              mood={reachedIdeal ? 'radiant' : stage === 'dry' ? 'sleepy' : 'happy'}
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
                hopping={reachedIdeal}
                onClick={() => {}}
                size={62}
              />
              <KittenCharacter
                variant="naya"
                name="Nayan"
                sleeping={stage === 'dry'}
                hopping={reachedIdeal}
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

      {/* Right: Water Controls, Progress, Info Card & Secret Stage Shortcut */}
      <div className="flex flex-col gap-4 lg:col-span-5">
        <section className="kawaii-card rounded-[28px] p-4 sm:p-5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-display text-base font-bold text-[#0369A1]">
              <Droplets className="h-5 w-5 fill-[#38BDF8] text-[#0284C7]" />
              Água de Hoje
            </span>
            <span className="font-display text-xl font-bold text-[#4A2538] tabular-nums">
              {formatLiters(waterMlToday)}
            </span>
          </div>

          {/* Progress bar with Ideal marker */}
          <div className="relative mt-3 h-5 w-full overflow-hidden rounded-full border-2 border-[#BAE6FD] bg-[#F0F9FF]">
            <div
              className="h-full rounded-full transition-all duration-500 ease-out"
              style={{
                width: `${pctPerfect}%`,
                background: reachedPerfect
                  ? 'linear-gradient(90deg, #38BDF8 0%, #2DD4BF 55%, #FFD15C 100%)'
                  : 'linear-gradient(90deg, #7DD3FC 0%, #38BDF8 55%, #2DD4BF 100%)',
              }}
            />
            <span
              className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#0284C7]/70"
              style={{ left: `${idealMarkerPct}%` }}
              title={`Meta Ideal: ${formatLiters(idealMl)}`}
            />
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-[#7A4E64] tabular-nums">
            <span>Meta Ideal: {formatLiters(idealMl)}</span>
            <span>Meta Perfeita: {formatLiters(perfectMl)}</span>
          </div>

          {/* Quick Add Water Buttons */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => onAddWater(250)}
              className="jelly-btn jelly-btn-cream min-h-[46px] rounded-2xl px-2 py-2 text-xs font-bold text-[#0369A1] sm:text-sm"
            >
              +250 ml
            </button>
            <button
              type="button"
              onClick={() => onAddWater(500)}
              className="jelly-btn jelly-btn-cream min-h-[46px] rounded-2xl px-2 py-2 text-xs font-bold text-[#0369A1] sm:text-sm"
            >
              +500 ml
            </button>
            <button
              type="button"
              onClick={() => onAddWater(1000)}
              className="jelly-btn jelly-btn-mint min-h-[46px] rounded-2xl px-2 py-2 text-xs font-bold sm:text-sm"
            >
              +1 L
            </button>
          </div>

          {waterLogsToday.length > 0 && (
            <button
              type="button"
              onClick={onUndoWater}
              className="jelly-btn jelly-btn-cream mt-2.5 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-2xl px-4 py-1.5 text-xs font-bold text-[#7A4E64]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Desfazer último registro (+{formatLiters(waterLogsToday[waterLogsToday.length - 1])})
            </button>
          )}

          {/* Discreet Medical Adjustment Disclaimer */}
          <p className="mt-3 rounded-xl bg-[#F0F9FF] px-3 py-2 text-[11px] font-semibold leading-relaxed text-[#4C6E85]">
            Metas iniciais de referência ({formatLiters(idealMl)} / {formatLiters(perfectMl)}).
            Ajuste livremente conforme sua rotina ou orientação médica.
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
