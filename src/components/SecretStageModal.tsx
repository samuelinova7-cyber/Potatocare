import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Droplets, Heart, Sparkles, X } from 'lucide-react';
import type { AccessoryId } from '../types';
import { PotatoCharacter } from './PotatoCharacter';
import { KittenCharacter } from './KittenCharacter';

interface FallingItem {
  id: number;
  x: number; // 0..100 %
  y: number; // 0..100 %
  speed: number;
  kind: 'drop' | 'cloud';
}

interface SecretStageModalProps {
  open: boolean;
  accessories: AccessoryId[];
  onPlayCatch: () => void;
  onPlayBump: () => void;
  onWin: () => void;
  onLoseOpenHydration: () => void;
  onClose: () => void;
}

const GAME_DURATION_SEC = 12;
const TARGET_DROPS = 6;

export function SecretStageModal({
  open,
  accessories,
  onPlayCatch,
  onPlayBump,
  onWin,
  onLoseOpenHydration,
  onClose,
}: SecretStageModalProps) {
  const [phase, setPhase] = useState<'intro' | 'playing' | 'won' | 'lost'>('intro');
  const [playerX, setPlayerX] = useState(50);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION_SEC);
  const [items, setItems] = useState<FallingItem[]>([]);

  const playerXRef = useRef(50);
  const livesRef = useRef(3);
  const scoreRef = useRef(0);
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const keysRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });
  const nextIdRef = useRef(1);

  useEffect(() => {
    if (open) {
      setPhase('intro');
      setPlayerX(50);
      playerXRef.current = 50;
      setLives(3);
      livesRef.current = 3;
      setScore(0);
      scoreRef.current = 0;
      setTimeLeft(GAME_DURATION_SEC);
      setItems([]);
    }
  }, [open]);

  const moveBy = useCallback((delta: number) => {
    const next = Math.max(12, Math.min(88, playerXRef.current + delta));
    playerXRef.current = next;
    setPlayerX(next);
  }, []);

  // Keyboard arrow control
  useEffect(() => {
    if (!open || phase !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      keysRef.current = { left: false, right: false };
    };
  }, [open, phase]);

  // Main lightweight game loop
  useEffect(() => {
    if (!open || phase !== 'playing') return;

    let rafId = 0;
    let lastTime = performance.now();
    let spawnAcc = 0;
    let timeAcc = 0;
    let ended = false;
    let currentItems: FallingItem[] = [];

    const loop = (now: number) => {
      if (ended) return;
      const dt = Math.min((now - lastTime) / 1000, 0.06);
      lastTime = now;

      // Move Potato with keys
      if (keysRef.current.left) moveBy(-75 * dt);
      if (keysRef.current.right) moveBy(75 * dt);

      // Spawn falling droplets & sleepy clouds
      spawnAcc += dt;
      if (spawnAcc >= 0.62) {
        spawnAcc = 0;
        const isCloud = Math.random() < 0.36;
        currentItems.push({
          id: nextIdRef.current++,
          x: 12 + Math.random() * 76,
          y: -8,
          speed: isCloud ? 30 + Math.random() * 14 : 34 + Math.random() * 14,
          kind: isCloud ? 'cloud' : 'drop',
        });
      }

      // Advance & collide
      const surviving: FallingItem[] = [];
      for (const item of currentItems) {
        const ny = item.y + item.speed * dt;
        const hitY = ny >= 68 && ny <= 91;
        const hitX = Math.abs(item.x - playerXRef.current) < 13.5;

        if (hitY && hitX) {
          if (item.kind === 'drop') {
            scoreRef.current += 1;
            setScore(scoreRef.current);
            onPlayCatch();
            if (scoreRef.current >= TARGET_DROPS) {
              ended = true;
              setItems([]);
              setPhase('won');
              return;
            }
          } else {
            livesRef.current -= 1;
            setLives(Math.max(0, livesRef.current));
            onPlayBump();
            if (livesRef.current <= 0) {
              ended = true;
              setItems([]);
              setPhase('lost');
              return;
            }
          }
          continue;
        }

        if (ny < 108) {
          surviving.push({ ...item, y: ny });
        }
      }

      currentItems = surviving;
      setItems([...currentItems]);

      // Countdown timer
      timeAcc += dt;
      if (timeAcc >= 0.1) {
        const left = Math.max(0, timeLeft - timeAcc);
        // Track elapsed accurately via functional state
        timeAcc = 0;
        setTimeLeft((prev) => {
          const next = Math.max(0, +(prev - 0.1).toFixed(1));
          if (next <= 0 && !ended) {
            ended = true;
            setPhase('won');
          }
          return next;
        });
        void left;
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [open, phase, moveBy, onPlayCatch, onPlayBump]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'playing' || !arenaRef.current) return;
    const rect = arenaRef.current.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(12, Math.min(88, pct));
    playerXRef.current = clamped;
    setPlayerX(clamped);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#321A30]/60 p-3 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Fase Secreta Desbloqueada"
    >
      <div className="anim-modal-in relative w-full max-w-md overflow-hidden rounded-[30px] border-4 border-[#FFE07D] bg-gradient-to-b from-[#FFF8FC] via-[#F2F7FF] to-[#FFFDF5] p-5 shadow-2xl">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#7A4E64] hover:bg-white/80"
          aria-label="Fechar"
        >
          <X className="h-5 w-5" />
        </button>

        {phase === 'intro' && (
          <div className="text-center">
            <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FF75A8] via-[#B185F0] to-[#38BDF8] px-4 py-1 font-display text-xs font-bold text-white shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Fase Secreta Desbloqueada!
            </div>

            <h2 className="mt-3 font-display text-2xl font-bold text-[#4A2538]">
              Chuva de Gotinhas
            </h2>
            <p className="mt-1 text-xs font-semibold leading-relaxed text-[#7A4E64]">
              Antes de subir para o <strong className="text-[#D9467B]">Nível 2</strong>, pegue{' '}
              <strong className="text-[#0284C7]">{TARGET_DROPS} gotinhas</strong> azuis e desvie
              das nuvens sonolentas!
            </p>

            {/* Cheering Squad */}
            <div className="my-4 flex items-end justify-center gap-2">
              <KittenCharacter
                variant="shepard"
                name="Shepard"
                sleeping={false}
                hopping={false}
                loving={true}
                onClick={() => {}}
                size={62}
              />
              <PotatoCharacter
                mood="happy"
                accessories={accessories}
                interactive={false}
                size={96}
              />
              <KittenCharacter
                variant="naely"
                name="Naely"
                sleeping={false}
                hopping={false}
                onClick={() => {}}
                size={56}
              />
              <KittenCharacter
                variant="naya"
                name="Nayan"
                sleeping={false}
                hopping={false}
                onClick={() => {}}
                size={56}
              />
            </div>

            <button
              type="button"
              onClick={() => setPhase('playing')}
              className="jelly-btn jelly-btn-pink min-h-[46px] w-full rounded-2xl text-base font-bold"
            >
              Começar Fase Secreta!
            </button>
          </div>
        )}

        {phase === 'playing' && (
          <div>
            {/* Mini HUD */}
            <div className="mb-2 flex items-center justify-between pr-8 text-xs font-bold text-[#4A2538]">
              <span className="inline-flex items-center gap-1 tabular-nums text-[#0284C7]">
                <Droplets className="h-4 w-4 fill-[#38BDF8] text-[#0284C7]" />
                {score}/{TARGET_DROPS}
              </span>
              <span className="tabular-nums text-[#7A4E64]">{timeLeft.toFixed(1)}s</span>
              <span className="inline-flex items-center gap-0.5">
                {[0, 1, 2].map((i) => (
                  <Heart
                    key={i}
                    className={`h-4 w-4 ${
                      i < lives
                        ? 'fill-[#FF5C96] text-[#D9467B]'
                        : 'fill-[#EEDCE5] text-[#D8BFC9]'
                    }`}
                  />
                ))}
              </span>
            </div>

            {/* Game Arena */}
            <div
              ref={arenaRef}
              onPointerMove={handlePointerMove}
              onPointerDown={handlePointerMove}
              className="relative h-64 w-full touch-none select-none overflow-hidden rounded-[22px] border-2 border-[#BCE5FA]"
              style={{
                background: 'linear-gradient(180deg, #E8F6FF 0%, #FFF2F8 75%, #FCE8F3 100%)',
              }}
            >
              {/* Falling droplets & clouds */}
              {items.map((item) => (
                <div
                  key={item.id}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${item.x}%`, top: `${item.y}%` }}
                >
                  {item.kind === 'drop' ? (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/80 shadow-sm">
                      <Droplets className="h-6 w-6 fill-[#38BDF8] text-[#0284C7]" />
                    </div>
                  ) : (
                    <svg width="38" height="28" viewBox="0 0 64 40" fill="#8B6E99">
                      <path d="M18 36H48C54.6 36 60 30.8 60 24.5C60 18.7 55.6 13.9 50 13.1C48.3 6.7 42.5 2 35.6 2C28 2 21.7 7.7 20.9 15.1C20.2 15 19.6 14.9 18.9 14.9C11.8 14.9 6 20.4 6 27.3C6 32.1 11.4 36 18 36Z" />
                      <circle cx="26" cy="22" r="2.2" fill="#FFF" />
                      <circle cx="38" cy="22" r="2.2" fill="#FFF" />
                    </svg>
                  )}
                </div>
              ))}

              {/* Potato player */}
              <div
                className="pointer-events-none absolute bottom-1 -translate-x-1/2"
                style={{ left: `${playerX}%` }}
              >
                <PotatoCharacter
                  mood="happy"
                  accessories={accessories}
                  hydrationStage="fresh"
                  interactive={false}
                  size={74}
                />
              </div>
            </div>

            {/* Mobile Left / Right Touch Controls */}
            <div className="mt-3 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => moveBy(-16)}
                className="jelly-btn jelly-btn-cream inline-flex h-12 w-20 items-center justify-center rounded-2xl text-[#4A2538]"
                aria-label="Mover Potato para esquerda"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <span className="text-[11px] font-bold text-[#7A4E64]">
                Arraste ou use setas
              </span>
              <button
                type="button"
                onClick={() => moveBy(16)}
                className="jelly-btn jelly-btn-cream inline-flex h-12 w-20 items-center justify-center rounded-2xl text-[#4A2538]"
                aria-label="Mover Potato para direita"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>
          </div>
        )}

        {phase === 'won' && (
          <div className="text-center">
            <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-4 py-1 font-display text-xs font-bold text-[#166534]">
              <Sparkles className="h-3.5 w-3.5" />
              Fase Secreta Concluída!
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#4A2538]">
              Nível 2 Desbloqueado!
            </h2>
            <div className="my-2 flex justify-center">
              <PotatoCharacter
                mood="radiant"
                accessories={Array.from(new Set([...accessories, 'bow']))}
                hydrationStage="glowing"
                interactive={false}
                size={130}
              />
            </div>
            <p className="text-xs font-semibold leading-relaxed text-[#7A4E64]">
              A Potato ganhou o <strong className="text-[#D9467B]">Lacinho Rosa</strong> e
              liberou a nova aba de <strong className="text-[#0284C7]">Hidratação</strong> +
              Música para Dormir!
            </p>
            <button
              type="button"
              onClick={onWin}
              className="jelly-btn jelly-btn-mint mt-4 min-h-[46px] w-full rounded-2xl text-sm font-bold"
            >
              Celebrar e conhecer Hidratação!
            </button>
          </div>
        )}

        {phase === 'lost' && (
          <div className="text-center">
            <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-[#E8F6FF] px-4 py-1 font-display text-xs font-bold text-[#0369A1]">
              <Heart className="h-3.5 w-3.5 fill-[#FF5C96] text-[#FF5C96]" />
              Recadinho do Shepard
            </div>
            <div className="my-2 flex justify-center">
              <KittenCharacter
                variant="shepard"
                name="Shepard"
                sleeping={false}
                hopping={false}
                loving={true}
                onClick={() => {}}
                size={104}
              />
            </div>
            <h2 className="font-display text-xl font-bold text-[#4A2538]">
              Tudo bem, minha Potato!
            </h2>
            <p className="mt-1.5 text-xs font-semibold leading-relaxed text-[#7A4E64]">
              Você não perdeu nenhum XP! Até estrelas precisam de um gole de água e descanso.
              Desbloqueei a aba de <strong className="text-[#0284C7]">Hidratação</strong> para
              cuidarmos de você juntos!
            </p>
            <button
              type="button"
              onClick={onLoseOpenHydration}
              className="jelly-btn jelly-btn-pink mt-4 min-h-[46px] w-full rounded-2xl text-sm font-bold"
            >
              Ir para a aba Hidratação
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
