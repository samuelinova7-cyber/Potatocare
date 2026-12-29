import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  rot: number;
  rotSpeed: number;
  kind: 'heart' | 'star' | 'dot';
  color: string;
  alpha: number;
}

const COLORS = ['#FF9FC2', '#FFC4DC', '#FFFFFF', '#FFE082', '#D8B4FE'];

function drawHeart(ctx: CanvasRenderingContext2D, size: number) {
  ctx.beginPath();
  const s = size / 2;
  ctx.moveTo(0, s * 0.72);
  ctx.bezierCurveTo(-s * 1.15, s * 0.08, -s * 1.15, -s * 0.92, 0, -s * 0.3);
  ctx.bezierCurveTo(s * 1.15, -s * 0.92, s * 1.15, s * 0.08, 0, s * 0.72);
  ctx.closePath();
  ctx.fill();
}

function drawStar(ctx: CanvasRenderingContext2D, size: number) {
  ctx.beginPath();
  const outer = size * 0.56;
  const inner = size * 0.22;
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / 4) * i - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

export function AmbientBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const count = width < 640 ? 22 : 34;
    const particles: Particle[] = Array.from({ length: count }).map((_, i) => {
      const roll = i % 5;
      const kind: Particle['kind'] = roll === 0 || roll === 2 ? 'heart' : roll === 1 || roll === 3 ? 'star' : 'dot';
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        size: kind === 'heart' ? 10 + Math.random() * 11 : kind === 'star' ? 9 + Math.random() * 9 : 4 + Math.random() * 4,
        speedY: 16 + Math.random() * 24,
        swayAmp: 12 + Math.random() * 20,
        swaySpeed: 0.4 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        rot: (Math.random() - 0.5) * 0.6,
        rotSpeed: (Math.random() - 0.5) * 0.45,
        kind,
        color: COLORS[i % COLORS.length],
        alpha: 0.34 + Math.random() * 0.4,
      };
    });

    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (!prefersReduced) {
          p.y -= p.speedY * dt;
          p.phase += p.swaySpeed * dt;
          p.rot += p.rotSpeed * dt;
          if (p.y < -30) {
            p.y = height + 30;
            p.x = Math.random() * width;
          }
        }

        const drawX = p.x + Math.sin(p.phase) * p.swayAmp;

        ctx.save();
        ctx.translate(drawX, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        if (p.kind === 'heart') {
          drawHeart(ctx, p.size);
        } else if (p.kind === 'star') {
          drawStar(ctx, p.size);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0"
      aria-hidden="true"
    />
  );
}
