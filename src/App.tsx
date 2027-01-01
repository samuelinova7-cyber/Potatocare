import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Droplets,
  Flame,
  Heart,
  Home,
  Settings,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  AccessoryDef,
  AccessoryId,
  ConfettiPiece,
  FloatingHeart,
  FloatingReward,
  GameState,
  Medication,
  MusicMode,
  XpRules,
} from './types';
import {
  ACCESSORIES,
  HP_DAILY_BONUS,
  applyDailyReset,
  calculateLevelProgress,
  createDefaultMedications,
  formatFriendlyDate,
  getCurrentTimeHHMM,
  getHydrationStage,
  getTodayKey,
  getUnlockedAccessories,
  isWithinPunctualityWindow,
  loadState,
  saveState,
} from './utils/gameState';
import {
  playDayCompleteFanfare,
  playGameBump,
  playGameCatch,
  playGiftOpenSound,
  playGuitarStrum,
  playKissSound,
  playLevelUpFanfare,
  playMeow,
  playPetPop,
  playPotionChime,
  playSecretUnlockSound,
  playShepardCheer,
  playSoftClick,
  playUndo,
  playWaterSplash,
} from './utils/sounds';
import { musicEngine } from './utils/musicEngine';
import {
  checkAndNotifyDueMedications,
  getNotificationStatus,
  registerServiceWorker,
  requestNotificationPermission,
  showFriendlyNotification,
  updateAppBadge,
  type NotificationStatus,
} from './utils/reminders';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { TamagotchiStage } from './components/TamagotchiStage';
import { MedicationList } from './components/MedicationList';
import { WardrobeModal } from './components/WardrobeModal';
import { SettingsModal, type SettingsTab } from './components/SettingsModal';
import { LevelUpModal } from './components/LevelUpModal';
import { MusicButton } from './components/MusicButton';
import { SplashScreen } from './components/SplashScreen';
import { SecretStageModal } from './components/SecretStageModal';
import { HydrationTab } from './components/HydrationTab';
import { ShepardGiftModal } from './components/ShepardGiftModal';
import { AcousticMiniPlayer } from './components/AcousticMiniPlayer';
import { ShepardHydrationNotice } from './components/ShepardHydrationNotice';
import type { PotatoMood } from './components/PotatoCharacter';
import type { KittenVariant } from './components/KittenCharacter';
import potatoAppIcon from './assets/images/potato_care_app_icon_1798548411213.jpg';

const CONFETTI_COLORS = ['#FF699D', '#FFD15C', '#B185F0', '#4ADE80', '#FF9EC2', '#6CB8F6'];

export default function App() {
  const [state, setState] = useState<GameState>(() => loadState());
  const [moodOverride, setMoodOverride] = useState<PotatoMood | null>(null);
  const [hoppingKitten, setHoppingKitten] = useState<KittenVariant | 'all' | null>(null);
  const [shepardLoving, setShepardLoving] = useState(false);
  const [shepardKissing, setShepardKissing] = useState(false);
  const [overhealGlow, setOverhealGlow] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Toque na Potato ou nos gatinhos para fazer carinho!'
  );
  const [floatingRewards, setFloatingRewards] = useState<FloatingReward[]>([]);
  const [floatingHearts, setFloatingHearts] = useState<FloatingHeart[]>([]);
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);
  const [wardrobeOpen, setWardrobeOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('meds');
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<'home' | 'hydration'>('home');
  const [secretStageOpen, setSecretStageOpen] = useState(false);
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [miniPlayerOpen, setMiniPlayerOpen] = useState(false);
  const [guitarStrumming, setGuitarStrumming] = useState(false);
  const [notificationStatus, setNotificationStatus] = useState<NotificationStatus>(() =>
    getNotificationStatus()
  );
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [levelUpData, setLevelUpData] = useState<{
    level: number;
    accessory: AccessoryDef | null;
  } | null>(null);

  const moodTimerRef = useRef<number | null>(null);
  const hopTimerRef = useRef<number | null>(null);
  const shepardTimerRef = useRef<number | null>(null);
  const kissTimerRef = useRef<number | null>(null);
  const overhealTimerRef = useRef<number | null>(null);
  const guitarTimerRef = useRef<number | null>(null);
  const msgTimerRef = useRef<number | null>(null);

  // Register PWA service worker once & stop music cleanly on unmount
  useEffect(() => {
    registerServiceWorker();
    return () => {
      musicEngine.stop();
    };
  }, []);

  // Auto-resume saved music on first user gesture (respecting browser autoplay policy)
  useEffect(() => {
    if (showSplash || !state.musicEnabled || isMusicPlaying) return;
    const resumeOnGesture = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest?.('[data-music-btn]')) return;
      musicEngine.start(state.musicMode);
      setIsMusicPlaying(true);
    };
    window.addEventListener('pointerdown', resumeOnGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', resumeOnGesture);
    };
  }, [showSplash, state.musicEnabled, state.musicMode, isMusicPlaying]);

  // Track online/offline status gently
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Persist everything to localStorage on change
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Sync home screen / taskbar app badge with pending count
  useEffect(() => {
    const pendingCount = state.medications.filter((m) => !m.takenToday).length;
    updateAppBadge(pendingCount);
  }, [state.medications]);

  // Automatic daily reset & medication reminder check (on focus + every 30s)
  useEffect(() => {
    const tick = () => {
      const today = getTodayKey();
      setState((prev) => (prev.lastDate !== today ? applyDailyReset(prev, today) : prev));
      checkAndNotifyDueMedications(
        state.medications,
        today,
        state.petName,
        state.remindersEnabled
      );
    };
    window.addEventListener('focus', tick);
    const interval = window.setInterval(tick, 30_000);
    return () => {
      window.removeEventListener('focus', tick);
      window.clearInterval(interval);
    };
  }, [state.medications, state.petName, state.remindersEnabled]);

  // Keep musicEngine volume synced with saved preference
  useEffect(() => {
    musicEngine.setVolume(state.musicVolume);
  }, [state.musicVolume]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
      if (hopTimerRef.current) window.clearTimeout(hopTimerRef.current);
      if (shepardTimerRef.current) window.clearTimeout(shepardTimerRef.current);
      if (kissTimerRef.current) window.clearTimeout(kissTimerRef.current);
      if (overhealTimerRef.current) window.clearTimeout(overhealTimerRef.current);
      if (guitarTimerRef.current) window.clearTimeout(guitarTimerRef.current);
      if (msgTimerRef.current) window.clearTimeout(msgTimerRef.current);
    };
  }, []);

  const rawLevelInfo = useMemo(
    () => calculateLevelProgress(state.xp, state.xpRules),
    [state.xp, state.xpRules]
  );

  // Hold visual progression at Level 1 until the Secret Stage (Level 1 -> Level 2) is completed
  const awaitingSecretStage = rawLevelInfo.level >= 2 && !state.secretStageCompleted;

  const levelInfo = useMemo(() => {
    if (awaitingSecretStage) {
      const target = Math.max(20, state.xpRules.xpPerLevelBase);
      return {
        level: 1,
        currentLevelXp: target,
        nextLevelXp: target,
        percent: 100,
      };
    }
    return rawLevelInfo;
  }, [awaitingSecretStage, rawLevelInfo, state.xpRules.xpPerLevelBase]);

  const filledBottlesCount = useMemo(
    () => state.waterBottlesToday.filter(Boolean).length,
    [state.waterBottlesToday]
  );

  const hydrationStage = useMemo(
    () => getHydrationStage(filledBottlesCount * 1000, 4000),
    [filledBottlesCount]
  );

  const nextPendingMed = useMemo(
    () => state.medications.find((m) => !m.takenToday) ?? null,
    [state.medications]
  );

  const allDoneToday = useMemo(
    () => state.medications.length > 0 && state.medications.every((m) => m.takenToday),
    [state.medications]
  );

  const nextAccessory = useMemo(
    () => ACCESSORIES.find((a) => !a.giftUnlocked && a.levelRequired > levelInfo.level) ?? null,
    [levelInfo.level]
  );

  const validActiveAccessories = useMemo(() => {
    const unlocked = getUnlockedAccessories(levelInfo.level, state.guitarGiftClaimed);
    return state.activeAccessories.filter((id) => unlocked.includes(id));
  }, [state.activeAccessories, levelInfo.level, state.guitarGiftClaimed]);

  const currentMood: PotatoMood = moodOverride
    ? moodOverride
    : allDoneToday
      ? 'radiant'
      : nextPendingMed
        ? 'sleepy'
        : 'happy';

  const setTempStatus = useCallback((msg: string, ms = 3600) => {
    setStatusMessage(msg);
    if (msgTimerRef.current) window.clearTimeout(msgTimerRef.current);
    msgTimerRef.current = window.setTimeout(() => {
      setStatusMessage('Toque na Potato ou nos gatinhos para fazer carinho!');
    }, ms);
  }, []);

  const triggerMood = useCallback((mood: PotatoMood, durationMs = 1200) => {
    setMoodOverride(mood);
    if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
    moodTimerRef.current = window.setTimeout(() => {
      setMoodOverride(null);
    }, durationMs);
  }, []);

  const triggerKittenHop = useCallback((target: KittenVariant | 'all', durationMs = 820) => {
    setHoppingKitten(target);
    if (hopTimerRef.current) window.clearTimeout(hopTimerRef.current);
    hopTimerRef.current = window.setTimeout(() => {
      setHoppingKitten(null);
    }, durationMs);
  }, []);

  const triggerShepardLove = useCallback((durationMs = 2600) => {
    setShepardLoving(true);
    if (shepardTimerRef.current) window.clearTimeout(shepardTimerRef.current);
    shepardTimerRef.current = window.setTimeout(() => {
      setShepardLoving(false);
    }, durationMs);
  }, []);

  const spawnHearts = useCallback(
    (xPercent: number, yPercent: number, count = 4) => {
      const colors = ['#FF699D', '#FF92BE', '#C084FC', '#FFB3C6'];
      const batch: FloatingHeart[] = Array.from({ length: count }).map((_, i) => ({
        id: `${Date.now()}-h-${Math.random()}-${i}`,
        xPercent: xPercent + (Math.random() - 0.5) * 12,
        yPercent: yPercent + (Math.random() - 0.5) * 5,
        driftPx: (Math.random() - 0.5) * 44,
        driftY: -64 - Math.round(Math.random() * 24),
        color: colors[i % colors.length],
        size: 16 + Math.round(Math.random() * 10),
      }));
      setFloatingHearts((prev) => [...prev, ...batch]);
      window.setTimeout(() => {
        const ids = new Set(batch.map((b) => b.id));
        setFloatingHearts((prev) => prev.filter((item) => !ids.has(item.id)));
      }, 1200);
    },
    []
  );

  /** Hearts drifting diagonally straight from Shepard toward Potato! */
  const spawnShepardLoveStream = useCallback(() => {
    const colors = ['#FF4F8E', '#FF78AB', '#FFD15C', '#FF94BC'];
    const batch: FloatingHeart[] = Array.from({ length: 5 }).map((_, i) => ({
      id: `${Date.now()}-love-${Math.random()}-${i}`,
      xPercent: 18 + (i % 2) * 3,
      yPercent: 62 - i * 2,
      driftPx: 75 + i * 16 + Math.round(Math.random() * 18),
      driftY: -62 - Math.round(Math.random() * 34),
      color: colors[i % colors.length],
      size: 18 + (i % 3) * 4,
    }));
    setFloatingHearts((prev) => [...prev, ...batch]);
    window.setTimeout(() => {
      const ids = new Set(batch.map((b) => b.id));
      setFloatingHearts((prev) => prev.filter((item) => !ids.has(item.id)));
    }, 1300);
  }, []);

  const spawnConfetti = useCallback((count = 22, originX = 50, originY = 48) => {
    const shapes: ConfettiPiece['shape'][] = ['star', 'heart', 'circle'];
    const batch: ConfettiPiece[] = Array.from({ length: count }).map((_, i) => {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = 65 + Math.random() * 115;
      return {
        id: `${Date.now()}-c-${Math.random()}-${i}`,
        xPercent: originX,
        yPercent: originY,
        tx: Math.cos(angle) * dist,
        ty: Math.sin(angle) * dist - 42,
        rot: (Math.random() - 0.5) * 420,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        shape: shapes[i % shapes.length],
        size: 13 + Math.round(Math.random() * 9),
      };
    });
    setConfetti((prev) => [...prev, ...batch]);
    window.setTimeout(() => {
      const ids = new Set(batch.map((b) => b.id));
      setConfetti((prev) => prev.filter((item) => !ids.has(item.id)));
    }, 1250);
  }, []);

  /** Cute multi-burst golden fireworks when the entire day checklist hits 100%! */
  const spawnDayCompleteFireworks = useCallback(() => {
    spawnConfetti(22, 26, 36);
    window.setTimeout(() => spawnConfetti(24, 74, 34), 220);
    window.setTimeout(() => spawnConfetti(26, 50, 28), 460);
  }, [spawnConfetti]);

  const spawnFloatingReward = useCallback(
    (text: string, subText?: string, kind: FloatingReward['kind'] = 'heal', xPercent = 50) => {
      const item: FloatingReward = {
        id: `${Date.now()}-r-${Math.random()}`,
        text,
        subText,
        kind,
        xPercent,
      };
      setFloatingRewards((prev) => [...prev, item]);
      window.setTimeout(() => {
        setFloatingRewards((prev) => prev.filter((r) => r.id !== item.id));
      }, 1950);
    },
    []
  );

  const handleOpenSettings = (tab: SettingsTab = 'meds') => {
    playSoftClick(state.soundEnabled);
    setSettingsTab(tab);
    setSettingsOpen(true);
  };

  const handleGrantXp = useCallback(
    (xpGain: number, hpGain: number, rewardLabel: string, subLabel: string) => {
      const prevLevel = calculateLevelProgress(state.xp, state.xpRules).level;
      const nextXp = state.xp + xpGain;
      const nextLevel = calculateLevelProgress(nextXp, state.xpRules).level;

      spawnFloatingReward(rewardLabel, subLabel, 'heal', 50);
      spawnConfetti(24);
      spawnHearts(50, 38, 5);
      spawnShepardLoveStream();
      triggerMood('celebrate', 1700);
      triggerKittenHop('all', 950);
      triggerShepardLove(2800);

      const triggeredSecretStage =
        prevLevel === 1 && nextLevel >= 2 && !state.secretStageCompleted;

      if (triggeredSecretStage) {
        window.setTimeout(() => {
          musicEngine.duck(1400);
          playSecretUnlockSound(state.soundEnabled);
          spawnConfetti(30);
          setSecretStageOpen(true);
        }, 560);
      } else if (nextLevel > prevLevel) {
        const newlyUnlocked =
          ACCESSORIES.find(
            (a) => a.levelRequired > prevLevel && a.levelRequired <= nextLevel
          ) ?? null;

        window.setTimeout(() => {
          musicEngine.duck(1400);
          playLevelUpFanfare(state.soundEnabled);
          spawnConfetti(32);
          setLevelUpData({
            level: nextLevel,
            accessory: newlyUnlocked,
          });
        }, 560);
      }

      return {
        prevLevel,
        nextLevel,
        nextXp,
        triggeredSecretStage,
        nextHp: Math.min(state.maxHp, state.hp + hpGain),
      };
    },
    [
      state.xp,
      state.xpRules,
      state.hp,
      state.maxHp,
      state.soundEnabled,
      state.secretStageCompleted,
      spawnFloatingReward,
      spawnConfetti,
      spawnHearts,
      spawnShepardLoveStream,
      triggerMood,
      triggerKittenHop,
      triggerShepardLove,
    ]
  );

  const handleTakeMedication = (medId: string) => {
    const target = state.medications.find((m) => m.id === medId);
    if (!target || target.takenToday) return;

    const rules = state.xpRules;
    const nowTime = getCurrentTimeHHMM();
    const onTime = isWithinPunctualityWindow(target.time, rules.punctualityWindowMin);
    const punctualityBonus = onTime ? rules.punctualityBonusXp : 0;

    const updatedMeds = state.medications.map((m) =>
      m.id === medId ? { ...m, takenToday: true, takenAt: nowTime } : m
    );
    const completedAllNow = updatedMeds.every((m) => m.takenToday);
    const giveDailyBonus = completedAllNow && !state.dailyBonusClaimed;
    const dailyBonus = giveDailyBonus ? rules.dailyBonusXp : 0;

    const totalXpGain = rules.xpPerMed + punctualityBonus + dailyBonus;
    const totalHpGain = rules.hpPerMed + (giveDailyBonus ? HP_DAILY_BONUS : 0);

    musicEngine.duck(1250);
    playPotionChime(state.soundEnabled);
    window.setTimeout(() => playShepardCheer(state.soundEnabled), 160);
    if (giveDailyBonus) {
      spawnDayCompleteFireworks();
      window.setTimeout(() => playDayCompleteFanfare(state.soundEnabled), 420);
    }

    const tags: string[] = [`+${totalXpGain} XP`];
    if (punctualityBonus > 0) tags.push('No horário!');
    if (giveDailyBonus) tags.push('Dia 100%!');

    const { nextLevel, prevLevel, nextXp, nextHp, triggeredSecretStage } = handleGrantXp(
      totalXpGain,
      totalHpGain,
      `+${rules.hpPerMed} HP`,
      tags.join(' · ')
    );

    const today = getTodayKey();
    const nextStreak =
      giveDailyBonus && state.lastCompletedDate !== today
        ? state.streak + 1
        : state.streak;

    const newlyUnlockedIds =
      nextLevel > prevLevel && !triggeredSecretStage
        ? ACCESSORIES.filter(
            (a) => a.levelRequired > prevLevel && a.levelRequired <= nextLevel
          ).map((a) => a.id)
        : [];

    setState((prev) => ({
      ...prev,
      xp: nextXp,
      hp: nextHp,
      streak: nextStreak,
      lastCompletedDate: completedAllNow ? today : prev.lastCompletedDate,
      dailyBonusClaimed: prev.dailyBonusClaimed || giveDailyBonus,
      totalMedsTakenAllTime: prev.totalMedsTakenAllTime + 1,
      medications: updatedMeds,
      activeAccessories: Array.from(
        new Set([...prev.activeAccessories, ...newlyUnlockedIds])
      ),
    }));

    setTempStatus(
      completedAllNow
        ? `Que orgulho, ${state.playerName}! Shepard, Naely e Nayan estão em festa!`
        : `Yay! ${target.name} tomada — Shepard mandou corações para a ${state.petName}!`,
      4400
    );
  };

  const handleUndoMedication = (medId: string) => {
    const target = state.medications.find((m) => m.id === medId);
    if (!target || !target.takenToday) return;

    playUndo(state.soundEnabled);
    const today = getTodayKey();
    setState((prev) => {
      const updated = prev.medications.map((m) =>
        m.id === medId ? { ...m, takenToday: false, takenAt: undefined } : m
      );
      const wasAllDone = prev.dailyBonusClaimed && prev.medications.every((m) => m.takenToday);
      const xpRefund = prev.xpRules.xpPerMed + (wasAllDone ? prev.xpRules.dailyBonusXp : 0);
      const hpRefund = prev.xpRules.hpPerMed + (wasAllDone ? HP_DAILY_BONUS : 0);
      return {
        ...prev,
        xp: Math.max(0, prev.xp - xpRefund),
        hp: Math.max(40, prev.hp - hpRefund),
        dailyBonusClaimed: wasAllDone ? false : prev.dailyBonusClaimed,
        streak:
          wasAllDone && prev.lastCompletedDate === today
            ? Math.max(0, prev.streak - 1)
            : prev.streak,
        lastCompletedDate:
          wasAllDone && prev.lastCompletedDate === today ? null : prev.lastCompletedDate,
        totalMedsTakenAllTime: Math.max(0, prev.totalMedsTakenAllTime - 1),
        medications: updated,
      };
    });
    setTempStatus(`Marcação de ${target.name} desfeita.`);
  };

  // Petting interactions (zero XP — purely affection & charm)
  const handlePetPotato = () => {
    playPetPop(state.soundEnabled);
    triggerMood('petted', 620);
    spawnHearts(50, 38, 3);
    setState((prev) => ({ ...prev, totalPetsGiven: prev.totalPetsGiven + 1 }));
    setTempStatus(`${state.petName} adorou o carinho! Pop fofinho!`);
  };

  const handlePetKitten = (variant: KittenVariant, name: string) => {
    const pitchMap: Record<KittenVariant, number> = {
      shepard: 0.88,
      naely: 1.24,
      naya: 1.06,
    };
    playMeow(state.soundEnabled, pitchMap[variant]);
    triggerKittenHop(variant, 720);

    if (variant === 'shepard') {
      triggerShepardLove(2200);
      spawnShepardLoveStream();
      setTempStatus(`Shepard ronronou todo apaixonado e mandou corações para a ${state.petName}!`);
    } else if (variant === 'naely') {
      spawnHearts(70, 66, 3);
      setTempStatus('Naely fez um miau doce e cheio de alegria!');
    } else {
      spawnHearts(87, 56, 3);
      setTempStatus('Nayan piscou devagar e ronronou tranquilo!');
    }

    setState((prev) => ({ ...prev, totalPetsGiven: prev.totalPetsGiven + 1 }));
  };

  const handleQuickPetAll = () => {
    musicEngine.duck(900);
    playPetPop(state.soundEnabled);
    window.setTimeout(() => playMeow(state.soundEnabled, 0.94), 100);
    window.setTimeout(() => playShepardCheer(state.soundEnabled), 220);
    triggerMood('petted', 880);
    triggerKittenHop('all', 780);
    triggerShepardLove(2200);
    spawnHearts(50, 40, 4);
    spawnShepardLoveStream();
    spawnHearts(74, 62, 2);
    setState((prev) => ({ ...prev, totalPetsGiven: prev.totalPetsGiven + 1 }));
    setTempStatus('Carinho em grupo! Todos os gatinhos e a Potato estão radiantes!');
  };

  /** Special Shepard kiss on Potato with rainbow +HP bonus and daily limit */
  const handleShepardKiss = () => {
    musicEngine.duck(1200);
    playKissSound(state.soundEnabled);

    setShepardKissing(true);
    triggerShepardLove(2400);
    triggerMood('petted', 1250);
    spawnShepardLoveStream();

    if (kissTimerRef.current) window.clearTimeout(kissTimerRef.current);
    kissTimerRef.current = window.setTimeout(() => {
      setShepardKissing(false);
    }, 1200);

    const maxKisses = Math.max(1, state.xpRules.maxKissesPerDay ?? 3);
    const hpBonus = Math.max(0, state.xpRules.kissHpBonus ?? 5);
    const canGrantHp = state.kissesUsedToday < maxKisses && hpBonus > 0;

    if (canGrantHp) {
      const wasFull = state.hp >= state.maxHp;
      const nextHp = Math.min(state.maxHp, state.hp + hpBonus);
      spawnConfetti(20, 46, 52);
      spawnFloatingReward(
        `+${hpBonus} HP`,
        wasFull ? 'Brilho Extra! (Overheal)' : 'Beijo do Shepard!',
        'kiss',
        48
      );

      if (wasFull) {
        setOverhealGlow(true);
        if (overhealTimerRef.current) window.clearTimeout(overhealTimerRef.current);
        overhealTimerRef.current = window.setTimeout(() => setOverhealGlow(false), 4500);
      }

      setState((prev) => ({
        ...prev,
        hp: nextHp,
        kissesUsedToday: prev.kissesUsedToday + 1,
        totalPetsGiven: prev.totalPetsGiven + 1,
      }));

      const leftAfter = Math.max(0, maxKisses - (state.kissesUsedToday + 1));
      setTempStatus(
        wasFull
          ? `Beijinho do Shepard! HP cheio com Brilho Extra! (${leftAfter}/${maxKisses} hoje)`
          : `Beijinho do Shepard! +${hpBonus} HP colorido para a ${state.petName}! (${leftAfter}/${maxKisses} hoje)`,
        3800
      );
    } else {
      spawnHearts(42, 52, 4);
      setState((prev) => ({
        ...prev,
        totalPetsGiven: prev.totalPetsGiven + 1,
      }));
      setTempStatus(
        `Beijinho extra de carinho! (Bônus de HP do dia completo: 0/${maxKisses})`,
        3600
      );
    }
  };

  const handleToggleMusic = () => {
    if (isMusicPlaying) {
      musicEngine.stop();
      setIsMusicPlaying(false);
      setState((prev) => ({ ...prev, musicEnabled: false }));
      setTempStatus('Musiquinha pausada com fade-out suave.');
    } else {
      musicEngine.setVolume(state.musicVolume);
      musicEngine.start(state.musicMode);
      setIsMusicPlaying(true);
      setState((prev) => ({ ...prev, musicEnabled: true }));
      setTempStatus(
        state.musicMode === 'lullaby'
          ? 'Tocando música lenta de dormir ♪'
          : state.musicMode === 'acoustic'
            ? 'Tocando violãozinho acústico quentinho ♪'
            : 'Tocando musiquinha aconchegante de caixinha de música ♪'
      );
    }
  };

  const handleToggleLullaby = () => {
    if (isMusicPlaying && state.musicMode === 'lullaby') {
      musicEngine.stop();
      setIsMusicPlaying(false);
      setState((prev) => ({ ...prev, musicEnabled: false }));
      setTempStatus('Música de dormir pausada suavemente.');
    } else {
      musicEngine.setVolume(state.musicVolume);
      musicEngine.start('lullaby');
      setIsMusicPlaying(true);
      setState((prev) => ({ ...prev, musicEnabled: true, musicMode: 'lullaby' }));
      setTempStatus('Modo dormir ativo: melodia bem lentinha e suave para descansar.');
    }
  };

  const handleSetMusicMode = (mode: MusicMode) => {
    setState((prev) => ({ ...prev, musicMode: mode, musicEnabled: true }));
    musicEngine.setVolume(state.musicVolume);
    musicEngine.start(mode);
    setIsMusicPlaying(true);
    setTempStatus(
      mode === 'acoustic'
        ? 'Modo acústico: dedilhado de violãozinho no quartinho ♪'
        : mode === 'lullaby'
          ? 'Modo dormir: melodia lentinha e bem suave.'
          : 'Modo fofinho: caixinha de música aconchegante ♪'
    );
  };

  const handleSetMusicVolume = (volume: number) => {
    const clamped = Math.min(1, Math.max(0.05, volume));
    musicEngine.setVolume(clamped);
    setState((prev) => ({ ...prev, musicVolume: clamped }));
  };

  const spawnMusicalNotes = useCallback((xPercent = 50, yPercent = 48) => {
    const glyphs = ['♪', '♫', '♪', '♡'];
    const colors = ['#FF5C96', '#F5B324', '#A77BE8', '#E27646'];
    const batch: FloatingHeart[] = Array.from({ length: 5 }).map((_, i) => ({
      id: `${Date.now()}-n-${Math.random()}-${i}`,
      xPercent: xPercent + (Math.random() - 0.5) * 18,
      yPercent: yPercent + (Math.random() - 0.5) * 8,
      driftPx: (Math.random() - 0.5) * 52,
      driftY: -66 - Math.round(Math.random() * 28),
      color: colors[i % colors.length],
      size: 16 + (i % 3) * 3,
      kind: glyphs[i % glyphs.length] === '♡' ? 'heart' : 'note',
      glyph: glyphs[i % glyphs.length],
    }));
    setFloatingHearts((prev) => [...prev, ...batch]);
    window.setTimeout(() => {
      const ids = new Set(batch.map((b) => b.id));
      setFloatingHearts((prev) => prev.filter((item) => !ids.has(item.id)));
    }, 1250);
  }, []);

  const handleStrumGuitar = useCallback(() => {
    musicEngine.duck(780);
    playGuitarStrum(state.soundEnabled);
    setGuitarStrumming(true);
    if (guitarTimerRef.current) window.clearTimeout(guitarTimerRef.current);
    guitarTimerRef.current = window.setTimeout(() => setGuitarStrumming(false), 520);
    triggerMood('petted', 720);
    triggerShepardLove(1800);
    spawnMusicalNotes(52, 48);
    setTempStatus(`Acorde lindo da ${state.petName}! Shepard ficou todo encantado ♪`);
  }, [
    state.soundEnabled,
    state.petName,
    triggerMood,
    triggerShepardLove,
    spawnMusicalNotes,
    setTempStatus,
  ]);

  const handleOpenGift = () => {
    playSoftClick(state.soundEnabled);
    setGiftModalOpen(true);
  };

  const handleClaimGuitarGift = () => {
    setState((prev) => ({
      ...prev,
      guitarGiftClaimed: true,
      guitarOnStand: false,
      activeAccessories: Array.from(new Set([...prev.activeAccessories, 'guitar'])),
    }));
    spawnConfetti(30, 50, 44);
    spawnMusicalNotes(50, 42);
    triggerShepardLove(2800);
    triggerMood('celebrate', 1600);
    setTempStatus(
      `Presentinho resgatado! A ${state.petName} ganhou um violãozinho e o suporte no quartinho!`,
      4800
    );
  };

  const handleToggleGuitarStand = () => {
    if (!state.guitarGiftClaimed) return;
    const isCurrentlyOnStand =
      state.guitarOnStand || !state.activeAccessories.includes('guitar');

    if (isCurrentlyOnStand) {
      // Pick guitar up from stand so Potato holds it
      playGuitarStrum(state.soundEnabled);
      setGuitarStrumming(true);
      if (guitarTimerRef.current) window.clearTimeout(guitarTimerRef.current);
      guitarTimerRef.current = window.setTimeout(() => setGuitarStrumming(false), 520);
      spawnMusicalNotes(52, 48);
      triggerMood('petted', 680);
      setState((prev) => ({
        ...prev,
        guitarOnStand: false,
        activeAccessories: Array.from(new Set([...prev.activeAccessories, 'guitar'])),
      }));
      setTempStatus(`A ${state.petName} pegou o violãozinho do suporte! ♪`);
    } else {
      // Put guitar gently onto the stand
      playSoftClick(state.soundEnabled);
      setState((prev) => ({
        ...prev,
        guitarOnStand: true,
        activeAccessories: prev.activeAccessories.filter((id) => id !== 'guitar'),
      }));
      setTempStatus('Violãozinho guardado com cuidado no suporte do quartinho!');
    }
  };

  const handleOpenMiniPlayerFromGift = () => {
    setGiftModalOpen(false);
    setMiniPlayerOpen(true);
    handleSetMusicMode('acoustic');
  };

  const handleToggleWaterBottle = (index: number) => {
    const current =
      state.waterBottlesToday.length === 4
        ? [...state.waterBottlesToday]
        : [false, false, false, false];
    const willFill = !current[index];
    current[index] = willFill;
    const filledCount = current.filter(Boolean).length;
    const nextTotalMl = filledCount * 1000;

    setState((prev) => ({
      ...prev,
      waterBottlesToday: current,
      waterMlToday: nextTotalMl,
      waterLogsToday: willFill
        ? [...prev.waterLogsToday, 1000]
        : prev.waterLogsToday.slice(0, -1),
    }));

    if (willFill) {
      musicEngine.duck(650);
      playWaterSplash(state.soundEnabled);
      if (filledCount === 4) {
        spawnConfetti(30);
        triggerMood('celebrate', 1600);
        triggerKittenHop('all', 900);
        triggerShepardLove(2600);
        setTempStatus(
          `Incrível, ${state.playerName}! 4/4 garrafinhas (100% · 4 L)! A ${state.petName} está radiante!`,
          4800
        );
      } else {
        setTempStatus(
          `Garrafinha ${index + 1} tomada! Progresso: ${filledCount}/4 (${filledCount * 25}%).`
        );
      }
    } else {
      playUndo(state.soundEnabled);
      setTempStatus(
        `Marcação da garrafinha ${index + 1} desfeita (${filledCount}/4 · ${filledCount * 25}%).`
      );
    }
  };

  const handleResetWaterBottles = () => {
    playUndo(state.soundEnabled);
    setState((prev) => ({
      ...prev,
      waterBottlesToday: [false, false, false, false],
      waterMlToday: 0,
      waterLogsToday: [],
    }));
    setTempStatus('Garrafinhas de hoje limpas para começar de novo.');
  };

  const handleViewHydrationFromNotice = () => {
    playSoftClick(state.soundEnabled);
    setState((prev) => ({ ...prev, hydrationNoticeSeen: true }));
    setActiveTab('hydration');
  };

  const handleDismissHydrationNotice = () => {
    playSoftClick(state.soundEnabled);
    setState((prev) => ({ ...prev, hydrationNoticeSeen: true }));
  };

  const handleOpenSecretStage = () => {
    setSettingsOpen(false);
    musicEngine.duck(1200);
    playSecretUnlockSound(state.soundEnabled);
    setSecretStageOpen(true);
  };

  const handleSecretStageWin = () => {
    const bowAccessory = ACCESSORIES.find((a) => a.id === 'bow') ?? null;
    const minLevel2Xp = Math.max(20, state.xpRules.xpPerLevelBase);
    const targetXp = Math.max(state.xp, minLevel2Xp);
    const targetLevel = Math.max(2, calculateLevelProgress(targetXp, state.xpRules).level);

    setSecretStageOpen(false);
    setState((prev) => ({
      ...prev,
      xp: targetXp,
      hp: prev.maxHp,
      secretStageCompleted: true,
      secretStageSeen: true,
      hydrationUnlocked: true,
      activeAccessories: Array.from(new Set([...prev.activeAccessories, 'bow'])),
    }));

    musicEngine.duck(1400);
    playLevelUpFanfare(state.soundEnabled);
    spawnConfetti(34);
    triggerMood('celebrate', 2000);
    triggerKittenHop('all', 1000);
    triggerShepardLove(2800);
    setLevelUpData({
      level: targetLevel,
      accessory: bowAccessory,
    });
    setTempStatus('Parabéns! Fase Secreta vencida, Nível 2 e aba de Hidratação desbloqueados!', 4800);
  };

  const handleSecretStageLose = () => {
    setSecretStageOpen(false);
    setState((prev) => ({
      ...prev,
      secretStageSeen: true,
      hydrationUnlocked: true,
    }));
    setActiveTab('hydration');
    playSoftClick(state.soundEnabled);
    setTempStatus(
      'Shepard: tudo bem, minha celebridade! Você não perdeu nenhum XP. Que tal beber uma aguinha aqui?',
      5200
    );
  };

  const handleFinishSplash = useCallback(() => {
    setShowSplash(false);
  }, []);

  // Wardrobe accessory toggle
  const handleToggleAccessory = (id: AccessoryId) => {
    playSoftClick(state.soundEnabled);
    setState((prev) => {
      const exists = prev.activeAccessories.includes(id);
      return {
        ...prev,
        guitarOnStand:
          id === 'guitar' && prev.guitarGiftClaimed ? exists : prev.guitarOnStand,
        activeAccessories: exists
          ? prev.activeAccessories.filter((item) => item !== id)
          : [...prev.activeAccessories, id],
      };
    });
  };

  const handleEquipAllUnlocked = () => {
    playSoftClick(state.soundEnabled);
    setState((prev) => ({
      ...prev,
      guitarOnStand: false,
      activeAccessories: getUnlockedAccessories(
        calculateLevelProgress(prev.xp, prev.xpRules).level,
        prev.guitarGiftClaimed
      ),
    }));
  };

  // Settings & Editor handlers
  const handleSaveProfile = (playerName: string, petName: string) => {
    setState((prev) => ({ ...prev, playerName, petName }));
  };

  const handleSaveXpRules = (xpRules: XpRules) => {
    setState((prev) => ({ ...prev, xpRules }));
  };

  const handleToggleSound = () => {
    setState((prev) => {
      const next = !prev.soundEnabled;
      if (next) playSoftClick(true);
      return { ...prev, soundEnabled: next };
    });
  };

  const handleToggleReminders = async () => {
    playSoftClick(state.soundEnabled);
    if (state.remindersEnabled && notificationStatus === 'granted') {
      setState((prev) => ({ ...prev, remindersEnabled: false }));
      setTempStatus('Lembretes por notificação pausados.');
      return;
    }

    const perm = await requestNotificationPermission();
    setNotificationStatus(perm);
    if (perm === 'granted') {
      setState((prev) => ({ ...prev, remindersEnabled: true }));
      showFriendlyNotification(
        `${state.petName} Care — Lembretes ativados!`,
        `Vou avisar você nos horários certinhos. O Shepard já está pronto para comemorar!`
      );
      setTempStatus('Lembretes ativados! Avisaremos nos horários das poções.');
    } else if (perm === 'denied') {
      setTempStatus('Permissão negada no navegador. Libere as notificações para receber avisos.');
    } else {
      setTempStatus('Este navegador não oferece suporte a notificações.');
    }
  };

  const handleTestNotification = async () => {
    playSoftClick(state.soundEnabled);
    const sampleMed = nextPendingMed ?? state.medications[0];
    const timeStr = sampleMed ? sampleMed.time : '08:00';
    const sent = await showFriendlyNotification(
      `${state.petName}, hora da sua poção das ${timeStr}!`,
      `O Shepard está esperando para comemorar com corações!`
    );
    if (sent) {
      setTempStatus('Notificação de teste enviada!');
    }
  };

  const handleAddMedication = (med: Omit<Medication, 'id' | 'takenToday' | 'takenAt'>) => {
    playSoftClick(state.soundEnabled);
    setState((prev) => ({
      ...prev,
      medications: [
        ...prev.medications,
        {
          ...med,
          id: `med-${Date.now()}`,
          takenToday: false,
        },
      ],
    }));
  };

  const handleUpdateMedication = (medId: string, patch: Partial<Medication>) => {
    setState((prev) => ({
      ...prev,
      medications: prev.medications.map((m) => (m.id === medId ? { ...m, ...patch } : m)),
    }));
  };

  const handleMoveMedication = (medId: string, direction: 'up' | 'down') => {
    playSoftClick(state.soundEnabled);
    setState((prev) => {
      const idx = prev.medications.findIndex((m) => m.id === medId);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.medications.length) return prev;
      const copy = [...prev.medications];
      const [moved] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, moved);
      return { ...prev, medications: copy };
    });
  };

  const handleDeleteMedication = (medId: string) => {
    playUndo(state.soundEnabled);
    setState((prev) => ({
      ...prev,
      medications: prev.medications.filter((m) => m.id !== medId),
    }));
  };

  const handleSimulateNewDay = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowKey = getTodayKey(tomorrow);
    setState((prev) => applyDailyReset(prev, tomorrowKey));
    playSoftClick(state.soundEnabled);
    setSettingsOpen(false);
    setTempStatus('Novo dia simulado! Poções zeradas, XP, nível e acessórios mantidos.', 4200);
  };

  const handleTestLevelUp = () => {
    setSettingsOpen(false);
    const prevLevel = calculateLevelProgress(state.xp, state.xpRules).level;
    const bonusXp = Math.max(100, state.xpRules.xpPerLevelBase);
    const nextXp = state.xp + bonusXp;
    const nextLevel = calculateLevelProgress(nextXp, state.xpRules).level;

    musicEngine.duck(1400);
    playPotionChime(state.soundEnabled);
    window.setTimeout(() => playShepardCheer(state.soundEnabled), 160);
    spawnFloatingReward(`+${state.xpRules.hpPerMed} HP`, `+${bonusXp} XP (teste)`, 'bonus', 50);
    spawnConfetti(28);
    spawnShepardLoveStream();
    triggerMood('celebrate', 1700);
    triggerKittenHop('all', 950);
    triggerShepardLove(2800);

    const triggeredSecretStage =
      prevLevel === 1 && nextLevel >= 2 && !state.secretStageCompleted;

    const newlyUnlockedIds =
      nextLevel > prevLevel && !triggeredSecretStage
        ? ACCESSORIES.filter(
            (a) => a.levelRequired > prevLevel && a.levelRequired <= nextLevel
          ).map((a) => a.id)
        : [];

    const newlyUnlockedObj =
      ACCESSORIES.find(
        (a) => a.levelRequired > prevLevel && a.levelRequired <= nextLevel
      ) ?? null;

    setState((prev) => ({
      ...prev,
      xp: nextXp,
      hp: prev.maxHp,
      activeAccessories: Array.from(
        new Set([...prev.activeAccessories, ...newlyUnlockedIds])
      ),
    }));

    if (triggeredSecretStage) {
      window.setTimeout(() => {
        playSecretUnlockSound(state.soundEnabled);
        setSecretStageOpen(true);
      }, 520);
    } else if (nextLevel > prevLevel) {
      window.setTimeout(() => {
        playLevelUpFanfare(state.soundEnabled);
        setLevelUpData({ level: nextLevel, accessory: newlyUnlockedObj });
      }, 520);
    }
  };

  const handleRestoreDefaults = () => {
    playUndo(state.soundEnabled);
    setState((prev) => ({
      ...prev,
      medications: createDefaultMedications(),
      dailyBonusClaimed: false,
    }));
    setSettingsOpen(false);
    setTempStatus('Os 3 horários de exemplo (Manhã, Tarde e Noite) foram restaurados.');
  };

  const hpPercent = Math.min(100, Math.round((state.hp / state.maxHp) * 100));
  const friendlyDate = formatFriendlyDate(getTodayKey());

  return (
    <div className="relative min-h-screen pb-14">
      <AmbientBackdrop />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6 sm:pt-5">
        {/* Clean Top Header Bar */}
        <header className="flex items-center justify-between gap-3 pb-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src={potatoAppIcon}
              alt="Ícone Potato Care"
              className="h-11 w-11 shrink-0 rounded-2xl border-2 border-[#FFC2DC] object-cover shadow-[0_4px_0_0_#F2AEC9]"
            />
            <h1 className="truncate font-display text-2xl font-bold tracking-tight text-[#4A2538] whitespace-nowrap">
              Potato Care
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <MusicButton playing={isMusicPlaying} onToggle={handleToggleMusic} />

            <button
              type="button"
              onClick={handleToggleSound}
              className="jelly-btn jelly-btn-cream inline-flex h-[42px] w-[42px] items-center justify-center rounded-2xl text-[#4A2538]"
              aria-label={state.soundEnabled ? 'Desligar sons' : 'Ligar sons'}
              title={state.soundEnabled ? 'Sons ligados' : 'Sons desligados'}
            >
              {state.soundEnabled ? (
                <Volume2 className="h-5 w-5 text-[#FF5C96]" />
              ) : (
                <VolumeX className="h-5 w-5 text-[#9B7A8B]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleOpenSettings('meds')}
              className="jelly-btn jelly-btn-cream inline-flex h-[42px] items-center gap-1.5 rounded-2xl px-3.5 text-sm font-bold text-[#4A2538] whitespace-nowrap shrink-0"
              aria-label="Abrir configurações"
            >
              <Settings className="h-4 w-4 text-[#9C6BE3]" />
              <span className="hidden sm:inline">Configurar</span>
            </button>
          </div>
        </header>

        {/* Subtle Offline Notice */}
        {!isOnline && (
          <div className="mb-3 rounded-2xl border border-[#F5D08A] bg-[#FFF8E6] px-4 py-2 text-center text-xs font-bold text-[#8A5A00]">
            Modo offline ativo — seu checklist continua salvo e funcionando normalmente.
          </div>
        )}

        {/* Compact RPG Stats Strip */}
        <div className="kawaii-card mb-4 grid grid-cols-1 gap-3 rounded-[24px] p-3.5 sm:grid-cols-12 sm:items-center sm:gap-4 sm:px-5 sm:py-3.5">
          {/* Level & XP Bar */}
          <div className="sm:col-span-5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-[#4A2538]">
                <Star className="h-4 w-4 fill-[#F5B324] text-[#D9900B]" />
                <span className="tabular-nums">Nível {levelInfo.level}</span>
              </span>
              <span className="text-xs font-bold text-[#7A4E64] tabular-nums">
                {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP
              </span>
            </div>
            <div className="mt-1.5 h-3.5 w-full overflow-hidden rounded-full border border-[#FFD2E5] bg-[#FFF0F6]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#FF75A8] via-[#FF99BE] to-[#FFD15C] transition-all duration-500 ease-out"
                style={{ width: `${levelInfo.percent}%` }}
              />
            </div>
          </div>

          {/* Health (HP) Bar */}
          <div className="sm:col-span-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-[#1B7A56]">
                <Heart className="h-4 w-4 fill-[#2EC28B] text-[#1B8C62]" />
                Saúde da {state.petName}
              </span>
              <span className="text-xs font-bold text-[#1B7A56] tabular-nums">
                HP {state.hp}/{state.maxHp}
              </span>
            </div>
            <div className="mt-1.5 h-3.5 w-full overflow-hidden rounded-full border border-[#B9EBD6] bg-[#EDFAF4]">
              <div
                className={`h-full rounded-full transition-all duration-500 ease-out ${
                  overhealGlow
                    ? 'bg-gradient-to-r from-[#FF75A8] via-[#FFD15C] to-[#4ADE80]'
                    : 'bg-gradient-to-r from-[#4ADE80] to-[#2EC28B]'
                }`}
                style={{ width: `${hpPercent}%` }}
              />
            </div>
          </div>

          {/* Streak & Next Accessory */}
          <div className="flex items-center justify-between gap-3 border-t border-[#FFE4F0] pt-2.5 sm:col-span-3 sm:flex-col sm:items-end sm:justify-center sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
            <span className="inline-flex items-center gap-1 font-display text-sm font-bold text-[#C05428] tabular-nums whitespace-nowrap">
              <Flame className="h-4 w-4 fill-[#FF9A52] text-[#E86624]" />
              {state.streak} {state.streak === 1 ? 'dia seguido' : 'dias seguidos'}
            </span>
            {nextAccessory ? (
              <span className="inline-flex items-center gap-1 truncate text-[11px] font-bold text-[#7A4E64]">
                <Sparkles className="h-3 w-3 shrink-0 text-[#F5B324]" />
                Próx: {nextAccessory.name} (Nív. {nextAccessory.levelRequired})
              </span>
            ) : (
              <span className="text-[11px] font-bold text-[#9C6BE3]">
                Todos os acessórios liberados!
              </span>
            )}
          </div>
        </div>

        {/* Main Segmented View Switcher */}
        <nav
          aria-label="Seções principais"
          className="kawaii-card mb-4 flex gap-2 rounded-[22px] p-1.5"
        >
          <button
            type="button"
            onClick={() => {
              playSoftClick(state.soundEnabled);
              setActiveTab('home');
            }}
            className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-[16px] px-3 py-2 font-display text-sm font-bold transition-all whitespace-nowrap ${
              activeTab === 'home'
                ? 'bg-gradient-to-r from-[#FF75A8] to-[#FF99BE] text-white shadow-[0_3px_0_0_#E04F86]'
                : 'text-[#7A4E64] hover:bg-[#FFF0F6]'
            }`}
          >
            <Home className="h-4 w-4 shrink-0" />
            Poções e Quartinho
          </button>

          <button
            type="button"
            onClick={() => {
              playSoftClick(state.soundEnabled);
              setActiveTab('hydration');
            }}
            className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-[16px] px-3 py-2 font-display text-sm font-bold transition-all whitespace-nowrap ${
              activeTab === 'hydration'
                ? 'bg-gradient-to-r from-[#38BDF8] to-[#2DD4BF] text-white shadow-[0_3px_0_0_#0284C7]'
                : 'text-[#0369A1] hover:bg-[#F0F9FF]'
            }`}
          >
            <Droplets className="h-4 w-4 shrink-0" />
            <span>Hidratação</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                activeTab === 'hydration'
                  ? 'bg-white/25 text-white'
                  : 'bg-[#E0F2FE] text-[#0369A1]'
              }`}
            >
              {filledBottlesCount}/4
            </span>
          </button>
        </nav>

        {/* Secret Stage Pending Banner */}
        {awaitingSecretStage && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[22px] border-2 border-[#DBC7FA] bg-gradient-to-r from-[#F6F0FF] via-[#FFF0F6] to-[#E0F2FE] px-4 py-3 shadow-sm">
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-[#5B21B6]">
                Fase Secreta Desbloqueada (Nível 1 → Nível 2)!
              </p>
              <p className="text-xs font-semibold text-[#7A4E64]">
                Complete o mini-desafio da chuva de gotinhas para subir ao Nível 2 e ganhar o Lacinho Rosa.
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenSecretStage}
              className="jelly-btn jelly-btn-lilac inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0 sm:text-sm"
            >
              <Sparkles className="h-4 w-4" />
              Jogar agora
            </button>
          </div>
        )}

        {/* Active Main Content */}
        {activeTab === 'home' ? (
          <main className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <TamagotchiStage
                petName={state.petName}
                mood={currentMood}
                accessories={validActiveAccessories}
                hydrationStage={hydrationStage}
                nextPendingMed={nextPendingMed}
                allDoneToday={allDoneToday}
                kittensAwake={allDoneToday || hoppingKitten !== null || moodOverride === 'celebrate'}
                shepardLoving={shepardLoving}
                shepardKissing={shepardKissing}
                kissesRemaining={Math.max(
                  0,
                  (state.xpRules.maxKissesPerDay ?? 3) - state.kissesUsedToday
                )}
                maxKissesPerDay={Math.max(1, state.xpRules.maxKissesPerDay ?? 3)}
                hoppingKitten={hoppingKitten}
                floatingRewards={floatingRewards}
                floatingHearts={floatingHearts}
                confetti={confetti}
                onPetPotato={handlePetPotato}
                onPetKitten={handlePetKitten}
                onQuickPetAll={handleQuickPetAll}
                onShepardKiss={handleShepardKiss}
                onOpenWardrobe={() => setWardrobeOpen(true)}
                guitarGiftClaimed={state.guitarGiftClaimed}
                guitarOnStand={state.guitarOnStand || !validActiveAccessories.includes('guitar')}
                miniPlayerOpen={miniPlayerOpen}
                musicPlaying={isMusicPlaying}
                guitarStrumming={guitarStrumming}
                onOpenGift={handleOpenGift}
                onToggleMiniPlayer={() => {
                  playSoftClick(state.soundEnabled);
                  setMiniPlayerOpen((prev) => !prev);
                }}
                onStrumGuitar={handleStrumGuitar}
                onToggleGuitarStand={handleToggleGuitarStand}
                statusMessage={statusMessage}
                level={levelInfo.level}
                hp={state.hp}
                maxHp={state.maxHp}
                overhealGlow={overhealGlow}
              />
            </div>

            <div className="lg:col-span-5">
              <MedicationList
                medications={state.medications}
                history={state.history}
                xpRules={state.xpRules}
                remindersEnabled={state.remindersEnabled && notificationStatus === 'granted'}
                onEnableReminders={handleToggleReminders}
                onTakeMedication={handleTakeMedication}
                onUndoMedication={handleUndoMedication}
                onOpenSettings={handleOpenSettings}
                dateLabel={friendlyDate}
              />
            </div>
          </main>
        ) : (
          <main>
            <HydrationTab
              petName={state.petName}
              accessories={validActiveAccessories}
              waterBottlesToday={state.waterBottlesToday}
              xpRules={state.xpRules}
              musicPlaying={isMusicPlaying}
              musicMode={state.musicMode}
              secretStageCompleted={state.secretStageCompleted}
              onToggleBottle={handleToggleWaterBottle}
              onResetBottles={handleResetWaterBottles}
              onToggleLullaby={handleToggleLullaby}
              onOpenWaterSettings={() => handleOpenSettings('xp')}
              onOpenSecretStage={handleOpenSecretStage}
            />
          </main>
        )}

        {/* Clean wrapped footer — never clips on narrow viewports */}
        <footer className="mt-7 px-3 text-center text-xs font-semibold leading-relaxed text-[#7A4E64]">
          Feito com carinho para a {state.playerName} · Reset diário automático mantendo nível,
          XP, regras personalizadas e acessórios salvos neste navegador.
        </footer>
      </div>

      {/* Modals */}
      <WardrobeModal
        open={wardrobeOpen}
        onClose={() => setWardrobeOpen(false)}
        level={levelInfo.level}
        guitarGiftClaimed={state.guitarGiftClaimed}
        activeAccessories={validActiveAccessories}
        onToggleAccessory={handleToggleAccessory}
        onEquipAllUnlocked={handleEquipAllUnlocked}
      />

      <SettingsModal
        open={settingsOpen}
        initialTab={settingsTab}
        onClose={() => setSettingsOpen(false)}
        playerName={state.playerName}
        petName={state.petName}
        soundEnabled={state.soundEnabled}
        remindersEnabled={state.remindersEnabled}
        notificationPermission={notificationStatus}
        medications={state.medications}
        xpRules={state.xpRules}
        onSaveProfile={handleSaveProfile}
        onSaveXpRules={handleSaveXpRules}
        onToggleSound={handleToggleSound}
        onToggleReminders={handleToggleReminders}
        onTestNotification={handleTestNotification}
        onAddMedication={handleAddMedication}
        onUpdateMedication={handleUpdateMedication}
        onMoveMedication={handleMoveMedication}
        onDeleteMedication={handleDeleteMedication}
        onSimulateNewDay={handleSimulateNewDay}
        onTestLevelUp={handleTestLevelUp}
        onOpenSecretStage={handleOpenSecretStage}
        onRestoreDefaults={handleRestoreDefaults}
      />

      <SecretStageModal
        open={secretStageOpen}
        accessories={validActiveAccessories}
        onPlayCatch={() => playGameCatch(state.soundEnabled)}
        onPlayBump={() => playGameBump(state.soundEnabled)}
        onWin={handleSecretStageWin}
        onLoseOpenHydration={handleSecretStageLose}
        onClose={() => setSecretStageOpen(false)}
      />

      <ShepardGiftModal
        open={giftModalOpen}
        alreadyClaimed={state.guitarGiftClaimed}
        accessories={validActiveAccessories}
        onPlayOpenSound={() => playGiftOpenSound(state.soundEnabled)}
        onClaimGift={handleClaimGuitarGift}
        onOpenMiniPlayer={handleOpenMiniPlayerFromGift}
        onClose={() => setGiftModalOpen(false)}
      />

      <AcousticMiniPlayer
        open={miniPlayerOpen}
        playing={isMusicPlaying}
        musicMode={state.musicMode}
        musicVolume={state.musicVolume}
        onTogglePlay={handleToggleMusic}
        onChangeMode={handleSetMusicMode}
        onChangeVolume={handleSetMusicVolume}
        onStrumSample={handleStrumGuitar}
        guitarOnStand={state.guitarOnStand || !validActiveAccessories.includes('guitar')}
        onToggleGuitarStand={state.guitarGiftClaimed ? handleToggleGuitarStand : undefined}
        onClose={() => setMiniPlayerOpen(false)}
      />

      <LevelUpModal
        level={levelUpData?.level ?? null}
        unlockedAccessory={levelUpData?.accessory ?? null}
        activeAccessories={validActiveAccessories}
        onClose={() => setLevelUpData(null)}
      />

      <ShepardHydrationNotice
        visible={
          !showSplash &&
          !state.hydrationNoticeSeen &&
          !secretStageOpen &&
          !giftModalOpen &&
          !settingsOpen &&
          !wardrobeOpen &&
          !miniPlayerOpen
        }
        onViewNow={handleViewHydrationFromNotice}
        onDismiss={handleDismissHydrationNotice}
        onPetShepard={() => playMeow(state.soundEnabled, 0.9)}
      />

      {showSplash && (
        <SplashScreen
          onFinish={handleFinishSplash}
          onPetSound={() => playMeow(state.soundEnabled, 0.9)}
        />
      )}
    </div>
  );
}
