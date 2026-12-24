import { useEffect, useRef } from 'react';

interface SnowPhysicsCanvasProps {
  /** Logical diameter in CSS pixels */
  size: number;
  /** Density multiplier (0.4 to 1.8) */
  density: number;
  /** Primary snow color matching current palette */
  snowColor?: string;
}

interface Snowflake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  driftPhase: number;
  driftSpeed: number;
  driftAmp: number;
  alpha: number;
  sparkle: boolean;
}

function createFlake(cx: number, cy: number, radius: number, scatter = true): Snowflake {
  const depth = 0.35 + Math.random() * 0.65;
  const r = (0.8 + Math.random() * 2.1) * (0.6 + depth * 0.55);
  const angle = Math.random() * Math.PI * 2;
  const dist = Math.sqrt(Math.random()) * (radius * 0.94);

  return {
    x: scatter ? cx + Math.cos(angle) * dist : cx + (Math.random() - 0.5) * radius * 1.85,
    y: scatter ? cy + Math.sin(angle) * dist : cy - radius * (0.72 + Math.random() * 0.25),
    r,
    speedY: (0.28 + Math.random() * 0.42) * (0.55 + depth * 0.65),
    driftPhase: Math.random() * Math.PI * 2,
    driftSpeed: 0.01 + Math.random() * 0.018,
    driftAmp: 0.14 + Math.random() * 0.26,
    alpha: (0.35 + Math.random() * 0.52) * (0.65 + depth * 0.35),
    sparkle: Math.random() < 0.15,
  };
}

/**
 * Peaceful continuous falling snow clipped cleanly inside the circular glass dome.
 */
export function SnowPhysicsCanvas({
  size,
  density,
  snowColor = '#f4eae3',
}: SnowPhysicsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const flakesRef = useRef<Snowflake[]>([]);
  const densityRef = useRef(density);
  const colorRef = useRef(snowColor);
  const sizeRef = useRef(size);

  densityRef.current = density;
  colorRef.current = snowColor;
  sizeRef.current = size;

  useEffect(() => {
    const targetCount = Math.round(95 * densityRef.current);
    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 4;
    const current = flakesRef.current;

    if (current.length === 0) {
      for (let i = 0; i < targetCount; i++) {
        current.push(createFlake(cx, cy, radius, true));
      }
    } else if (current.length < targetCount) {
      const toAdd = targetCount - current.length;
      for (let i = 0; i < toAdd; i++) {
        current.push(createFlake(cx, cy, radius, true));
      }
    } else if (current.length > targetCount) {
      flakesRef.current = current.slice(0, targetCount);
    }
  }, [density, size]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTime = performance.now();
    let tick = 0;

    const step = (now: number) => {
      const dt = Math.min(2.2, Math.max(0.5, (now - lastTime) / 16.6667));
      lastTime = now;
      tick += dt;

      const logicalSize = sizeRef.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pxSize = Math.round(logicalSize * dpr);

      if (canvas.width !== pxSize || canvas.height !== pxSize) {
        canvas.width = pxSize;
        canvas.height = pxSize;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, logicalSize, logicalSize);

      const cx = logicalSize / 2;
      const cy = logicalSize / 2;
      const R = logicalSize / 2 - 5;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();

      const motionScale = prefersReducedMotion ? 0.3 : 1;
      const flakes = flakesRef.current;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.driftPhase += f.driftSpeed * dt * motionScale;
        f.x += Math.sin(f.driftPhase) * f.driftAmp * dt * motionScale;
        f.y += f.speedY * dt * motionScale;

        // Recycle smoothly from top arc once a flake reaches the snowbank or bottom rim
        const dx = f.x - cx;
        const maxBottom =
          Math.abs(dx) < R
            ? cy + Math.sqrt(Math.max(0, R * R - dx * dx)) - 10
            : cy + R;

        if (f.y > maxBottom) {
          const topAngle = -Math.PI * (0.14 + Math.random() * 0.72);
          const spawnR = R * (0.72 + Math.random() * 0.24);
          f.x = cx + Math.cos(topAngle) * spawnR;
          f.y = cy + Math.sin(topAngle) * spawnR;
          f.driftPhase = Math.random() * Math.PI * 2;
        }

        const twinkle =
          f.sparkle && Math.sin(tick * 0.055 + i * 1.9) > 0.7 ? 1.2 : 1;
        ctx.globalAlpha = Math.min(0.95, f.alpha * twinkle);
        ctx.fillStyle = colorRef.current;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.restore();

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full rounded-full"
    />
  );
}
