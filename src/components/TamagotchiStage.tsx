import { useState } from 'react';
import { Gift, Heart, Sparkles } from 'lucide-react';
import type {
  AccessoryId,
  ConfettiPiece,
  FloatingHeart,
  FloatingReward,
  HydrationStage,
  Medication,
} from '../types';
import { PotatoCharacter, type PotatoMood } from './PotatoCharacter';
import { KittenCharacter, type KittenVariant } from './KittenCharacter';
import { PotionIcon } from './PotionIcon';
import { HealingCrossBadge } from './HealingCrossBadge';
import { GuitarButton } from './GuitarButton';
import { GuitarStand } from './GuitarStand';

import roomBackdropImg from '../assets/images/kawaii_cozy_room_backdrop_1798546836917.jpg';

const ROOM_BACKDROP_SRC = roomBackdropImg;

interface TamagotchiStageProps {
  petName: string;
  mood: PotatoMood;
  accessories: AccessoryId[];
  hydrationStage?: HydrationStage;
  nextPendingMed: Medication | null;
  allDoneToday: boolean;
  kittensAwake: boolean;
  shepardLoving: boolean;
  shepardKissing: boolean;
  kissesRemaining: number;
  maxKissesPerDay: number;
  hoppingKitten: KittenVariant | 'all' | null;
  floatingRewards: FloatingReward[];
  floatingHearts: FloatingHeart[];
  confetti: ConfettiPiece[];
  onPetPotato: () => void;
  onPetKitten: (variant: KittenVariant, name: string) => void;
  onQuickPetAll: () => void;
  onShepardKiss: () => void;
  onOpenWardrobe: () => void;
  guitarGiftClaimed: boolean;
  guitarOnStand: boolean;
  miniPlayerOpen: boolean;
  musicPlaying: boolean;
  guitarStrumming: boolean;
  onOpenGift: () => void;
  onToggleMiniPlayer: () => void;
  onStrumGuitar: () => void;
  onToggleGuitarStand: () => void;
  statusMessage: string;
  level: number;
  hp: number;
  maxHp: number;
  overhealGlow: boolean;
}

export function TamagotchiStage({
  petName,
  mood,
  accessories,
  hydrationStage,
  nextPendingMed,
  allDoneToday,
  kittensAwake,
  shepardLoving,
  shepardKissing,
  kissesRemaining,
  maxKissesPerDay,
  hoppingKitten,
  floatingRewards,
  floatingHearts,
  confetti,
  onPetPotato,
  onPetKitten,
  onQuickPetAll,
  onShepardKiss,
  onOpenWardrobe,
  guitarGiftClaimed,
  guitarOnStand,
  miniPlayerOpen,
  musicPlaying,
  guitarStrumming,
  onOpenGift,
  onToggleMiniPlayer,
  onStrumGuitar,
  onToggleGuitarStand,
  statusMessage,
  level,
  hp,
  maxHp,
  overhealGlow,
}: TamagotchiStageProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const kittens: { variant: KittenVariant; name: string; posClass: string }[] = [
    {
      variant: 'shepard',
      name: 'Shepard',
      posClass: 'left-[5%] sm:left-[9%] bottom-[4%] sm:bottom-[6%]',
    },
    {
      variant: 'naely',
      name: 'Naely',
      posClass: 'right-[18%] sm:right-[21%] bottom-[2%] sm:bottom-[4%]',
    },
    {
      variant: 'naya',
      name: 'Nayan',
      posClass: 'right-[2%] sm:right-[5%] bottom-[14%] sm:bottom-[17%]',
    },
  ];

  const isHopping = (v: KittenVariant) => hoppingKitten === 'all' || hoppingKitten === v;

  return (
    <section className="kawaii-card overflow-hidden rounded-[28px] p-3 sm:p-4">
      {/* Dedicated clean status strip ABOVE the scene */}
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-1.5">
        <div className="flex items-center gap-2 text-xs font-bold text-[#4A2538]">
          <span className="font-display text-[#D9467B] tabular-nums">Nível {level}</span>
          <span aria-hidden="true" className="text-[#E0B0C6]">
            ·
          </span>
          <span className="inline-flex items-center gap-1 text-[#1B8C62] tabular-nums">
            <Heart className="h-3.5 w-3.5 fill-[#2EC28B] text-[#2EC28B]" />
            HP {hp}/{maxHp}
          </span>
          {overhealGlow && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#FFE3F0] via-[#FFF6CF] to-[#E3FCEF] px-2 py-0.5 text-[10px] font-bold text-[#9C4A76] shadow-sm">
              <Sparkles className="h-3 w-3 text-[#F5B324]" />
              Brilho Extra!
            </span>
          )}
        </div>

        <span className="text-[11px] font-bold text-[#7A4E64]">
          {shepardKissing
            ? 'Shepard deu um beijinho na Potato!'
            : shepardLoving
              ? 'Shepard está todo feliz pela Potato!'
              : allDoneToday
                ? 'Quartinho em festa!'
                : nextPendingMed
                  ? `Próxima dose: ${nextPendingMed.time}`
                  : 'Tudo em dia!'}
        </span>
      </div>

      {/* Living Room Diorama Viewport */}
      <div
        className="relative aspect-[16/11] w-full overflow-hidden rounded-[22px] border-2 border-[#FFD2E5] sm:aspect-[16/10]"
        style={{
          background:
            'linear-gradient(180deg, #FFF5FA 0%, #FFE6F1 55%, #FCE8DF 100%)',
        }}
      >
        {/* Cozy Generated Bedroom Backdrop */}
        {!imgFailed && (
          <img
            src={ROOM_BACKDROP_SRC}
            alt="Quartinho pastel aconchegante da Potato com janela de nuvens e tapete rosa"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-center opacity-95"
          />
        )}

        {/* Soft sunlight wash */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,250,253,0.08) 0%, rgba(255,244,249,0.04) 58%, rgba(255,232,242,0.2) 100%)',
          }}
        />

        {/* Subtle twinkling window stars */}
        <div className="pointer-events-none absolute top-[12%] left-[18%] anim-twinkle">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="#FFE066">
            <path d="M12 2L14.2 9.2L21.5 11.5L14.2 13.8L12 21L9.8 13.8L2.5 11.5L9.8 9.2L12 2Z" />
          </svg>
        </div>
        <div
          className="pointer-events-none absolute top-[22%] left-[32%] anim-twinkle"
          style={{ animationDelay: '0.9s' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#FF92C2">
            <path d="M12 2L14.2 9.2L21.5 11.5L14.2 13.8L12 21L9.8 13.8L2.5 11.5L9.8 9.2L12 2Z" />
          </svg>
        </div>

        {/* Thought bubble cleanly positioned with breathing room */}
        {nextPendingMed && mood === 'sleepy' && (
          <div className="pointer-events-none absolute top-[7%] left-1/2 z-20 -translate-x-1/2 sm:top-[8%]">
            <div className="anim-bubble-bob relative flex items-center gap-2 rounded-full border-2 border-[#FFC4DC] bg-white/95 px-3.5 py-1.5 shadow-[0_8px_18px_-6px_rgba(173,78,120,0.28)]">
              <PotionIcon color={nextPendingMed.color} size={26} />
              <div className="pr-1 leading-tight">
                <p className="font-display text-[11px] font-bold text-[#4A2538] whitespace-nowrap">
                  Falta a poção!
                </p>
                <p className="text-[10px] font-semibold text-[#7A4E64] tabular-nums whitespace-nowrap">
                  {nextPendingMed.time}
                </p>
              </div>
              <span className="absolute -bottom-2.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full border-2 border-[#FFC4DC] bg-white" />
              <span className="absolute -bottom-4.5 left-[46%] h-2 w-2 rounded-full border-2 border-[#FFC4DC] bg-white" />
            </div>
          </div>
        )}

        {/* All done joyful banner bubble */}
        {allDoneToday && mood !== 'sleepy' && !shepardKissing && (
          <div className="pointer-events-none absolute top-[7%] left-1/2 z-20 -translate-x-1/2">
            <div className="anim-bubble-bob flex items-center gap-1.5 rounded-full border-2 border-[#A9EAD0] bg-white/95 px-3.5 py-1.5 font-display text-xs font-bold text-[#1B825B] shadow-md whitespace-nowrap">
              <Sparkles className="h-3.5 w-3.5 text-[#F5B324]" />
              Todas as poções de hoje tomadas!
            </div>
          </div>
        )}

        {/* Cute mini kiss heart popping between Shepard and Potato */}
        {shepardKissing && (
          <div className="pointer-events-none absolute top-[54%] left-[38%] z-30 anim-kiss-pop-heart">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="#FF5C96">
              <path
                d="M12 21s-7.5-4.7-9.6-9.1C.8 8.4 3 4.8 6.8 4.8c2.1 0 3.7 1.1 5.2 2.9 1.5-1.8 3.1-2.9 5.2-2.9 3.8 0 6 3.6 4.4 7.1C19.5 16.3 12 21 12 21z"
                stroke="#FFF7D6"
                strokeWidth="1.8"
              />
            </svg>
          </div>
        )}

        {/* Star / Heart Confetti Layer */}
        <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
          {confetti.map((piece) => (
            <div
              key={piece.id}
              className="anim-confetti-burst absolute"
              style={
                {
                  left: `${piece.xPercent}%`,
                  top: `${piece.yPercent}%`,
                  '--tx': `${piece.tx}px`,
                  '--ty': `${piece.ty}px`,
                  '--rot': `${piece.rot}deg`,
                } as React.CSSProperties
              }
            >
              {piece.shape === 'star' && (
                <svg width={piece.size} height={piece.size} viewBox="0 0 24 24" fill={piece.color}>
                  <path d="M12 2L14.8 8.7L22 9.4L16.5 14.1L18.2 21.2L12 17.4L5.8 21.2L7.5 14.1L2 9.4L9.2 8.7L12 2Z" />
                </svg>
              )}
              {piece.shape === 'heart' && (
                <svg width={piece.size} height={piece.size} viewBox="0 0 24 24" fill={piece.color}>
                  <path d="M12 21s-7.5-4.7-9.6-9.1C.8 8.4 3 4.8 6.8 4.8c2.1 0 3.7 1.1 5.2 2.9 1.5-1.8 3.1-2.9 5.2-2.9 3.8 0 6 3.6 4.4 7.1C19.5 16.3 12 21 12 21z" />
                </svg>
              )}
              {piece.shape === 'circle' && (
                <span
                  className="block rounded-full"
                  style={{
                    width: piece.size * 0.65,
                    height: piece.size * 0.65,
                    backgroundColor: piece.color,
                  }}
                />
              )}
            </div>
          ))}
        </div>

        {/* Floating Petting, Shepard Love Hearts & Musical Notes */}
        <div className="pointer-events-none absolute inset-0 z-30">
          {floatingHearts.map((h) => (
            <div
              key={h.id}
              className="anim-heart-pet absolute"
              style={
                {
                  left: `${h.xPercent}%`,
                  top: `${h.yPercent}%`,
                  '--drift': `${h.driftPx}px`,
                  '--drift-y': `${h.driftY ?? -68}px`,
                } as React.CSSProperties
              }
            >
              {h.kind === 'note' ? (
                <span
                  className="block font-display font-bold leading-none drop-shadow-[0_2px_4px_rgba(255,255,255,0.95)]"
                  style={{ color: h.color, fontSize: `${h.size + 4}px` }}
                >
                  {h.glyph || '♪'}
                </span>
              ) : (
                <svg width={h.size} height={h.size} viewBox="0 0 24 24" fill={h.color}>
                  <path
                    d="M12 21s-7.5-4.7-9.6-9.1C.8 8.4 3 4.8 6.8 4.8c2.1 0 3.7 1.1 5.2 2.9 1.5-1.8 3.1-2.9 5.2-2.9 3.8 0 6 3.6 4.4 7.1C19.5 16.3 12 21 12 21z"
                    stroke="#FFFFFF"
                    strokeWidth="1.8"
                  />
                </svg>
              )}
            </div>
          ))}
        </div>

        {/* Floating RPG Rewards (+15 HP / +50 XP OR Rainbow Prismatic Kiss +5 HP!) */}
        <div className="pointer-events-none absolute inset-0 z-40">
          {floatingRewards.map((reward) =>
            reward.kind === 'kiss' ? (
              <div
                key={reward.id}
                className="anim-reward-pop absolute top-[34%] flex flex-col items-center"
                style={{ left: `${reward.xPercent}%` }}
              >
                <div className="flex items-center gap-2 rounded-full border-2 border-[#FFE38F] bg-white/95 px-4 py-1.5 shadow-[0_10px_26px_-4px_rgba(255,110,180,0.5)]">
                  <HealingCrossBadge size={24} />
                  <span className="rainbow-hp-text font-display text-xl font-bold tracking-tight whitespace-nowrap tabular-nums">
                    {reward.text}
                  </span>
                </div>
                {reward.subText && (
                  <span className="mt-1 rounded-full bg-gradient-to-r from-[#FF70A6] via-[#B185F0] to-[#F5B324] px-3 py-0.5 font-display text-[11px] font-bold text-white shadow-sm whitespace-nowrap">
                    {reward.subText}
                  </span>
                )}
              </div>
            ) : (
              <div
                key={reward.id}
                className="anim-reward-pop absolute top-[38%] flex flex-col items-center"
                style={{ left: `${reward.xPercent}%` }}
              >
                <div className="flex items-center gap-2 rounded-full border-2 border-white bg-white/95 px-3.5 py-1.5 shadow-[0_10px_22px_-4px_rgba(34,197,94,0.4)]">
                  <HealingCrossBadge size={28} />
                  <span className="font-display text-lg font-bold tracking-tight text-[#16A34A] whitespace-nowrap tabular-nums">
                    {reward.text}
                  </span>
                </div>
                {reward.subText && (
                  <span className="mt-1 rounded-full bg-[#FF699D] px-2.5 py-0.5 font-display text-xs font-bold text-white shadow-sm whitespace-nowrap tabular-nums">
                    {reward.subText}
                  </span>
                )}
              </div>
            )
          )}
        </div>

        {/* Cozy Wooden Guitar Stand in the bedroom (shows empty or holding the guitar!) */}
        {guitarGiftClaimed && (
          <div className="absolute bottom-[19%] left-[21%] z-[9] sm:bottom-[21%] sm:left-[24%]">
            <GuitarStand
              hasGuitarOnStand={guitarOnStand || !accessories.includes('guitar')}
              onClick={onToggleGuitarStand}
            />
          </div>
        )}

        {/* Center Spotlight: Potato */}
        <div className="absolute bottom-[9%] left-1/2 z-10 -translate-x-1/2 sm:bottom-[10%]">
          <PotatoCharacter
            mood={mood}
            accessories={accessories}
            hydrationStage={hydrationStage}
            guitarStrumming={guitarStrumming}
            onStrumGuitar={onStrumGuitar}
            onClick={onPetPotato}
            size={168}
            className="h-[132px] w-[132px] sm:h-[172px] sm:w-[172px]"
          />
        </div>

        {/* Companion Kittens: Shepard, Naely & Nayan */}
        {kittens.map((k) => {
          const isKissMoving = k.variant === 'shepard' && shepardKissing;
          return (
            <div
              key={k.variant}
              className={`absolute ${k.posClass} ${isKissMoving ? 'z-20 anim-shepard-kiss' : 'z-10'}`}
              style={
                isKissMoving
                  ? ({ '--kiss-x': 'clamp(58px, 16vw, 118px)' } as React.CSSProperties)
                  : undefined
              }
            >
              <KittenCharacter
                variant={k.variant}
                name={k.name}
                sleeping={!kittensAwake && !(k.variant === 'shepard' && (shepardLoving || shepardKissing))}
                hopping={!isKissMoving && isHopping(k.variant)}
                loving={k.variant === 'shepard' && (shepardLoving || shepardKissing)}
                onClick={() => onPetKitten(k.variant, k.name)}
                size={k.variant === 'shepard' ? 78 : 70}
              />
            </div>
          );
        })}
      </div>

      {/* Stage Action Bar */}
      <div className="mt-3 flex flex-col items-center justify-between gap-3 px-1 sm:flex-row">
        <div className="min-w-0 text-center sm:text-left">
          <p className="font-display text-base font-bold text-[#4A2538]">
            {petName}, Shepard, Naely e Nayan
          </p>
          <p className="text-xs font-semibold leading-relaxed text-[#7A4E64]">
            {statusMessage}
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center justify-center gap-2 sm:w-auto sm:justify-end">
          {/* Shepard's Gift Drop Button (glowing NOVO badge before claiming!) */}
          <button
            type="button"
            onClick={onOpenGift}
            className={`jelly-btn relative inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 sm:text-sm ${
              guitarGiftClaimed ? 'jelly-btn-cream' : 'jelly-btn-gift anim-music-glow'
            }`}
            aria-label={
              guitarGiftClaimed
                ? 'Rever presentinho do Shepard'
                : 'Abrir novo presentinho do Shepard!'
            }
          >
            <Gift className={`h-4 w-4 ${guitarGiftClaimed ? 'text-[#D9467B]' : 'text-[#4A2538]'}`} />
            <span>Presentinho</span>
            {!guitarGiftClaimed && (
              <span className="absolute -top-2 -right-2 rounded-full border border-white bg-[#FF3B7F] px-1.5 py-0.5 font-display text-[9px] font-bold tracking-wide text-white shadow-sm">
                NOVO
              </span>
            )}
          </button>

          {/* Unlocked Kawaii Acoustic Guitar Mini-Player Button */}
          {guitarGiftClaimed && (
            <GuitarButton
              active={miniPlayerOpen}
              playing={musicPlaying}
              onClick={onToggleMiniPlayer}
            />
          )}

          <button
            type="button"
            onClick={onOpenWardrobe}
            className="jelly-btn jelly-btn-cream inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 sm:text-sm"
          >
            <Sparkles className="h-4 w-4 text-[#F5B324]" />
            Acessórios ({accessories.length})
          </button>

          <button
            type="button"
            onClick={onShepardKiss}
            className="jelly-btn jelly-btn-kiss inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 sm:text-sm"
            aria-label={`Beijo do Shepard (${kissesRemaining} de ${maxKissesPerDay} com bônus de HP hoje)`}
            title={
              kissesRemaining > 0
                ? `Shepard dá um beijinho com HP extra! (${kissesRemaining}/${maxKissesPerDay} hoje)`
                : 'Limite de HP extra atingido hoje, mas ainda ganha beijinho e coração!'
            }
          >
            <Heart className="h-4 w-4 fill-[#FFE38F] text-[#FFE38F]" />
            <span>Beijo</span>
            <span className="rounded-full bg-white/25 px-1.5 py-0.5 text-[11px] font-bold tabular-nums">
              {kissesRemaining}/{maxKissesPerDay}
            </span>
          </button>

          <button
            type="button"
            onClick={onQuickPetAll}
            className="jelly-btn jelly-btn-pink inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 sm:text-sm"
          >
            <Heart className="h-4 w-4 fill-white" />
            Carinho
          </button>
        </div>
      </div>
    </section>
  );
}
