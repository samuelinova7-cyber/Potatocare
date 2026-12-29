import { Check, Clock, RotateCcw, Settings2 } from 'lucide-react';
import type { Medication, XpRules } from '../types';
import { PERIOD_LABELS, POTION_STYLES } from '../utils/gameState';
import { PotionIcon } from './PotionIcon';

interface MedicationListProps {
  medications: Medication[];
  xpRules: XpRules;
  onTakeMedication: (medId: string) => void;
  onUndoMedication: (medId: string) => void;
  onOpenSettings: (tab?: 'meds' | 'xp' | 'profile') => void;
  dateLabel: string;
}

export function MedicationList({
  medications,
  xpRules,
  onTakeMedication,
  onUndoMedication,
  onOpenSettings,
  dateLabel,
}: MedicationListProps) {
  const takenCount = medications.filter((m) => m.takenToday).length;
  const totalCount = medications.length;
  const allDone = totalCount > 0 && takenCount === totalCount;

  return (
    <section className="kawaii-card flex flex-col rounded-[28px] p-4 sm:p-5">
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 border-b border-[#FFE0EE] pb-3">
        <div className="min-w-0">
          <h2 className="font-display text-xl font-bold text-[#4A2538]">
            Poções do Dia
          </h2>
          <p className="mt-0.5 text-xs font-semibold leading-relaxed text-[#7A4E64] capitalize">
            {dateLabel}
            <span aria-hidden="true" className="mx-1.5 text-[#D8A7BE]">
              ·
            </span>
            <span className="tabular-nums normal-case">
              {takenCount} de {totalCount} tomadas
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenSettings('meds')}
          className="jelly-btn jelly-btn-cream inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0"
          aria-label="Editar remédios, horários e XP"
        >
          <Settings2 className="h-4 w-4 text-[#9C6BE3]" />
          Editar
        </button>
      </div>

      {/* Empty state */}
      {medications.length === 0 ? (
        <div className="my-8 flex flex-col items-center justify-center text-center">
          <PotionIcon color="pink" size={52} />
          <p className="mt-3 font-display text-base font-bold text-[#4A2538]">
            Nenhuma poção cadastrada ainda
          </p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#7A4E64]">
            Toque em Editar para adicionar os nomes, horários e doses da Nicole.
          </p>
          <button
            type="button"
            onClick={() => onOpenSettings('meds')}
            className="jelly-btn jelly-btn-lilac mt-4 min-h-[44px] rounded-2xl px-5 py-2 text-sm font-bold"
          >
            Adicionar remédio
          </button>
        </div>
      ) : (
        <div className="mt-3 flex flex-col gap-3">
          {medications.map((med) => {
            const style = POTION_STYLES[med.color];
            return (
              <div
                key={med.id}
                className={`flex flex-col gap-3 rounded-[22px] border-2 p-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                  med.takenToday
                    ? 'border-[#B6EBD4] bg-[#F2FCF8]'
                    : 'border-[#FFE0EE] bg-[#FFF9FB]'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border"
                    style={{
                      backgroundColor: med.takenToday ? '#E4F9EF' : style.softBg,
                      borderColor: med.takenToday ? '#A9EAD0' : style.border,
                    }}
                  >
                    <PotionIcon color={med.color} size={34} taken={med.takenToday} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#7A4E64]">
                      <span>{PERIOD_LABELS[med.period]}</span>
                      <span aria-hidden="true" className="text-[#D8A7BE]">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="h-3 w-3" />
                        {med.time}
                      </span>
                    </div>
                    <h3
                      className={`truncate font-display text-base font-bold ${
                        med.takenToday
                          ? 'text-[#1B7A56] line-through decoration-[#6EE7B7]'
                          : 'text-[#4A2538]'
                      }`}
                    >
                      {med.name}
                    </h3>
                    {med.dosage && (
                      <p className="truncate text-xs font-medium text-[#7A4E64]">
                        {med.takenToday && med.takenAt
                          ? `Tomado às ${med.takenAt}`
                          : med.dosage}
                      </p>
                    )}
                  </div>
                </div>

                {/* Action Button */}
                <div className="flex items-center gap-2 sm:shrink-0">
                  {med.takenToday ? (
                    <>
                      <span className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#DDF7EB] px-4 py-2 font-display text-sm font-bold text-[#1B7A56] whitespace-nowrap sm:flex-none">
                        <Check className="h-4 w-4 stroke-[3]" />
                        Tomado!
                      </span>
                      <button
                        type="button"
                        onClick={() => onUndoMedication(med.id)}
                        className="jelly-btn jelly-btn-cream inline-flex h-[42px] w-[42px] items-center justify-center rounded-2xl text-[#7A4E64]"
                        title="Desfazer marcação"
                        aria-label={`Desfazer ${med.name}`}
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onTakeMedication(med.id)}
                      className="jelly-btn jelly-btn-pink inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-2xl px-5 py-2 text-sm font-bold whitespace-nowrap sm:w-auto"
                    >
                      Tomei!
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Clean wrapped footer reflecting active XP rules */}
      <div className="mt-4 rounded-2xl bg-[#FFF3F8] px-4 py-3 text-xs font-semibold leading-relaxed text-[#7A4E64]">
        {allDone ? (
          <span>
            Dia 100% completo! A Potato ganhou bônus de{' '}
            <strong className="text-[#D9467B] tabular-nums">+{xpRules.dailyBonusXp} XP</strong> e
            manteve a ofensiva!
          </span>
        ) : (
          <span>
            Cada dose dá{' '}
            <strong className="text-[#1B8C62] tabular-nums">+{xpRules.hpPerMed} HP</strong> e{' '}
            <strong className="text-[#D9467B] tabular-nums">+{xpRules.xpPerMed} XP</strong>
            {xpRules.punctualityBonusXp > 0 && (
              <>
                {' '}
                (mais{' '}
                <strong className="text-[#9C6BE3] tabular-nums">
                  +{xpRules.punctualityBonusXp} XP
                </strong>{' '}
                no horário ±{xpRules.punctualityWindowMin}min)
              </>
            )}
            . Ao fechar o dia: bônus de{' '}
            <strong className="text-[#D9467B] tabular-nums">+{xpRules.dailyBonusXp} XP</strong>.
          </span>
        )}
      </div>
    </section>
  );
}
