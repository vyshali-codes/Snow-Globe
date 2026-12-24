import React, { useRef } from 'react';
import { RotateCcw, RotateCw, Trash2 } from 'lucide-react';
import { DecorationItem, ThemePalette } from '../types';
import { StickerArt } from './StickerArt';

interface CardDecorationsProps {
  decorations: DecorationItem[];
  palette: ThemePalette;
  selectedId: string | null;
  readOnly?: boolean;
  containerRef: React.RefObject<HTMLElement | null>;
  onSelect: (id: string | null) => void;
  onUpdate: (id: string, patch: Partial<DecorationItem>) => void;
  onRemove: (id: string) => void;
}

const ITEM_SIZES: Record<DecorationItem['type'], { w: number; h: number }> = {
  'sticker-bear-santa': { w: 72, h: 92 },
  'sticker-gingerbread': { w: 74, h: 84 },
  'sticker-hot-cocoa': { w: 76, h: 82 },
  'sticker-snowman': { w: 72, h: 86 },
  'sticker-reindeer': { w: 68, h: 96 },
  'sticker-gift-bow': { w: 76, h: 76 },
  'sticker-penguin': { w: 70, h: 88 },
  'sticker-mitten': { w: 68, h: 84 },
  'sticker-cabin': { w: 86, h: 78 },
  'sticker-pine-sprig': { w: 84, h: 70 },
  'sticker-love-letter': { w: 84, h: 62 },
  'sticker-heart-cookie': { w: 72, h: 68 },
  'sticker-rose-bouquet': { w: 68, h: 88 },
  'sticker-cherries': { w: 68, h: 86 },
  'sticker-crescent-moon': { w: 66, h: 94 },
  'sticker-lantern': { w: 54, h: 92 },
  'sticker-shooting-star': { w: 88, h: 64 },
  'sticker-crystal-flake': { w: 72, h: 78 },
  'stamp-northpole': { w: 58, h: 68 },
  'stamp-postmark': { w: 86, h: 54 },
  'stamp-wax-seal': { w: 56, h: 56 },
  'stamp-airmail': { w: 84, h: 42 },
  'stamp-snowflake': { w: 56, h: 56 },
};

export function CardDecorations({
  decorations,
  palette,
  selectedId,
  readOnly = false,
  containerRef,
  onSelect,
  onUpdate,
  onRemove,
}: CardDecorationsProps) {
  const dragRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    width: number;
    height: number;
  } | null>(null);

  if (decorations.length === 0) return null;

  const handlePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    item: DecorationItem
  ) => {
    e.stopPropagation();
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    onSelect(item.id);
    dragRef.current = {
      id: item.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: item.x,
      origY: item.y,
      width: rect.width || 1,
      height: rect.height || 1,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    e.stopPropagation();
    const dxPct = ((e.clientX - d.startX) / d.width) * 100;
    const dyPct = ((e.clientY - d.startY) / d.height) * 100;
    const nextX = Math.max(6, Math.min(94, d.origX + dxPct));
    const nextY = Math.max(4, Math.min(96, d.origY + dyPct));
    onUpdate(d.id, { x: nextX, y: nextY });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    e.stopPropagation();
    dragRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLDivElement>,
    item: DecorationItem
  ) => {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      e.stopPropagation();
      onRemove(item.id);
    } else if (e.key === 'Escape') {
      e.stopPropagation();
      onSelect(null);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onUpdate(item.id, { x: Math.max(6, item.x - 2) });
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      onUpdate(item.id, { x: Math.min(94, item.x + 2) });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      onUpdate(item.id, { y: Math.max(4, item.y - 2) });
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      onUpdate(item.id, { y: Math.min(96, item.y + 2) });
    }
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-[18]">
      {decorations.map((item) => {
        const size = ITEM_SIZES[item.type];
        const isSelected = !readOnly && selectedId === item.id;
        return (
          <div
            key={item.id}
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
              transform: 'translate(-50%, -50%)',
            }}
            className={`${readOnly ? 'pointer-events-none' : 'pointer-events-auto'} absolute select-none ${
              isSelected ? 'z-20' : 'z-10'
            }`}
          >
            {readOnly ? (
              <div
                aria-hidden="true"
                style={{
                  width: `${size.w}px`,
                  height: `${size.h}px`,
                  transform: `rotate(${item.rotation}deg) scale(${item.scale})`,
                  filter: 'drop-shadow(0 3px 6px rgba(15, 3, 5, 0.35))',
                }}
              >
                <StickerArt type={item.type} palette={palette} />
              </div>
            ) : (
              <div
                role="button"
                tabIndex={0}
                aria-label={`${item.type.replace('-', ' ')} decoration. Drag to move, use arrow keys to nudge, or press Delete to remove.`}
                onPointerDown={(e) => handlePointerDown(e, item)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onKeyDown={(e) => handleKeyDown(e, item)}
                style={{
                  width: `${size.w}px`,
                  height: `${size.h}px`,
                  transform: `rotate(${item.rotation}deg) scale(${item.scale})`,
                }}
                className={`cursor-grab active:cursor-grabbing outline-none transition-shadow duration-150 ${
                  isSelected
                    ? 'rounded-md ring-1 ring-dashed ring-[#f1e4dc]/80 ring-offset-4 ring-offset-transparent'
                    : 'hover:opacity-95 focus-visible:ring-1 focus-visible:ring-[#f1e4dc]/75 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent rounded-sm'
                }`}
              >
                <div
                  className="h-full w-full"
                  style={{
                    filter: 'drop-shadow(0 3px 6px rgba(15, 3, 5, 0.35))',
                  }}
                >
                  <StickerArt type={item.type} palette={palette} />
                </div>
              </div>
            )}

            {/* Compact floating quick-edit bar shown only while selected */}
            {isSelected && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className={`absolute flex items-center gap-0.5 rounded-lg border border-[#f1e4dc]/25 bg-[#1b0b0e]/95 px-1 py-1 shadow-xl backdrop-blur-sm ${
                  item.y > 76 ? 'bottom-full mb-3' : 'top-full mt-3'
                } ${
                  item.x < 22
                    ? 'left-0'
                    : item.x > 78
                    ? 'right-0'
                    : 'left-1/2 -translate-x-1/2'
                }`}
                style={{ zIndex: 30 }}
              >
                <button
                  type="button"
                  onClick={() =>
                    onUpdate(item.id, { rotation: item.rotation - 15 })
                  }
                  aria-label="Rotate left"
                  className="flex h-7 w-7 items-center justify-center rounded-md text-[#f1e4dc]/80 hover:bg-[#f1e4dc]/15 hover:text-[#f1e4dc] transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate(item.id, { rotation: item.rotation + 15 })
                  }
                  aria-label="Rotate right"
                  className="flex h-7 w-7 items-center justify-center rounded-md text-[#f1e4dc]/80 hover:bg-[#f1e4dc]/15 hover:text-[#f1e4dc] transition-colors"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate(item.id, {
                      scale: Math.max(0.65, Number((item.scale - 0.12).toFixed(2))),
                    })
                  }
                  aria-label="Make smaller"
                  className="flex h-7 w-7 items-center justify-center rounded-md text-xs font-semibold text-[#f1e4dc]/80 hover:bg-[#f1e4dc]/15 hover:text-[#f1e4dc] transition-colors"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate(item.id, {
                      scale: Math.min(1.45, Number((item.scale + 0.12).toFixed(2))),
                    })
                  }
                  aria-label="Make larger"
                  className="flex h-7 w-7 items-center justify-center rounded-md text-xs font-semibold text-[#f1e4dc]/80 hover:bg-[#f1e4dc]/15 hover:text-[#f1e4dc] transition-colors"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  aria-label="Remove decoration"
                  className="flex h-7 w-7 items-center justify-center rounded-md text-red-200/85 hover:bg-red-500/25 hover:text-red-100 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
