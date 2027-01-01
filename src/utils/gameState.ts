import type {
  AccessoryDef,
  AccessoryId,
  GameState,
  LevelProgress,
  Medication,
  PeriodKey,
  PotionColor,
  XpRules,
} from '../types';

export const STORAGE_KEY = 'potato_care_state_v2';
const LEGACY_STORAGE_KEY = 'batatinha_care_state_v1';

export const DEFAULT_XP_RULES: XpRules = {
  xpPerMed: 50,
  punctualityBonusXp: 15,
  punctualityWindowMin: 30,
  dailyBonusXp: 50,
  hpPerMed: 15,
  xpPerLevelBase: 100,
  xpPerLevelStep: 50,
  kissHpBonus: 5,
  maxKissesPerDay: 3,
  waterIdealMl: 4000,
  waterPerfectMl: 4000,
};

export const HP_DAILY_BONUS = 25;
export const BASE_DAILY_HP = 55;
export const MAX_HP = 100;

export const ACCESSORIES: AccessoryDef[] = [
  {
    id: 'sprout',
    levelRequired: 1,
    name: 'Brotinho Feliz',
    description: 'O brotinho verdinho cheio de energia da Potato desde o Nível 1.',
  },
  {
    id: 'bow',
    levelRequired: 2,
    name: 'Lacinho Rosa',
    description: 'Um lacinho de fita cor-de-rosa desbloqueado no Nível 2.',
  },
  {
    id: 'crown',
    levelRequired: 3,
    name: 'Coroinha Dourada',
    description: 'A coroa brilhante da realeza do cuidado no Nível 3.',
  },
  {
    id: 'scarf',
    levelRequired: 4,
    name: 'Lenço Estelar Lilás',
    description: 'Lenço macio com pingente de estrelinha no Nível 4.',
  },
  {
    id: 'wings',
    levelRequired: 5,
    name: 'Asinhas de Fada',
    description: 'Asinhas mágicas de anjo/fada que batem devagar no Nível 5.',
  },
  {
    id: 'halo',
    levelRequired: 6,
    name: 'Auréola Estelar',
    description: 'Brilho dourado celestial de guardiã máxima no Nível 6.',
  },
  {
    id: 'guitar',
    levelRequired: 1,
    giftUnlocked: true,
    name: 'Violãozinho da Potato',
    description: 'Presentinho especial do Shepard celebrando a cantora e violonista mais linda!',
  },
];

export const PERIOD_LABELS: Record<PeriodKey, string> = {
  manha: 'Manhã',
  tarde: 'Tarde',
  noite: 'Noite',
};

export const POTION_STYLES: Record<
  PotionColor,
  { label: string; bottle: string; cap: string; softBg: string; border: string; text: string }
> = {
  pink: {
    label: 'Rosa Chiclete',
    bottle: '#FF70A6',
    cap: '#F5B324',
    softBg: '#FFF0F6',
    border: '#FFC2DC',
    text: '#C0346A',
  },
  lilac: {
    label: 'Lavanda Mágica',
    bottle: '#B185F0',
    cap: '#FFD15C',
    softBg: '#F6F0FF',
    border: '#DBC7FA',
    text: '#6A3FB5',
  },
  mint: {
    label: 'Menta Cura',
    bottle: '#38CC96',
    cap: '#FFE08A',
    softBg: '#EEFCF6',
    border: '#A9EAD0',
    text: '#1B825B',
  },
  peach: {
    label: 'Pêssego Doce',
    bottle: '#FF9E75',
    cap: '#F7C948',
    softBg: '#FFF4EE',
    border: '#FFD1BD',
    text: '#BA5427',
  },
  sky: {
    label: 'Céu Pastel',
    bottle: '#6CB8F6',
    cap: '#FFD15C',
    softBg: '#EFF7FF',
    border: '#BDDDFB',
    text: '#296EA8',
  },
};

export function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey(date = new Date()): string {
  const prev = new Date(date);
  prev.setDate(prev.getDate() - 1);
  return getTodayKey(prev);
}

export function getCurrentTimeHHMM(date = new Date()): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

/** Checks if the current local time is within ±windowMin of target HH:MM */
export function isWithinPunctualityWindow(
  targetHHMM: string,
  windowMin: number,
  now = new Date()
): boolean {
  if (windowMin <= 0) return false;
  const [th, tm] = targetHHMM.split(':').map(Number);
  if (Number.isNaN(th) || Number.isNaN(tm)) return false;
  const targetMinutes = th * 60 + tm;
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const diff = Math.abs(currentMinutes - targetMinutes);
  // Handle midnight wrap gracefully
  const wrappedDiff = Math.min(diff, 1440 - diff);
  return wrappedDiff <= windowMin;
}

export function getXpForLevelStep(level: number, rules: XpRules = DEFAULT_XP_RULES): number {
  const base = Math.max(20, rules.xpPerLevelBase);
  const step = Math.max(0, rules.xpPerLevelStep);
  return base + Math.max(0, level - 1) * step;
}

export function calculateLevelProgress(
  totalXp: number,
  rules: XpRules = DEFAULT_XP_RULES
): LevelProgress {
  let remaining = Math.max(0, totalXp);
  let level = 1;
  while (remaining >= getXpForLevelStep(level, rules) && level < 99) {
    remaining -= getXpForLevelStep(level, rules);
    level += 1;
  }
  const nextLevelXp = getXpForLevelStep(level, rules);
  const percent = Math.min(100, Math.round((remaining / nextLevelXp) * 100));
  return { level, currentLevelXp: remaining, nextLevelXp, percent };
}

export function getUnlockedAccessories(
  level: number,
  guitarGiftClaimed = false
): AccessoryId[] {
  return ACCESSORIES.filter((a) =>
    a.giftUnlocked ? guitarGiftClaimed : a.levelRequired <= level
  ).map((a) => a.id);
}

export function createDefaultMedications(): Medication[] {
  return [
    {
      id: 'med-manha',
      name: 'Vitamina da Manhã',
      time: '08:00',
      period: 'manha',
      dosage: '1 comprimido com água',
      color: 'pink',
      takenToday: false,
    },
    {
      id: 'med-tarde',
      name: 'Remédio da Tarde',
      time: '14:00',
      period: 'tarde',
      dosage: '1 comprimido após o almoço',
      color: 'lilac',
      takenToday: false,
    },
    {
      id: 'med-noite',
      name: 'Poção da Noite',
      time: '21:00',
      period: 'noite',
      dosage: '1 comprimido antes de dormir',
      color: 'mint',
      takenToday: false,
    },
  ];
}

export function createInitialState(): GameState {
  const today = getTodayKey();
  return {
    playerName: 'Nicole',
    petName: 'Potato',
    xp: 0,
    hp: BASE_DAILY_HP,
    maxHp: MAX_HP,
    streak: 0,
    lastDate: today,
    lastCompletedDate: null,
    dailyBonusClaimed: false,
    medications: createDefaultMedications(),
    xpRules: { ...DEFAULT_XP_RULES },
    history: [],
    soundEnabled: true,
    musicEnabled: false,
    musicMode: 'cozy',
    musicVolume: 0.78,
    remindersEnabled: false,
    kissesUsedToday: 0,
    waterMlToday: 0,
    waterLogsToday: [],
    waterBottlesToday: [false, false, false, false],
    secretStageCompleted: false,
    secretStageSeen: false,
    hydrationUnlocked: false,
    hydrationNoticeSeen: false,
    guitarGiftClaimed: false,
    guitarOnStand: false,
    totalMedsTakenAllTime: 0,
    totalPetsGiven: 0,
    activeAccessories: ['sprout'],
  };
}

/**
 * Performs automatic daily reset if the calendar date changed.
 * Keeps XP, Level, Accessories, XP Rules, and valid Streak intact.
 */
export function applyDailyReset(state: GameState, targetDate = getTodayKey()): GameState {
  if (state.lastDate === targetDate) {
    return state;
  }

  const prevTaken = state.medications.filter((m) => m.takenToday).length;
  const prevTotal = state.medications.length;
  const prevAllDone = prevTotal > 0 && prevTaken === prevTotal;

  const updatedHistory =
    prevTotal > 0
      ? [
          {
            date: state.lastDate,
            takenCount: prevTaken,
            totalCount: prevTotal,
            completedAll: prevAllDone,
          },
          ...state.history.filter((h) => h.date !== state.lastDate),
        ].slice(0, 14)
      : state.history;

  const yesterday = getYesterdayKey();
  const streakKept =
    state.lastCompletedDate === state.lastDate && prevAllDone
      ? state.streak
      : state.lastCompletedDate === yesterday
        ? state.streak
        : 0;

  return {
    ...state,
    lastDate: targetDate,
    dailyBonusClaimed: false,
    kissesUsedToday: 0,
    waterMlToday: 0,
    waterLogsToday: [],
    waterBottlesToday: [false, false, false, false],
    hp: BASE_DAILY_HP,
    streak: streakKept,
    history: updatedHistory,
    medications: state.medications.map((med) => ({
      ...med,
      takenToday: false,
      takenAt: undefined,
    })),
  };
}

export function loadState(): GameState {
  if (typeof window === 'undefined') return createInitialState();
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const base = createInitialState();
    const parsedNoticeSeen = Boolean(parsed.hydrationNoticeSeen);
    const xpRules: XpRules = {
      ...DEFAULT_XP_RULES,
      ...(parsed.xpRules ?? {}),
      // Smoothly migrate old 5L/6L default to the new 4L (4 bottles) plan on first update view
      ...(!parsedNoticeSeen && parsed.xpRules?.waterIdealMl === 5000
        ? { waterIdealMl: 4000, waterPerfectMl: 4000 }
        : {}),
    };
    const loadedWaterMl =
      typeof parsed.waterMlToday === 'number' && !Number.isNaN(parsed.waterMlToday)
        ? Math.max(0, parsed.waterMlToday)
        : 0;
    const loadedBottles =
      Array.isArray(parsed.waterBottlesToday) && parsed.waterBottlesToday.length === 4
        ? parsed.waterBottlesToday.map(Boolean)
        : Array.from({ length: 4 }, (_, i) => i < Math.min(4, Math.floor(loadedWaterMl / 1000)));
    const syncedWaterMl =
      Array.isArray(parsed.waterBottlesToday) && parsed.waterBottlesToday.length === 4
        ? loadedBottles.filter(Boolean).length * 1000
        : loadedWaterMl;

    const merged: GameState = {
      ...base,
      ...parsed,
      petName: parsed.petName === 'Batatinha' ? 'Potato' : (parsed.petName || 'Potato'),
      xpRules,
      medications:
        Array.isArray(parsed.medications) && parsed.medications.length > 0
          ? parsed.medications
          : base.medications,
      history: Array.isArray(parsed.history) ? parsed.history : [],
      waterMlToday: syncedWaterMl,
      waterLogsToday: Array.isArray(parsed.waterLogsToday)
        ? parsed.waterLogsToday.filter((v): v is number => typeof v === 'number' && v > 0)
        : [],
      waterBottlesToday: loadedBottles,
      hydrationNoticeSeen: parsedNoticeSeen,
      musicMode:
        parsed.musicMode === 'lullaby' || parsed.musicMode === 'acoustic'
          ? parsed.musicMode
          : 'cozy',
      musicVolume:
        typeof parsed.musicVolume === 'number' && !Number.isNaN(parsed.musicVolume)
          ? Math.min(1, Math.max(0.05, parsed.musicVolume))
          : 0.78,
      guitarGiftClaimed: Boolean(parsed.guitarGiftClaimed),
      guitarOnStand: Boolean(parsed.guitarGiftClaimed && parsed.guitarOnStand),
      activeAccessories: Array.isArray(parsed.activeAccessories)
        ? parsed.activeAccessories
        : getUnlockedAccessories(
            calculateLevelProgress(parsed.xp ?? 0, xpRules).level,
            Boolean(parsed.guitarGiftClaimed)
          ),
    };
    return applyDailyReset(merged);
  } catch {
    return createInitialState();
  }
}

export function saveState(state: GameState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function inferPeriodFromTime(time: string): PeriodKey {
  const hour = Number(time.split(':')[0] ?? '8');
  if (hour < 12) return 'manha';
  if (hour < 18) return 'tarde';
  return 'noite';
}

export function formatFriendlyDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export function getHydrationStage(
  waterMl: number,
  idealMl: number
): 'dry' | 'fresh' | 'glowing' | 'radiant' {
  const goal = Math.max(500, idealMl);
  const ratio = waterMl / goal;
  if (ratio >= 1) return 'radiant';
  if (ratio >= 0.6) return 'glowing';
  if (ratio >= 0.25) return 'fresh';
  return 'dry';
}

export function formatLiters(ml: number): string {
  if (ml >= 1000) {
    const liters = ml / 1000;
    return Number.isInteger(liters) ? `${liters} L` : `${liters.toFixed(2).replace('.', ',').replace(/0$/, '')} L`;
  }
  return `${ml} ml`;
}
