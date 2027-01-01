export type PeriodKey = 'manha' | 'tarde' | 'noite';

export type PotionColor = 'pink' | 'lilac' | 'mint' | 'peach' | 'sky';

export type AccessoryId = 'sprout' | 'bow' | 'crown' | 'scarf' | 'wings' | 'halo' | 'guitar';

export type MusicMode = 'cozy' | 'acoustic' | 'lullaby';

export type HydrationStage = 'dry' | 'fresh' | 'glowing' | 'radiant';

export interface AccessoryDef {
  id: AccessoryId;
  levelRequired: number;
  name: string;
  description: string;
  giftUnlocked?: boolean;
}

export interface Medication {
  id: string;
  name: string;
  time: string; // HH:MM
  period: PeriodKey;
  dosage: string;
  color: PotionColor;
  takenToday: boolean;
  takenAt?: string; // HH:MM when taken
}

export interface DayHistoryEntry {
  date: string; // YYYY-MM-DD
  takenCount: number;
  totalCount: number;
  completedAll: boolean;
}

export interface XpRules {
  xpPerMed: number;
  punctualityBonusXp: number;
  punctualityWindowMin: number;
  dailyBonusXp: number;
  hpPerMed: number;
  xpPerLevelBase: number;
  xpPerLevelStep: number;
  kissHpBonus: number;
  maxKissesPerDay: number;
  waterIdealMl: number;
  waterPerfectMl: number;
}

export interface GameState {
  playerName: string;
  petName: string;
  xp: number;
  hp: number;
  maxHp: number;
  streak: number;
  lastDate: string; // YYYY-MM-DD
  lastCompletedDate: string | null; // YYYY-MM-DD
  dailyBonusClaimed: boolean;
  medications: Medication[];
  xpRules: XpRules;
  history: DayHistoryEntry[];
  soundEnabled: boolean;
  musicEnabled: boolean;
  musicMode: MusicMode;
  musicVolume: number; // 0..1 soft multiplier
  remindersEnabled: boolean;
  kissesUsedToday: number;
  waterMlToday: number;
  waterLogsToday: number[];
  waterBottlesToday: boolean[];
  secretStageCompleted: boolean;
  secretStageSeen: boolean;
  hydrationUnlocked: boolean;
  hydrationNoticeSeen: boolean;
  guitarGiftClaimed: boolean;
  guitarOnStand: boolean;
  totalMedsTakenAllTime: number;
  totalPetsGiven: number;
  activeAccessories: AccessoryId[];
}

export interface LevelProgress {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  percent: number;
}

export interface FloatingReward {
  id: string;
  text: string;
  subText?: string;
  kind: 'heal' | 'bonus' | 'levelup' | 'kiss';
  xPercent: number;
}

export interface FloatingHeart {
  id: string;
  xPercent: number;
  yPercent: number;
  driftPx: number;
  driftY?: number;
  color: string;
  size: number;
  kind?: 'heart' | 'note';
  glyph?: string;
}

export interface ConfettiPiece {
  id: string;
  xPercent: number;
  yPercent: number;
  tx: number;
  ty: number;
  rot: number;
  color: string;
  shape: 'star' | 'heart' | 'circle';
  size: number;
}
