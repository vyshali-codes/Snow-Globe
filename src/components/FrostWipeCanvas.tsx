import React, { useCallback, useEffect, useRef, useState } from 'react';

interface FrostWipeCanvasProps {
  /** Logical diameter of the globe sphere */
  size: number;
  /** Frost base hex color */
  frostColor: string;
  /** Dark text/icon color stamped on the frost */
  frostInk: string;
  /** Prompt text inside State 1 */
  promptText: string;
  /** Key incremented on Replay to repaint fresh frost */
  resetToken: number;
  /** Active when card is in 'covered' state */
  active: boolean;
  /** Triggered as user wipes (plays soft frost brush sound + subtle snow stir) */
  onWipeMove?: (dx: number, dy: number) => void;
  /** Triggered when user finishes wiping or taps to reveal */
  onReveal: () => void;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function FrostWipeCanvas({
  size,
  frostColor,
  frostInk,
  promptText,
  resetToken,
  active,
  onWipeMove,
  onReveal,
}: FrostWipeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wipingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const downPointRef = useRef<{ x: number; y: number } | null>(null);
  const totalMovedRef = useRef(0);
  const revealedRef = useRef(false);
  const sampleCounterRef = useRef(0);
  const [wipeProgress, setWipeProgress] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);

  // Paint the grainy risograph frosted glass cover matching Screenshot 1
  const paintFrost = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || size <= 0) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = Math.round(size * dpr);
    canvas.width = px;
    canvas.height = px;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, px, px);

    // Clip to circular dome
    const cx = px / 2;
    const cy = px / 2;
    const r = px / 2 - 2 * dpr;

    const [br, bg, bb] = hexToRgb(frostColor);

    // Generate authentic analog speckled grain on an ImageData buffer
    const img = ctx.createImageData(px, px);
    const data = img.data;
    const rSq = r * r;

    for (let y = 0; y < px; y++) {
      const dy = y - cy;
      for (let x = 0; x < px; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= rSq) {
          const idx = (y * px + x) * 4;
          // Layered speckled grain imitating the Figma risograph frost fill
          const n1 = (Math.random() - 0.5) * 68;
          const speck = Math.random() < 0.08 ? -42 : Math.random() < 0.07 ? 32 : 0;
          const vignette = (dx * dx + dy * dy) / rSq;
          const edgeShade = -vignette * 14;
          const delta = n1 + speck + edgeShade;

          data[idx] = Math.max(0, Math.min(255, br + delta));
          data[idx + 1] = Math.max(0, Math.min(255, bg + delta));
          data[idx + 2] = Math.max(0, Math.min(255, bb + delta));
          data[idx + 3] = 255;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    revealedRef.current = false;
    setWipeProgress(0);
    setFadingOut(false);
  }, [frostColor, size]);

  useEffect(() => {
    paintFrost();
  }, [paintFrost, resetToken]);

  const measureErasedRatio = useCallback((): number => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return 0;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const r = w * 0.44;
    const rSq = r * r;
    const step = Math.max(6, Math.floor(w / 44));

    const data = ctx.getImageData(0, 0, w, h).data;
    let total = 0;
    let cleared = 0;

    for (let y = 0; y < h; y += step) {
      const dy = y - cy;
      for (let x = 0; x < w; x += step) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= rSq) {
          total++;
          const alpha = data[(y * w + x) * 4 + 3];
          if (alpha < 90) cleared++;
        }
      }
    }

    return total > 0 ? cleared / total : 0;
  }, []);

  const eraseAt = useCallback(
    (x: number, y: number, prev: { x: number; y: number } | null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = canvas.width / size;
      const brushRadius = size * 0.145 * dpr;

      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';

      const stampChalk = (px: number, py: number) => {
        const gx = px * dpr;
        const gy = py * dpr;
        const grad = ctx.createRadialGradient(gx, gy, brushRadius * 0.25, gx, gy, brushRadius);
        grad.addColorStop(0, 'rgba(0,0,0,0.96)');
        grad.addColorStop(0.68, 'rgba(0,0,0,0.75)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(gx, gy, brushRadius, 0, Math.PI * 2);
        ctx.fill();

        // Scattered chalky grain flecks around the stroke edge
        for (let i = 0; i < 6; i++) {
          const ang = Math.random() * Math.PI * 2;
          const dist = brushRadius * (0.65 + Math.random() * 0.55);
          const sr = (2 + Math.random() * 5) * dpr;
          ctx.fillStyle = `rgba(0,0,0,${0.35 + Math.random() * 0.45})`;
          ctx.beginPath();
          ctx.arc(gx + Math.cos(ang) * dist, gy + Math.sin(ang) * dist, sr, 0, Math.PI * 2);
          ctx.fill();
        }
      };

      if (prev) {
        const dist = Math.hypot(x - prev.x, y - prev.y);
        const steps = Math.max(1, Math.ceil(dist / 8));
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          stampChalk(prev.x + (x - prev.x) * t, prev.y + (y - prev.y) * t);
        }
      } else {
        stampChalk(x, y);
      }

      ctx.restore();

      sampleCounterRef.current += 1;
      if (sampleCounterRef.current % 3 === 0) {
        const ratio = measureErasedRatio();
        setWipeProgress(ratio);
        if (ratio >= 0.36 && !revealedRef.current) {
          revealedRef.current = true;
          setFadingOut(true);
          window.setTimeout(() => {
            onReveal();
          }, 340);
        }
      }
    },
    [measureErasedRatio, onReveal, size]
  );

  const getLocalPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * size,
      y: ((e.clientY - rect.top) / rect.height) * size,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!active || revealedRef.current) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getLocalPos(e);
    wipingRef.current = true;
    lastPointRef.current = pt;
    downPointRef.current = pt;
    totalMovedRef.current = 0;
    eraseAt(pt.x, pt.y, null);
    onWipeMove?.(0, 0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!active || !wipingRef.current || revealedRef.current) return;
    e.stopPropagation();
    const pt = getLocalPos(e);
    const prev = lastPointRef.current;
    if (prev) {
      const dx = pt.x - prev.x;
      const dy = pt.y - prev.y;
      totalMovedRef.current += Math.hypot(dx, dy);
      eraseAt(pt.x, pt.y, prev);
      onWipeMove?.(dx, dy);
    }
    lastPointRef.current = pt;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!wipingRef.current) return;
    e.stopPropagation();
    wipingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer already released
    }

    // Quick tap/click (minimal drag) reveals smoothly as requested
    if (totalMovedRef.current < 10 && !revealedRef.current) {
      revealedRef.current = true;
      setFadingOut(true);
      window.setTimeout(() => {
        onReveal();
      }, 320);
    }
    lastPointRef.current = null;
    downPointRef.current = null;
  };

  const promptOpacity = fadingOut ? 0 : Math.max(0, 1 - wipeProgress * 2.8);

  return (
    <div
      className={`absolute inset-0 rounded-full transition-opacity duration-350 ${
        active && !fadingOut ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="h-full w-full touch-none rounded-full cursor-grab active:cursor-grabbing"
        aria-hidden="true"
      />

      {/* Hand-drawn "wipe to reveal" text & pointing hand matching Figma State 1 */}
      <div
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-200"
        style={{ opacity: promptOpacity, color: frostInk }}
      >
        <p className="font-typewriter text-[clamp(0.95rem,2.6vw,1.15rem)] tracking-[0.04em] leading-snug -mt-2">
          {promptText}
        </p>

        {/* Minimalist hand-drawn swipe gesture icon */}
        <svg
          width="58"
          height="64"
          viewBox="0 0 58 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mt-3.5 animate-wipe-hint"
          aria-hidden="true"
        >
          {/* Curved right arrow above fingertip */}
          <path
            d="M14 14.5C21 10.5 31 10 40 12.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M36.5 8.5L41 12.5L35.8 15.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Delicate line-art pointing hand */}
          <path
            d="M21 56C19.2 51.2 17.5 45.8 18.2 40.5C18.6 37.5 20.6 36.2 22.8 36.5L26 19.2C26.5 16.8 29.8 17.2 29.4 20L27.6 33.8"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M27.6 33.8C28.8 30.8 32.8 31.2 32.4 34.4L31.6 38.2"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M31.6 36.5C33 34 36.6 34.8 36.2 37.8L35.5 41.2"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M35.5 40.2C37 38.4 40 39.6 39.3 42.6C38.4 46.8 35.8 52.8 33 57.5"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M22.8 36.5L24.5 44.5"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}
