import {
  Bell,
  Check,
  Clock,
  Crown,
  RotateCcw,
  Settings2,
} from 'lucide-react';
import type { DayHistoryEntry, Medication, XpRules } from '../types';
import { PERIOD_LABELS, POTION_STYLES } from '../utils/gameState';
import { PotionIcon } from './PotionIcon';

interface MedicationListProps {
  medications: Medication[];
  history: DayHistoryEntry[];
  xpRules: XpRules;
  remindersEnabled: boolean;
  onEnableReminders: () => void;
  onTakeMedication: (medId: string) => void;
  onUndoMedication: (medId: string) => void;
  onOpenSettings: (tab?: 'meds' | 'xp' | 'profile') => void;
  dateLabel: string;
}

export function MedicationList({
  medications,
  history,
  xpRules,
  remindersEnabled,
  onEnableReminders,
  onTakeMedication,
  onUndoMedication,
  onOpenSettings,
  dateLabel,
}: MedicationListProps) {
  const takenCount = medications.filter((m) => m.takenToday).length;
  const totalCount = medications.length;
  const pendingCount = Math.max(0, totalCount - takenCount);
  const allDone = totalCount > 0 && takenCount === totalCount;
  const progressPercent = totalCount > 0 ? Math.round((takenCount / totalCount) * 100) : 0;

  return (
    <section className="kawaii-card flex flex-col rounded-[28px] p-4 sm:p-5">
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-xl font-bold text-[#4A2538]">
            Checklist do Dia
          </h2>
          <p className="mt-0.5 text-xs font-semibold leading-relaxed text-[#7A4E64] capitalize">
            {dateLabel}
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

      {/* Prominent Gamified Daily Progress Bar (0/3, 1/3, 2/3, 3/3) */}
      {totalCount > 0 && (
        <div
          className={`mt-3 rounded-2xl border-2 p-3 transition-colors ${
            allDone
              ? 'border-[#F5C542] bg-gradient-to-r from-[#FFF8DC] via-[#FFF4F8] to-[#EEFCF6]'
              : 'border-[#FFE0EE] bg-[#FFF7FA]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-[#4A2538]">
              {allDone ? (
                <>
                  <Crown className="h-4 w-4 fill-[#FFD15C] text-[#C7860A]" />
                  Coroa do dia conquistada!
                </>
              ) : (
                <>
                  {pendingCount === 1
                    ? 'Falta 1 poção para completar o dia!'
                    : `Faltam ${pendingCount} poções para completar o dia!`}
                </>
              )}
            </span>
            <span
              className={`font-display text-sm font-bold tabular-nums whitespace-nowrap ${
                allDone ? 'text-[#1B8C62]' : 'text-[#D9467B]'
              }`}
            >
              {takenCount}/{totalCount}
            </span>
          </div>

          {/* Glowing segmented bar */}
          <div className="mt-2 flex gap-1.5">
            {medications.map((med) => (
              <div
                key={med.id}
                className="h-3 flex-1 overflow-hidden rounded-full bg-[#FFE3EE] transition-all duration-300"
                title={`${med.name}: ${med.takenToday ? 'Tomado' : 'Pendente'}`}
              >
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    med.takenToday
                      ? allDone
                        ? 'w-full bg-gradient-to-r from-[#FFD15C] via-[#4ADE80] to-[#2EC28B]'
                        : 'w-full bg-gradient-to-r from-[#4ADE80] to-[#2EC28B]'
                      : 'w-0'
                  }`}
                />
              </div>
            ))}
          </div>

          <div className="mt-1.5 flex items-center justify-between text-[11px] font-bold text-[#7A4E64]">
            <span className="tabular-nums">{progressPercent}% concluído</span>
            {!remindersEnabled && !allDone && (
              <button
                type="button"
                onClick={onEnableReminders}
                className="inline-flex items-center gap-1 text-[#9C6BE3] hover:underline"
              >
                <Bell className="h-3 w-3" />
                Ativar lembretes
              </button>
            )}
            {remindersEnabled && (
              <span className="inline-flex items-center gap-1 text-[#1B8C62]">
                <Bell className="h-3 w-3" />
                Lembretes ativos
              </span>
            )}
          </div>
        </div>
      )}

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
        <div className="mt-3.5 flex flex-col gap-3">
          {medications.map((med) => {
            const style = POTION_STYLES[med.color];
            return (
              <div
                key={med.id}
                className={`flex flex-col gap-3 rounded-[22px] border-2 p-3.5 transition-all duration-200 ${
                  med.takenToday
                    ? 'border-[#6CD4A8] bg-gradient-to-r from-[#F0FDF7] via-[#F7FEF9] to-[#FFFDF0] shadow-[0_4px_0_0_rgba(116,216,174,0.38)]'
                    : 'border-[#FFD2E5] bg-[#FFF9FB] shadow-[0_4px_0_0_rgba(255,214,231,0.5)]'
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Unmistakable Big Round Sim/Não Checkbox */}
                  <button
                    type="button"
                    onClick={() =>
                      med.takenToday
                        ? onUndoMedication(med.id)
                        : onTakeMedication(med.id)
                    }
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[3px] transition-all duration-150 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#A77BE8]/60 ${
                      med.takenToday
                        ? 'border-[#1B9E6E] bg-gradient-to-b from-[#4ADE80] to-[#22C55E] text-white shadow-[0_3px_0_0_#15803D]'
                        : 'border-dashed border-[#FF85B1] bg-white text-[#FF85B1] hover:scale-105 hover:border-solid hover:bg-[#FFF0F6]'
                    }`}
                    aria-label={
                      med.takenToday
                        ? `Desmarcar ${med.name}`
                        : `Marcar ${med.name} como tomado`
                    }
                    title={med.takenToday ? 'Tomado! Toque para desfazer' : 'Toque para marcar como tomado'}
                  >
                    {med.takenToday ? (
                      <Check className="h-6 w-6 stroke-[3.5]" />
                    ) : (
                      <PotionIcon color={med.color} size={28} />
                    )}
                  </button>

                  {/* Mission Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-bold text-[#7A4E64]">
                      <span>{PERIOD_LABELS[med.period]}</span>
                      <span aria-hidden="true" className="text-[#D8A7BE]">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="h-3 w-3" />
                        {med.time}
                      </span>
                      <span aria-hidden="true" className="text-[#D8A7BE]">
                        ·
                      </span>
                      <span
                        className={
                          med.takenToday ? 'text-[#15803D]' : 'text-[#C04A76]'
                        }
                      >
                        {med.takenToday ? 'Tomado!' : 'Pendente'}
                      </span>
                    </div>

                    <h3
                      className={`truncate font-display text-base font-bold ${
                        med.takenToday
                          ? 'text-[#166534] line-through decoration-[#6EE7B7]'
                          : 'text-[#4A2538]'
                      }`}
                    >
                      {med.name}
                    </h3>

                    <p className="truncate text-xs font-medium text-[#7A4E64]">
                      {med.takenToday && med.takenAt
                        ? `Registrado às ${med.takenAt}`
                        : med.dosage || style.label}
                    </p>
                  </div>
                </div>

                {/* Action Row */}
                <div className="flex items-center justify-end gap-2">
                  {med.takenToday ? (
                    <>
                      <span className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#DCFCE7] px-3.5 py-1.5 font-display text-xs font-bold text-[#166534] whitespace-nowrap">
                        <Check className="h-4 w-4 stroke-[3]" />
                        Tomado! +{xpRules.hpPerMed} HP
                      </span>
                      <button
                        type="button"
                        onClick={() => onUndoMedication(med.id)}
                        className="jelly-btn jelly-btn-cream inline-flex min-h-[38px] items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold text-[#7A4E64] whitespace-nowrap shrink-0"
                        title="Desfazer marcação"
                        aria-label={`Desfazer ${med.name}`}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Desfazer
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onTakeMedication(med.id)}
                      className="jelly-btn jelly-btn-pink inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-2xl px-5 py-2 text-sm font-bold whitespace-nowrap"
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

      {/* Recent Days History Strip */}
      {history.length > 0 && (
        <div className="mt-4 border-t border-[#FFE4F0] pt-3">
          <p className="text-[11px] font-bold text-[#7A4E64]">
            Últimos dias registrados
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {history.slice(0, 7).map((entry) => {
              const [, mm, dd] = entry.date.split('-');
              return (
                <div
                  key={entry.date}
                  className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-bold tabular-nums ${
                    entry.completedAll
                      ? 'bg-[#FEF3C7] text-[#92400E]'
                      : 'bg-[#F6EDF2] text-[#7A4E64]'
                  }`}
                  title={`${dd}/${mm}: ${entry.takenCount}/${entry.totalCount}`}
                >
                  {entry.completedAll && <Crown className="h-3 w-3 fill-[#F5B324] text-[#C7860A]" />}
                  <span>
                    {dd}/{mm}
                  </span>
                  <span>
                    ({entry.takenCount}/{entry.totalCount})
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Wrapped XP rules summary */}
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
