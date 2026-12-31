import { Check, Lock, X } from 'lucide-react';
import type { AccessoryId } from '../types';
import { ACCESSORIES } from '../utils/gameState';
import { PotatoCharacter } from './PotatoCharacter';

interface WardrobeModalProps {
  open: boolean;
  onClose: () => void;
  level: number;
  guitarGiftClaimed: boolean;
  activeAccessories: AccessoryId[];
  onToggleAccessory: (id: AccessoryId) => void;
  onEquipAllUnlocked: () => void;
}

export function WardrobeModal({
  open,
  onClose,
  level,
  guitarGiftClaimed,
  activeAccessories,
  onToggleAccessory,
  onEquipAllUnlocked,
}: WardrobeModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#4A2538]/40 p-0 backdrop-blur-[3px] sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Acessórios da Potato"
    >
      <div
        className="anim-modal-in flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] border-2 border-[#FFD2E5] bg-[#FFF9FB] shadow-2xl sm:rounded-[28px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#FFE0EE] px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#4A2538]">
              Evolução e Acessórios
            </h2>
            <p className="text-xs font-semibold text-[#7A4E64] tabular-nums">
              Nível atual: {level} · Toque para vestir ou tirar
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="jelly-btn jelly-btn-cream inline-flex h-10 w-10 items-center justify-center rounded-2xl text-[#4A2538]"
            aria-label="Fechar acessórios"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Live Preview */}
        <div className="flex flex-col items-center bg-gradient-to-b from-[#FFF0F6] to-[#FFF9FB] px-5 py-4">
          <PotatoCharacter
            mood="happy"
            accessories={activeAccessories}
            interactive={false}
            size={136}
          />
          <button
            type="button"
            onClick={onEquipAllUnlocked}
            className="jelly-btn jelly-btn-lilac mt-2 min-h-[38px] rounded-2xl px-4 py-1.5 text-xs font-bold"
          >
            Usar todos os desbloqueados
          </button>
        </div>

        {/* List */}
        <div className="flex-1 space-y-2.5 overflow-y-auto px-5 pb-5">
          {ACCESSORIES.map((acc) => {
            const unlocked = acc.giftUnlocked
              ? guitarGiftClaimed
              : level >= acc.levelRequired;
            const equipped = activeAccessories.includes(acc.id);

            return (
              <button
                key={acc.id}
                type="button"
                disabled={!unlocked}
                onClick={() => onToggleAccessory(acc.id)}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-colors ${
                  !unlocked
                    ? 'cursor-not-allowed border-[#F0DFE7] bg-[#F7F1F4] opacity-75'
                    : equipped
                      ? 'border-[#FF92BE] bg-[#FFF0F6]'
                      : 'border-[#F2D5E3] bg-white hover:bg-[#FFF7FA]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-bold text-[#4A2538]">
                      {acc.name}
                    </span>
                    <span
                      className={`text-[11px] font-bold tabular-nums ${
                        acc.giftUnlocked ? 'text-[#D9467B]' : 'text-[#9C6BE3]'
                      }`}
                    >
                      {acc.giftUnlocked ? 'Presentinho do Shepard' : `Nível ${acc.levelRequired}`}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#7A4E64]">{acc.description}</p>
                </div>

                <div className="shrink-0">
                  {!unlocked ? (
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#E9DCE2] text-[#7A4E64]">
                      <Lock className="h-4 w-4" />
                    </span>
                  ) : equipped ? (
                    <span className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#FF699D] px-3 font-display text-xs font-bold text-white">
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                      Usando
                    </span>
                  ) : (
                    <span className="inline-flex h-9 items-center rounded-xl border border-[#FFC4DC] bg-white px-3 font-display text-xs font-bold text-[#7A4E64]">
                      Vestir
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
