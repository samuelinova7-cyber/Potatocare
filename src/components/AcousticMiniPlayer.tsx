import { Moon, Music2, Pause, Play, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import type { MusicMode } from '../types';

interface AcousticMiniPlayerProps {
  open: boolean;
  playing: boolean;
  musicMode: MusicMode;
  musicVolume: number; // 0..1
  onTogglePlay: () => void;
  onChangeMode: (mode: MusicMode) => void;
  onChangeVolume: (vol: number) => void;
  onStrumSample: () => void;
  guitarOnStand?: boolean;
  onToggleGuitarStand?: () => void;
  onClose: () => void;
}

const MODES: { id: MusicMode; label: string; desc: string; icon: 'guitar' | 'box' | 'moon' }[] = [
  { id: 'acoustic', label: 'Acústica', desc: 'Violãozinho quente', icon: 'guitar' },
  { id: 'cozy', label: 'Fofinha', desc: 'Caixinha de música', icon: 'box' },
  { id: 'lullaby', label: 'Dormir', desc: 'Bem lenta e suave', icon: 'moon' },
];

export function AcousticMiniPlayer({
  open,
  playing,
  musicMode,
  musicVolume,
  onTogglePlay,
  onChangeMode,
  onChangeVolume,
  onStrumSample,
  guitarOnStand = false,
  onToggleGuitarStand,
  onClose,
}: AcousticMiniPlayerProps) {
  if (!open) return null;

  const volPercent = Math.round(musicVolume * 100);

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 flex justify-center p-3 sm:p-5 pointer-events-none"
      role="region"
      aria-label="Mini-player acústico do violãozinho"
    >
      <div className="anim-modal-in pointer-events-auto relative w-full max-w-md overflow-hidden rounded-[26px] border-2 border-[#F4C293] bg-[#FFFBF7]/98 p-4 shadow-[0_18px_46px_-10px_rgba(120,55,35,0.34)] backdrop-blur-md">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-[#F4C293] bg-gradient-to-br from-[#FFE8CC] to-[#FFD6E7] shadow-sm">
              <Music2 className="h-5 w-5 text-[#A44A2B]" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-[#4A2538]">
                Violãozinho da Potato
              </p>
              <p className="truncate text-[11px] font-semibold text-[#7A4E64]">
                {playing
                  ? musicMode === 'acoustic'
                    ? 'Dedilhado acústico quentinho...'
                    : musicMode === 'lullaby'
                      ? 'Modo dormir: lenta e calminha...'
                      : 'Caixinha de música fofinha...'
                  : 'Pausado · toque para ouvir'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="jelly-btn jelly-btn-cream inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[#4A2538]"
            aria-label="Fechar mini-player"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Selector */}
        <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-2xl border border-[#F6DEC7] bg-[#FFF4E8] p-1">
          {MODES.map((m) => {
            const selected = musicMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                data-music-btn="true"
                onClick={() => onChangeMode(m.id)}
                className={`flex min-h-[42px] flex-col items-center justify-center rounded-xl px-2 py-1.5 text-center transition-all ${
                  selected
                    ? m.id === 'lullaby'
                      ? 'bg-gradient-to-b from-[#B185F0] to-[#8F5CE0] text-white shadow-sm'
                      : m.id === 'acoustic'
                        ? 'bg-gradient-to-b from-[#F59E6C] to-[#E27646] text-white shadow-sm'
                        : 'bg-gradient-to-b from-[#FF82B0] to-[#FF5C96] text-white shadow-sm'
                    : 'text-[#6A4557] hover:bg-white/70'
                }`}
              >
                <span className="inline-flex items-center gap-1 font-display text-xs font-bold leading-none">
                  {m.icon === 'moon' && <Moon className="h-3 w-3" />}
                  {m.icon === 'box' && <Sparkles className="h-3 w-3" />}
                  {m.icon === 'guitar' && <Music2 className="h-3 w-3" />}
                  {m.label}
                </span>
                <span
                  className={`mt-0.5 text-[9px] font-semibold leading-none ${
                    selected ? 'text-white/90' : 'text-[#8C6678]'
                  }`}
                >
                  {m.desc}
                </span>
              </button>
            );
          })}
        </div>

        {/* Controls: Play/Pause, Strum, Soft Volume Slider */}
        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            data-music-btn="true"
            onClick={onTogglePlay}
            className="jelly-btn jelly-btn-guitar inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-2xl px-4 py-2 font-display text-xs font-bold whitespace-nowrap"
          >
            {playing ? (
              <>
                <Pause className="h-4 w-4 fill-[#4A2538]" />
                Pausar
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-[#4A2538]" />
                Tocar
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onStrumSample}
            className="jelly-btn jelly-btn-cream inline-flex min-h-[42px] items-center justify-center gap-1 rounded-2xl px-3.5 py-2 font-display text-xs font-bold whitespace-nowrap"
          >
            ♪ Acorde
          </button>

          {onToggleGuitarStand && (
            <button
              type="button"
              onClick={onToggleGuitarStand}
              className="jelly-btn jelly-btn-cream inline-flex min-h-[42px] items-center justify-center gap-1 rounded-2xl px-3 py-2 font-display text-xs font-bold whitespace-nowrap text-[#7A4E64]"
            >
              {guitarOnStand ? 'Pegar violão' : 'Guardar no suporte'}
            </button>
          )}

          <label className="flex min-w-[120px] flex-1 items-center gap-2 rounded-2xl border border-[#F5DEC8] bg-white px-3 py-2">
            {volPercent <= 10 ? (
              <VolumeX className="h-4 w-4 shrink-0 text-[#A88272]" />
            ) : (
              <Volume2 className="h-4 w-4 shrink-0 text-[#C97744]" />
            )}
            <input
              type="range"
              min={5}
              max={100}
              step={1}
              value={volPercent}
              onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
              aria-label="Volume suave da música"
              className="h-2 w-full cursor-pointer accent-[#E27646]"
            />
            <span className="w-8 text-right text-[11px] font-bold text-[#7A4E64] tabular-nums">
              {volPercent}%
            </span>
          </label>
        </div>

        <p className="mt-2 text-center text-[10px] font-semibold text-[#8E6B5E]">
          O volume abaixa sozinho no “Tomei!”, no beijo do Shepard e no Level Up.
        </p>
      </div>
    </div>
  );
}
