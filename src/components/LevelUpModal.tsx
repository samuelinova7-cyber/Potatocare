import { Sparkles } from 'lucide-react';
import type { AccessoryDef, AccessoryId } from '../types';
import { PotatoCharacter } from './PotatoCharacter';

interface LevelUpModalProps {
  level: number | null;
  unlockedAccessory: AccessoryDef | null;
  activeAccessories: AccessoryId[];
  onClose: () => void;
}

export function LevelUpModal({
  level,
  unlockedAccessory,
  activeAccessories,
  onClose,
}: LevelUpModalProps) {
  if (level === null) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#4A2538]/45 p-4 backdrop-blur-[3px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Subiu de nível"
    >
      <div
        className="anim-modal-in relative w-full max-w-sm rounded-[30px] border-4 border-[#FFE07D] bg-gradient-to-b from-[#FFFDF2] via-[#FFF4F9] to-white p-6 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-[#FFE9A6] px-4 py-1 font-display text-sm font-bold text-[#8A5A00]">
          <Sparkles className="h-4 w-4 text-[#D98200]" />
          Subiu de Nível!
        </div>

        <h2 className="mt-3 font-display text-3xl font-bold text-[#4A2538] tabular-nums">
          Nível {level}
        </h2>

        <div className="my-2 flex justify-center">
          <PotatoCharacter
            mood="radiant"
            accessories={activeAccessories}
            interactive={false}
            size={156}
          />
        </div>

        {unlockedAccessory ? (
          <div className="rounded-2xl border-2 border-[#FFD2E5] bg-[#FFF0F6] px-4 py-3">
            <p className="font-display text-xs font-bold text-[#C0346A]">
              Novo acessório desbloqueado!
            </p>
            <p className="mt-0.5 font-display text-lg font-bold text-[#4A2538]">
              {unlockedAccessory.name}
            </p>
            <p className="mt-0.5 text-xs font-semibold text-[#7A4E64]">
              {unlockedAccessory.description}
            </p>
          </div>
        ) : (
          <p className="text-sm font-semibold text-[#7A4E64]">
            A Potato, o Shepard, a Naely e o Nayan estão pulando de orgulho da Nicole!
          </p>
        )}

        <button
          type="button"
          onClick={onClose}
          className="jelly-btn jelly-btn-pink mt-5 min-h-[46px] w-full rounded-2xl px-6 py-2.5 text-base font-bold"
        >
          Oba! Continuar
        </button>
      </div>
    </div>
  );
}
