import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bell,
  BellOff,
  CalendarClock,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { Medication, PeriodKey, PotionColor, XpRules } from '../types';
import {
  DEFAULT_XP_RULES,
  PERIOD_LABELS,
  POTION_STYLES,
  inferPeriodFromTime,
} from '../utils/gameState';
import { PotionIcon } from './PotionIcon';

export type SettingsTab = 'meds' | 'xp' | 'profile';

interface SettingsModalProps {
  open: boolean;
  initialTab?: SettingsTab;
  onClose: () => void;
  playerName: string;
  petName: string;
  soundEnabled: boolean;
  remindersEnabled: boolean;
  notificationPermission: 'granted' | 'denied' | 'default' | 'unsupported';
  medications: Medication[];
  xpRules: XpRules;
  onSaveProfile: (playerName: string, petName: string) => void;
  onSaveXpRules: (rules: XpRules) => void;
  onToggleSound: () => void;
  onToggleReminders: () => void;
  onTestNotification: () => void;
  onAddMedication: (med: Omit<Medication, 'id' | 'takenToday' | 'takenAt'>) => void;
  onUpdateMedication: (medId: string, patch: Partial<Medication>) => void;
  onMoveMedication: (medId: string, direction: 'up' | 'down') => void;
  onDeleteMedication: (medId: string) => void;
  onSimulateNewDay: () => void;
  onTestLevelUp: () => void;
  onOpenSecretStage: () => void;
  onRestoreDefaults: () => void;
}

const COLOR_OPTIONS: PotionColor[] = ['pink', 'lilac', 'mint', 'peach', 'sky'];
const PERIOD_OPTIONS: PeriodKey[] = ['manha', 'tarde', 'noite'];

export function SettingsModal({
  open,
  initialTab = 'meds',
  onClose,
  playerName,
  petName,
  soundEnabled,
  remindersEnabled,
  notificationPermission,
  medications,
  xpRules,
  onSaveProfile,
  onSaveXpRules,
  onToggleSound,
  onToggleReminders,
  onTestNotification,
  onAddMedication,
  onUpdateMedication,
  onMoveMedication,
  onDeleteMedication,
  onSimulateNewDay,
  onTestLevelUp,
  onOpenSecretStage,
  onRestoreDefaults,
}: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab);
  const [nameInput, setNameInput] = useState(playerName);
  const [petInput, setPetInput] = useState(petName);

  const [newName, setNewName] = useState('');
  const [newTime, setNewTime] = useState('12:00');
  const [newPeriod, setNewPeriod] = useState<PeriodKey>('tarde');
  const [newDosage, setNewDosage] = useState('1 comprimido');
  const [newColor, setNewColor] = useState<PotionColor>('peach');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      setNameInput(playerName);
      setPetInput(petName);
    }
  }, [open, initialTab, playerName, petName]);

  if (!open) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) {
      setFormError('Escreva o nome do remédio ou vitamina.');
      return;
    }
    onAddMedication({
      name: trimmed,
      time: newTime,
      period: newPeriod,
      dosage: newDosage.trim() || '1 dose',
      color: newColor,
    });
    setNewName('');
    setNewDosage('1 comprimido');
    setFormError('');
  };

  const handleProfileBlur = () => {
    const cleanPlayer = nameInput.trim() || 'Nicole';
    const cleanPet = petInput.trim() || 'Potato';
    setNameInput(cleanPlayer);
    setPetInput(cleanPet);
    onSaveProfile(cleanPlayer, cleanPet);
  };

  const updateRule = (key: keyof XpRules, raw: string, min = 0) => {
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) return;
    onSaveXpRules({
      ...xpRules,
      [key]: Math.max(min, Math.round(parsed)),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#4A2538]/40 p-0 backdrop-blur-[3px] sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Editar remédios, regras de XP e configurações"
    >
      <div
        className="anim-modal-in flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] border-2 border-[#FFD2E5] bg-[#FFF9FB] shadow-2xl sm:rounded-[28px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#FFE0EE] px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#4A2538]">
              Editar Potato Care
            </h2>
            <p className="text-xs font-semibold text-[#7A4E64]">
              Organize poções, ajuste as regras de XP e personalize seu quartinho.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="jelly-btn jelly-btn-cream inline-flex h-10 w-10 items-center justify-center rounded-2xl text-[#4A2538]"
            aria-label="Fechar configurações"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Clean Segmented Tabs */}
        <div className="flex gap-1.5 border-b border-[#FFE0EE] bg-[#FFF3F8] px-5 py-2.5">
          {[
            { id: 'meds' as const, label: 'Remédios' },
            { id: 'xp' as const, label: 'Regras de XP' },
            { id: 'profile' as const, label: 'Perfil e Testes' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[38px] flex-1 rounded-xl px-3 font-display text-xs font-bold transition-colors whitespace-nowrap sm:flex-none sm:px-4 ${
                activeTab === tab.id
                  ? 'bg-white text-[#D9467B] shadow-sm ring-2 ring-[#FFC2DC]'
                  : 'text-[#7A4E64] hover:bg-white/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {activeTab === 'meds' && (
            <>
              <div>
                <h3 className="font-display text-sm font-bold text-[#4A2538]">
                  Poções cadastradas ({medications.length})
                </h3>
                <p className="mt-0.5 text-xs text-[#7A4E64]">
                  Use as setinhas para reordenar ou edite qualquer campo diretamente.
                </p>

                <div className="mt-3 space-y-2.5">
                  {medications.map((med, idx) => (
                    <div
                      key={med.id}
                      className="rounded-2xl border border-[#FFE0EE] bg-white p-3"
                    >
                      <div className="flex items-start gap-2.5">
                        {/* Reorder buttons */}
                        <div className="flex flex-col gap-1 pt-0.5">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => onMoveMedication(med.id, 'up')}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#F2CEE0] bg-[#FFF9FB] text-[#7A4E64] hover:bg-[#FFEAF3] disabled:opacity-35"
                            aria-label={`Mover ${med.name} para cima`}
                            title="Subir"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === medications.length - 1}
                            onClick={() => onMoveMedication(med.id, 'down')}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#F2CEE0] bg-[#FFF9FB] text-[#7A4E64] hover:bg-[#FFEAF3] disabled:opacity-35"
                            aria-label={`Mover ${med.name} para baixo`}
                            title="Descer"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="pt-1">
                          <PotionIcon color={med.color} size={30} />
                        </div>

                        <div className="grid flex-1 gap-2 sm:grid-cols-3">
                          <input
                            type="text"
                            value={med.name}
                            onChange={(e) =>
                              onUpdateMedication(med.id, { name: e.target.value })
                            }
                            aria-label="Nome do remédio"
                            className="rounded-xl border border-[#F2CEE0] bg-[#FFF9FB] px-2.5 py-1.5 text-sm font-bold text-[#4A2538] outline-none focus:border-[#FF70A6] sm:col-span-2"
                          />
                          <input
                            type="time"
                            value={med.time}
                            onChange={(e) =>
                              onUpdateMedication(med.id, {
                                time: e.target.value,
                                period: inferPeriodFromTime(e.target.value),
                              })
                            }
                            aria-label="Horário"
                            className="rounded-xl border border-[#F2CEE0] bg-[#FFF9FB] px-2.5 py-1.5 text-sm font-bold text-[#4A2538] tabular-nums outline-none focus:border-[#FF70A6]"
                          />
                          <input
                            type="text"
                            value={med.dosage}
                            onChange={(e) =>
                              onUpdateMedication(med.id, { dosage: e.target.value })
                            }
                            placeholder="Dose / observação"
                            aria-label="Observação ou dose"
                            className="rounded-xl border border-[#F2CEE0] bg-[#FFF9FB] px-2.5 py-1.5 text-xs font-semibold text-[#7A4E64] outline-none focus:border-[#FF70A6] sm:col-span-2"
                          />
                          <select
                            value={med.period}
                            onChange={(e) =>
                              onUpdateMedication(med.id, {
                                period: e.target.value as PeriodKey,
                              })
                            }
                            aria-label="Período"
                            className="rounded-xl border border-[#F2CEE0] bg-[#FFF9FB] px-2 py-1.5 text-xs font-bold text-[#4A2538] outline-none focus:border-[#FF70A6]"
                          >
                            {PERIOD_OPTIONS.map((p) => (
                              <option key={p} value={p}>
                                {PERIOD_LABELS[p]}
                              </option>
                            ))}
                          </select>

                          <div className="flex items-center justify-between gap-2 sm:col-span-3">
                            <div className="flex items-center gap-1.5">
                              {COLOR_OPTIONS.map((c) => (
                                <button
                                  key={c}
                                  type="button"
                                  onClick={() => onUpdateMedication(med.id, { color: c })}
                                  className={`h-5 w-5 rounded-full border-2 transition-transform ${
                                    med.color === c
                                      ? 'scale-110 border-[#4A2538]'
                                      : 'border-white'
                                  }`}
                                  style={{ backgroundColor: POTION_STYLES[c].bottle }}
                                  aria-label={`Cor ${POTION_STYLES[c].label}`}
                                />
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={() => onDeleteMedication(med.id)}
                              className="inline-flex h-8 items-center gap-1 rounded-xl px-2.5 text-xs font-bold text-[#BA4E72] hover:bg-[#FFE8F0]"
                              aria-label={`Remover ${med.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Remover
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add new medication */}
              <form
                onSubmit={handleAdd}
                className="rounded-2xl border-2 border-dashed border-[#F7BCD6] bg-[#FFF3F8] p-4"
              >
                <h3 className="font-display text-sm font-bold text-[#4A2538]">
                  Adicionar novo remédio
                </h3>
                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                  <input
                    type="text"
                    placeholder="Ex.: Vitamina D"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="rounded-xl border-2 border-[#F2CEE0] bg-white px-3 py-2 text-sm font-bold text-[#4A2538] outline-none focus:border-[#FF70A6] sm:col-span-2"
                  />
                  <input
                    type="time"
                    value={newTime}
                    onChange={(e) => {
                      setNewTime(e.target.value);
                      setNewPeriod(inferPeriodFromTime(e.target.value));
                    }}
                    className="rounded-xl border-2 border-[#F2CEE0] bg-white px-3 py-2 text-sm font-bold text-[#4A2538] tabular-nums outline-none focus:border-[#FF70A6]"
                  />
                  <input
                    type="text"
                    placeholder="Dose ou lembrete (ex.: 1 cápsula)"
                    value={newDosage}
                    onChange={(e) => setNewDosage(e.target.value)}
                    className="rounded-xl border-2 border-[#F2CEE0] bg-white px-3 py-2 text-xs font-semibold text-[#7A4E64] outline-none focus:border-[#FF70A6] sm:col-span-2"
                  />
                  <select
                    value={newPeriod}
                    onChange={(e) => setNewPeriod(e.target.value as PeriodKey)}
                    className="rounded-xl border-2 border-[#F2CEE0] bg-white px-2.5 py-2 text-xs font-bold text-[#4A2538] outline-none focus:border-[#FF70A6]"
                  >
                    {PERIOD_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        {PERIOD_LABELS[p]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    {COLOR_OPTIONS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setNewColor(c)}
                        className={`h-6 w-6 rounded-full border-2 transition-transform ${
                          newColor === c ? 'scale-110 border-[#4A2538]' : 'border-white'
                        }`}
                        style={{ backgroundColor: POTION_STYLES[c].bottle }}
                        aria-label={`Escolher cor ${POTION_STYLES[c].label}`}
                      />
                    ))}
                  </div>

                  <button
                    type="submit"
                    className="jelly-btn jelly-btn-pink inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-2xl px-4 py-2 text-sm font-bold"
                  >
                    <Plus className="h-4 w-4 stroke-[3]" />
                    Adicionar poção
                  </button>
                </div>
                {formError && (
                  <p className="mt-2 text-xs font-bold text-[#C93065]">{formError}</p>
                )}
              </form>
            </>
          )}

          {activeTab === 'xp' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#FFE0EE] bg-white p-4">
                <h3 className="font-display text-sm font-bold text-[#4A2538]">
                  Valores de XP e Saúde (HP)
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-[#7A4E64]">
                  As alterações são salvas automaticamente no navegador e já valem para as
                  próximas doses.
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <label className="block text-xs font-bold text-[#7A4E64]">
                    XP base por dose tomada
                    <input
                      type="number"
                      min={5}
                      max={500}
                      value={xpRules.xpPerMed}
                      onChange={(e) => updateRule('xpPerMed', e.target.value, 5)}
                      className="mt-1 w-full rounded-xl border-2 border-[#F2CEE0] bg-[#FFF9FB] px-3 py-2 text-sm font-bold text-[#4A2538] tabular-nums outline-none focus:border-[#FF70A6]"
                    />
                  </label>

                  <label className="block text-xs font-bold text-[#7A4E64]">
                    HP de cura por dose
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={xpRules.hpPerMed}
                      onChange={(e) => updateRule('hpPerMed', e.target.value, 1)}
                      className="mt-1 w-full rounded-xl border-2 border-[#F2CEE0] bg-[#FFF9FB] px-3 py-2 text-sm font-bold text-[#1B8C62] tabular-nums outline-none focus:border-[#2EC28B]"
                    />
                  </label>

                  <label className="block text-xs font-bold text-[#7A4E64]">
                    Bônus de pontualidade (XP)
                    <input
                      type="number"
                      min={0}
                      max={200}
                      value={xpRules.punctualityBonusXp}
                      onChange={(e) => updateRule('punctualityBonusXp', e.target.value, 0)}
                      className="mt-1 w-full rounded-xl border-2 border-[#F2CEE0] bg-[#FFF9FB] px-3 py-2 text-sm font-bold text-[#7F51C4] tabular-nums outline-none focus:border-[#A77BE8]"
                    />
                  </label>

                  <label className="block text-xs font-bold text-[#7A4E64]">
                    Janela de pontualidade (± minutos)
                    <input
                      type="number"
                      min={5}
                      max={180}
                      value={xpRules.punctualityWindowMin}
                      onChange={(e) => updateRule('punctualityWindowMin', e.target.value, 5)}
                      className="mt-1 w-full rounded-xl border-2 border-[#F2CEE0] bg-[#FFF9FB] px-3 py-2 text-sm font-bold text-[#4A2538] tabular-nums outline-none focus:border-[#A77BE8]"
                    />
                  </label>

                  <label className="block text-xs font-bold text-[#7A4E64]">
                    Bônus ao completar 100% do dia (XP)
                    <input
                      type="number"
                      min={0}
                      max={500}
                      value={xpRules.dailyBonusXp}
                      onChange={(e) => updateRule('dailyBonusXp', e.target.value, 0)}
                      className="mt-1 w-full rounded-xl border-2 border-[#F2CEE0] bg-[#FFF9FB] px-3 py-2 text-sm font-bold text-[#D9467B] tabular-nums outline-none focus:border-[#FF70A6]"
                    />
                  </label>

                  <label className="block text-xs font-bold text-[#7A4E64]">
                    HP extra por beijo do Shepard
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={xpRules.kissHpBonus}
                      onChange={(e) => updateRule('kissHpBonus', e.target.value, 0)}
                      className="mt-1 w-full rounded-xl border-2 border-[#F2CEE0] bg-[#FFF9FB] px-3 py-2 text-sm font-bold text-[#D9467B] tabular-nums outline-none focus:border-[#FF70A6]"
                    />
                  </label>

                  <label className="block text-xs font-bold text-[#7A4E64]">
                    Limite de beijos com HP/dia
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={xpRules.maxKissesPerDay}
                      onChange={(e) => updateRule('maxKissesPerDay', e.target.value, 1)}
                      className="mt-1 w-full rounded-xl border-2 border-[#F2CEE0] bg-[#FFF9FB] px-3 py-2 text-sm font-bold text-[#4A2538] tabular-nums outline-none focus:border-[#F5B324]"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="block text-xs font-bold text-[#7A4E64]">
                      Meta Nível 1
                      <input
                        type="number"
                        min={20}
                        max={1000}
                        value={xpRules.xpPerLevelBase}
                        onChange={(e) => updateRule('xpPerLevelBase', e.target.value, 20)}
                        className="mt-1 w-full rounded-xl border-2 border-[#F2CEE0] bg-[#FFF9FB] px-3 py-2 text-sm font-bold text-[#4A2538] tabular-nums outline-none focus:border-[#F5B324]"
                      />
                    </label>
                    <label className="block text-xs font-bold text-[#7A4E64]">
                      +XP / nível
                      <input
                        type="number"
                        min={0}
                        max={500}
                        value={xpRules.xpPerLevelStep}
                        onChange={(e) => updateRule('xpPerLevelStep', e.target.value, 0)}
                        className="mt-1 w-full rounded-xl border-2 border-[#F2CEE0] bg-[#FFF9FB] px-3 py-2 text-sm font-bold text-[#4A2538] tabular-nums outline-none focus:border-[#F5B324]"
                      />
                    </label>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFF3F8] px-3.5 py-2.5 text-xs font-semibold text-[#7A4E64]">
                  <span className="tabular-nums">
                    Curva: Nív. 2 = {xpRules.xpPerLevelBase} XP · Nív. 3 ={' '}
                    {xpRules.xpPerLevelBase + xpRules.xpPerLevelStep} XP · Nív. 4 ={' '}
                    {xpRules.xpPerLevelBase + xpRules.xpPerLevelStep * 2} XP
                  </span>
                  <button
                    type="button"
                    onClick={() => onSaveXpRules({ ...DEFAULT_XP_RULES })}
                    className="font-bold text-[#D9467B] underline-offset-2 hover:underline"
                  >
                    Restaurar padrão
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-[#BAE6FD] bg-white p-4">
                <h3 className="font-display text-sm font-bold text-[#0C4A6E]">
                  Metas de Hidratação (ml por dia)
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-[#7A4E64]">
                  Defina sua meta diária de água para fazer a Potato brilhar e evoluir na aba de Hidratação.
                </p>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <label className="block text-xs font-bold text-[#0369A1]">
                    Meta Ideal (ml)
                    <input
                      type="number"
                      min={500}
                      max={10000}
                      step={250}
                      value={xpRules.waterIdealMl}
                      onChange={(e) => updateRule('waterIdealMl', e.target.value, 500)}
                      className="mt-1 w-full rounded-xl border-2 border-[#BAE6FD] bg-[#F0F9FF] px-3 py-2 text-sm font-bold text-[#0C4A6E] tabular-nums outline-none focus:border-[#0EA5E9]"
                    />
                  </label>

                  <label className="block text-xs font-bold text-[#0F766E]">
                    Meta Perfeita (ml)
                    <input
                      type="number"
                      min={500}
                      max={12000}
                      step={250}
                      value={xpRules.waterPerfectMl}
                      onChange={(e) => updateRule('waterPerfectMl', e.target.value, 500)}
                      className="mt-1 w-full rounded-xl border-2 border-[#99F6E4] bg-[#F0FDFA] px-3 py-2 text-sm font-bold text-[#0F766E] tabular-nums outline-none focus:border-[#14B8A6]"
                    />
                  </label>
                </div>

                <p className="mt-2.5 text-[11px] font-semibold text-[#64748B]">
                  Aviso discreto: ajuste essas metas conforme orientação médica e suas necessidades diárias.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-4">
              <div className="grid gap-3 rounded-2xl border border-[#FFE0EE] bg-white p-4 sm:grid-cols-2">
                <label className="block text-xs font-bold text-[#7A4E64]">
                  Nome dela
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    onBlur={handleProfileBlur}
                    className="mt-1 w-full rounded-xl border-2 border-[#F6CFE0] bg-[#FFF9FB] px-3 py-2 text-sm font-bold text-[#4A2538] outline-none focus:border-[#FF70A6]"
                  />
                </label>
                <label className="block text-xs font-bold text-[#7A4E64]">
                  Nome da mascote
                  <input
                    type="text"
                    value={petInput}
                    onChange={(e) => setPetInput(e.target.value)}
                    onBlur={handleProfileBlur}
                    className="mt-1 w-full rounded-xl border-2 border-[#F6CFE0] bg-[#FFF9FB] px-3 py-2 text-sm font-bold text-[#4A2538] outline-none focus:border-[#FF70A6]"
                  />
                </label>

                <div className="flex items-center justify-between pt-1 sm:col-span-2">
                  <span className="text-sm font-bold text-[#4A2538]">
                    Sons mágicos (bolha, poção, miau e fanfarra)
                  </span>
                  <button
                    type="button"
                    onClick={onToggleSound}
                    className={`jelly-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold ${
                      soundEnabled ? 'jelly-btn-mint' : 'jelly-btn-cream'
                    }`}
                  >
                    {soundEnabled ? (
                      <>
                        <Volume2 className="h-4 w-4" />
                        Ligado
                      </>
                    ) : (
                      <>
                        <VolumeX className="h-4 w-4" />
                        Mudo
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#FFE4F0] pt-3 sm:col-span-2">
                  <div className="min-w-0">
                    <span className="block text-sm font-bold text-[#4A2538]">
                      Lembretes carinhosos (notificações)
                    </span>
                    <span className="text-[11px] font-semibold text-[#7A4E64]">
                      {notificationPermission === 'denied'
                        ? 'Permissão bloqueada no navegador. Libere nas configurações do site.'
                        : notificationPermission === 'unsupported'
                          ? 'Este navegador não suporta notificações.'
                          : 'Avisa nos horários exatos enquanto o app estiver aberto ou instalado.'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onToggleReminders}
                      disabled={notificationPermission === 'unsupported'}
                      className={`jelly-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold disabled:opacity-50 ${
                        remindersEnabled && notificationPermission === 'granted'
                          ? 'jelly-btn-mint'
                          : 'jelly-btn-cream'
                      }`}
                    >
                      {remindersEnabled && notificationPermission === 'granted' ? (
                        <>
                          <Bell className="h-4 w-4" />
                          Ativos
                        </>
                      ) : (
                        <>
                          <BellOff className="h-4 w-4" />
                          Ativar
                        </>
                      )}
                    </button>
                    {notificationPermission === 'granted' && (
                      <button
                        type="button"
                        onClick={onTestNotification}
                        className="jelly-btn jelly-btn-lilac inline-flex min-h-[38px] items-center rounded-xl px-3 py-1.5 text-xs font-bold whitespace-nowrap"
                      >
                        Testar aviso
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#EFE0E8] bg-white p-4">
                <h3 className="font-display text-sm font-bold text-[#4A2538]">
                  Atalhos de teste rápido
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-[#7A4E64]">
                  Teste o reset diário automático, a reação do Shepard e a fanfarra de nível.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onSimulateNewDay}
                    className="jelly-btn jelly-btn-cream inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold"
                  >
                    <CalendarClock className="h-3.5 w-3.5 text-[#9C6BE3]" />
                    Simular novo dia
                  </button>
                  <button
                    type="button"
                    onClick={onTestLevelUp}
                    className="jelly-btn jelly-btn-gold inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Ganhar +100 XP (teste)
                  </button>
                  <button
                    type="button"
                    onClick={onOpenSecretStage}
                    className="jelly-btn jelly-btn-lilac inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Testar Fase Secreta
                  </button>
                  <button
                    type="button"
                    onClick={onRestoreDefaults}
                    className="jelly-btn jelly-btn-cream inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-[#A63A5D]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Restaurar exemplos
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
