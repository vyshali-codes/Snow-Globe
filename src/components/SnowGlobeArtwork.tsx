import React, { useEffect, useRef, useState } from 'react';
import { GlobeState, PhotoFilter, PhotoItem, ThemePalette } from '../types';
import { FrostWipeCanvas } from './FrostWipeCanvas';
import { SnowPhysicsCanvas } from './SnowPhysicsCanvas';

interface SnowGlobeArtworkProps {
  globeState: GlobeState;
  photos: PhotoItem[];
  isFlipped: boolean;
  photoFilter: PhotoFilter;
  palette: ThemePalette;
  wipePrompt: string;
  snowDensity: number;
  resetToken: number;
  onReveal: () => void;
  onFlipPhoto: () => void;
  onWipeMove?: () => void;
}

export function SnowGlobeArtwork({
  globeState,
  photos,
  isFlipped,
  photoFilter,
  palette,
  wipePrompt,
  snowDensity,
  resetToken,
  onReveal,
  onFlipPhoto,
  onWipeMove,
}: SnowGlobeArtworkProps) {
  const globeWrapperRef = useRef<HTMLDivElement | null>(null);
  const [globeSize, setGlobeSize] = useState(296);

  useEffect(() => {
    const el = globeWrapperRef.current;
    if (!el) return;
    const update = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 120) setGlobeSize(Math.round(w));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const handleClick = () => {
    if (globeState === 'revealed') {
      onFlipPhoto();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (globeState === 'covered') {
        onReveal();
      } else {
        onFlipPhoto();
      }
    }
  };

  const frontPhoto = photos[0];
  const backPhoto = photos[1] ?? photos[0];

  const filterClass =
    photoFilter === 'bw'
      ? 'snow-filter-bw'
      : photoFilter === 'sepia'
      ? 'snow-filter-sepia'
      : 'snow-filter-color';

  const noiseId = `globe-ring-${palette.id}`;
  const bankNoiseId = `bank-grain-${palette.id}`;

  const photoTilt = isFlipped ? backPhoto?.tilt ?? 6 : frontPhoto?.tilt ?? -6.5;

  return (
    <div
      ref={globeWrapperRef}
      role="button"
      tabIndex={0}
      aria-label={
        globeState === 'covered'
          ? 'Frosted snow globe. Wipe across, tap, or press Enter to reveal the photo.'
          : `Snow globe showing ${isFlipped ? 'second' : 'first'} photo. Tap or press Enter to flip ${isFlipped ? 'back to the first' : 'to the second'} photo.`
      }
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className="relative mx-auto w-[min(74vw,270px)] sm:w-[min(37dvh,318px)] md:w-[min(39dvh,342px)] lg:w-[min(38dvh,332px)] select-none outline-none focus-visible:ring-2 focus-visible:ring-[#f1e4dc]/70 focus-visible:ring-offset-8 focus-visible:ring-offset-transparent rounded-full"
      style={{
        cursor: globeState === 'revealed' ? 'pointer' : 'grab',
      }}
    >
      {/* Glass sphere dome */}
      <div className="relative aspect-square w-full">
        {/* Inner dome backdrop */}
        <div
          className="absolute inset-[2px] rounded-full overflow-hidden"
          style={{
            background: `radial-gradient(circle at 46% 36%, ${palette.globeInnerBg} 0%, ${palette.globeInnerRim} 92%)`,
          }}
        >
          {/* Gentle falling snow drifting peacefully behind the crisp clear photo */}
          <SnowPhysicsCanvas
            size={globeSize}
            density={snowDensity}
            snowColor={palette.inkColor}
          />

          {/* Clear two-sided flipping polaroid photo inside the globe */}
          {frontPhoto && (
            <div className="absolute inset-0 z-10 flex items-center justify-center">
              <div
                className="flip-perspective transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  width: '60%',
                  aspectRatio: '1 / 1',
                  transform:
                    globeState === 'revealed'
                      ? `translateY(1%) rotate(${photoTilt}deg) scale(1)`
                      : `translateY(3%) rotate(${(frontPhoto.tilt ?? -6.5) - 1.5}deg) scale(0.96)`,
                }}
              >
                <div
                  className="flip-inner"
                  style={{
                    transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                  }}
                >
                  {/* Front face (Photo 1) */}
                  <div className="flip-face photo-frame-clear p-[5px] sm:p-[6px]">
                    <div className="relative h-full w-full overflow-hidden bg-[#eae3de]">
                      <img
                        src={frontPhoto.src}
                        alt={frontPhoto.caption || 'First photo inside snow globe'}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className={`h-full w-full object-cover ${filterClass}`}
                      />
                    </div>
                  </div>

                  {/* Back face (Photo 2) */}
                  <div className="flip-face flip-face-back photo-frame-clear p-[5px] sm:p-[6px]">
                    <div className="relative h-full w-full overflow-hidden bg-[#eae3de]">
                      <img
                        src={backPhoto.src}
                        alt={backPhoto.caption || 'Second photo inside snow globe'}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className={`h-full w-full object-cover ${filterClass}`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Three overlapping curved snowbanks inside the base of the dome */}
          <svg
            viewBox="0 0 300 300"
            className="pointer-events-none absolute inset-0 z-20 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <filter id={bankNoiseId} x="0%" y="0%" width="100%" height="100%">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.95"
                  numOctaves="2"
                  stitchTiles="stitch"
                  result="noise"
                />
                <feColorMatrix type="saturate" values="0" in="noise" result="mono" />
                <feComponentTransfer in="mono" result="soft">
                  <feFuncA type="linear" slope="0.24" />
                </feComponentTransfer>
                <feComposite in="soft" in2="SourceGraphic" operator="in" />
              </filter>
            </defs>

            {/* Left sweeping mound */}
            <path
              d="M -12 240 C 32 224, 72 232, 134 278 L 150 315 L -12 315 Z"
              fill={palette.snowbankMid}
            />
            {/* Right sweeping mound */}
            <path
              d="M 164 282 C 216 232, 260 220, 314 236 L 314 315 L 150 315 Z"
              fill={palette.snowbankMid}
            />
            {/* Center foreground mound overlapping both */}
            <path
              d="M 52 288 C 110 248, 190 248, 250 288 L 260 315 L 40 315 Z"
              fill={palette.snowbankLight}
            />
            {/* Subtle stippled texture over snowbanks */}
            <g filter={`url(#${bankNoiseId})`}>
              <path
                d="M -12 240 C 32 224, 72 232, 134 278 C 166 250, 212 226, 314 236 L 314 315 L -12 315 Z"
                fill="#2b1214"
              />
            </g>
          </svg>
        </div>

        {/* Wipeable grainy frosted glass overlay (State 1) */}
        <div className="absolute inset-[2px] z-30 rounded-full overflow-hidden">
          <FrostWipeCanvas
            size={globeSize - 4}
            frostColor={palette.frostColor}
            frostInk={palette.frostInk}
            promptText={wipePrompt}
            resetToken={resetToken}
            active={globeState === 'covered'}
            onWipeMove={onWipeMove}
            onReveal={onReveal}
          />
        </div>

        {/* Hand-drawn double concentric cream ring outline */}
        <svg
          viewBox="0 0 320 320"
          className="pointer-events-none absolute -inset-[3px] z-40 h-[calc(100%+6px)] w-[calc(100%+6px)]"
          aria-hidden="true"
        >
          <defs>
            <filter id={noiseId} x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.045"
                numOctaves="2"
                result="warp"
              />
              <feDisplacementMap in="SourceGraphic" in2="warp" scale="1.4" />
            </filter>
          </defs>
          <circle
            cx="159"
            cy="160.5"
            r="153.5"
            fill="none"
            stroke={palette.inkColor}
            strokeWidth="1.35"
            strokeOpacity="0.88"
            filter={`url(#${noiseId})`}
          />
          <circle
            cx="160.5"
            cy="159.5"
            r="151.5"
            fill="none"
            stroke={palette.inkColor}
            strokeWidth="1.6"
            strokeOpacity="0.96"
          />
        </svg>
      </div>

      {/* Flared pedestal base with ribbon bow & scalloped lace trim */}
      <div className="relative -mt-[21px] mx-auto w-[78%] pointer-events-none">
        <svg
          viewBox="0 0 260 96"
          className="block w-full h-auto overflow-visible"
          aria-hidden="true"
        >
          <ellipse
            cx="130"
            cy="88"
            rx="102"
            ry="8"
            fill={palette.pedestalShadow}
            opacity="0.45"
          />
          <path
            d="M 48 6 Q 130 30 212 6 L 236 74 Q 130 92 24 74 Z"
            fill={palette.pedestalBg}
          />
          <path
            d="M 48 6 Q 130 30 212 6"
            fill="none"
            stroke={palette.inkColor}
            strokeWidth="1.2"
            strokeOpacity="0.35"
          />
          <path
            d="M 25 74.5
               Q 32 82, 39 76.5 Q 46 84, 54 78.5 Q 62 86, 70 80.5
               Q 79 88, 87 82.2 Q 96 89.5, 104 83.4 Q 113 90.2, 122 83.8
               Q 130 90.5, 138 83.8 Q 147 90.2, 156 83.4 Q 164 89.5, 173 82.2
               Q 181 88, 190 80.5 Q 198 86, 206 78.5 Q 214 84, 221 76.5
               Q 228 82, 235 74.5"
            fill="none"
            stroke={palette.inkColor}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeOpacity="0.92"
          />
          {[47, 62, 78, 95, 113, 130, 147, 165, 182, 198, 213].map((cx, i) => {
            const norm = (cx - 130) / 100;
            const cy = 82.5 - norm * norm * 5.2;
            return (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r="1.15"
                fill={palette.inkColor}
                fillOpacity="0.7"
              />
            );
          })}
          <path
            d="M 38 41 Q 84 48 128 45"
            fill="none"
            stroke={palette.inkColor}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeOpacity="0.92"
          />
          <path
            d="M 132 45 Q 176 48 222 41"
            fill="none"
            stroke={palette.inkColor}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeOpacity="0.92"
          />
          <g
            fill="none"
            stroke={palette.inkColor}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.95"
          >
            <path d="M 129 44 C 118 30, 96 29, 100 41 C 103 49, 119 46, 129 44 Z" />
            <path d="M 131 44 C 142 30, 164 29, 160 41 C 157 49, 141 46, 131 44 Z" />
            <circle cx="130" cy="44" r="2.2" fill={palette.inkColor} />
            <path d="M 128 45 C 122 54, 116 61, 107 69" />
            <path d="M 132 45 C 138 54, 144 61, 152 69" />
          </g>
        </svg>
      </div>
    </div>
  );
}
