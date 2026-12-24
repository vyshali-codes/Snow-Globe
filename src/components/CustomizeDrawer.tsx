import { useRef, useState } from 'react';
import { ImagePlus, RotateCcw, X } from 'lucide-react';
import {
  BORDER_PRESETS,
  CardConfig,
  CustomColors,
  DECORATION_CATALOG,
  DecorationType,
  PhotoFilter,
  STICKER_THEMES,
  StickerTheme,
  THEME_PALETTES,
  ThemeId,
} from '../types';
import { resolvePalette } from '../utils/color';
import { processImageFile } from '../utils/storage';
import { StickerArt } from './StickerArt';

export type DrawerTab = 'card' | 'stickers';

interface CustomizeDrawerProps {
  open: boolean;
  activeTab: DrawerTab;
  config: CardConfig;
  storageError: string | null;
  onTabChange: (tab: DrawerTab) => void;
  onClose: () => void;
  onChange: (next: CardConfig) => void;
  onAddDecoration: (type: DecorationType) => void;
  onApplyPreset: (presetId: string) => void;
  onClearDecorations: () => void;
  onStartOver: () => void;
}

const COLOR_FIELDS: { key: keyof CustomColors; label: string }[] = [
  { key: 'cardBg', label: 'Card background' },
  { key: 'globeInnerBg', label: 'Globe sky' },
  { key: 'pedestalBg', label: 'Base color' },
  { key: 'inkColor', label: 'Text & outlines' },
  { key: 'frostColor', label: 'Snow & frost' },
];

export function CustomizeDrawer({
  open,
  activeTab,
  config,
  storageError,
  onTabChange,
  onClose,
  onChange,
  onAddDecoration,
  onApplyPreset,
  onClearDecorations,
  onStartOver,
}: CustomizeDrawerProps) {
  const file1Ref = useRef<HTMLInputElement | null>(null);
  const file2Ref = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadingSlot, setUploadingSlot] = useState<0 | 1 | null>(null);
  const [stickerThemeFilter, setStickerThemeFilter] = useState<StickerTheme | 'all'>('all');

  const palette = resolvePalette(config.themeId, config.customColors);

  const update = <K extends keyof CardConfig>(key: K, value: CardConfig[K]) => {
    onChange({ ...config, [key]: value });
  };

  const updateCustomColor = (key: keyof CustomColors, value: string) => {
    onChange({
      ...config,
      customColors: {
        ...config.customColors,
        [key]: value,
      },
    });
  };

  const handleSelectTheme = (id: ThemeId) => {
    onChange({
      ...config,
      themeId: id,
      customColors: {},
    });
  };

  const handleResetColors = () => {
    onChange({
      ...config,
      customColors: {},
    });
  };

  const handleUploadSlot = async (slot: 0 | 1, files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploadingSlot(slot);
    try {
      const src = await processImageFile(file, 520);
      const nextPhotos = [...config.photos];
      nextPhotos[slot] = {
        id: `custom-slot-${slot}-${Date.now()}`,
        src,
        caption: slot === 0 ? 'Front photo' : 'Back photo',
        tilt: slot === 0 ? -6.5 : 6,
      };
      update('photos', nextPhotos);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Could not add that photo.');
    } finally {
      setUploadingSlot(null);
      if (slot === 0 && file1Ref.current) file1Ref.current.value = '';
      if (slot === 1 && file2Ref.current) file2Ref.current.value = '';
    }
  };

  const hasCustomColors = Object.values(config.customColors ?? {}).some(Boolean);

  const photoFilters: { id: PhotoFilter; label: string }[] = [
    { id: 'color', label: 'Clear' },
    { id: 'sepia', label: 'Warm Sepia' },
    { id: 'bw', label: 'B&W' },
  ];

  const themeIds: ThemeId[] = ['burgundy', 'pine', 'midnight', 'plum'];
  const frontPhoto = config.photos[0];
  const backPhoto = config.photos[1];

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/55 backdrop-blur-[2px] transition-opacity duration-200 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Customize snow globe card"
        className={`fixed top-0 right-0 z-50 flex h-full w-full max-w-[390px] flex-col border-l border-[#f1e4dc]/15 bg-[#1b0b0e] text-[#f1e4dc] shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#f1e4dc]/12 px-6 py-4">
          <h2 className="text-base font-semibold tracking-tight">Customize card</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customize panel"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#f1e4dc]/75 hover:bg-[#f1e4dc]/10 hover:text-[#f1e4dc] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1e4dc]/60"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="border-b border-[#f1e4dc]/12 px-6 py-3">
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#f1e4dc]/[0.06] p-1">
            <button
              type="button"
              onClick={() => onTabChange('card')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === 'card'
                  ? 'bg-[#f1e4dc] text-[#2c090e]'
                  : 'text-[#f1e4dc]/70 hover:text-[#f1e4dc]'
              }`}
            >
              Card & photos
            </button>
            <button
              type="button"
              onClick={() => onTabChange('stickers')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === 'stickers'
                  ? 'bg-[#f1e4dc] text-[#2c090e]'
                  : 'text-[#f1e4dc]/70 hover:text-[#f1e4dc]'
              }`}
            >
              Stickers & stamps
              {config.decorations.length > 0 && (
                <span className="ml-1 tabular-nums opacity-75">
                  ({config.decorations.length})
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="drawer-scroll flex-1 overflow-y-auto px-6 py-5 space-y-7">
          {(storageError || uploadError) && (
            <p className="rounded-lg border border-amber-300/30 bg-amber-950/50 px-3 py-2 text-xs text-amber-100">
              {uploadError || storageError}
            </p>
          )}

          {activeTab === 'card' ? (
            <>
              {/* Two-photo uploader */}
              <section className="space-y-3.5">
                <h3 className="text-xs font-semibold tracking-wide text-[#f1e4dc]/65">
                  Your two photos
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { slot: 0 as const, label: 'Front photo', photo: frontPhoto, ref: file1Ref },
                    { slot: 1 as const, label: 'Back photo', photo: backPhoto, ref: file2Ref },
                  ].map(({ slot, label, photo, ref }) => (
                    <div key={slot} className="space-y-2">
                      <button
                        type="button"
                        onClick={() => ref.current?.click()}
                        className="group relative aspect-square w-full overflow-hidden rounded-lg border border-[#f1e4dc]/20 bg-[#f1e4dc]/[0.05] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1e4dc]/60"
                      >
                        {photo ? (
                          <>
                            <img
                              src={photo.src}
                              alt={label}
                              referrerPolicy="no-referrer"
                              className={`h-full w-full object-cover transition-transform duration-200 group-hover:scale-105 ${
                                config.photoFilter === 'bw'
                                  ? 'snow-filter-bw'
                                  : config.photoFilter === 'sepia'
                                  ? 'snow-filter-sepia'
                                  : 'snow-filter-color'
                              }`}
                            />
                            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/45 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                              <ImagePlus className="h-5 w-5 text-white" />
                              <span className="text-[11px] font-medium text-white">
                                Replace
                              </span>
                            </div>
                          </>
                        ) : (
                          <div className="flex flex-col items-center gap-1 text-[#f1e4dc]/60">
                            <ImagePlus className="h-5 w-5" />
                            <span className="text-[11px]">Upload</span>
                          </div>
                        )}
                      </button>

                      <input
                        ref={ref}
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleUploadSlot(slot, e.target.files)}
                        className="sr-only"
                      />

                      <button
                        type="button"
                        onClick={() => ref.current?.click()}
                        disabled={uploadingSlot === slot}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#f1e4dc]/20 bg-[#f1e4dc]/[0.06] px-2 py-1.5 text-xs font-medium text-[#f1e4dc] hover:bg-[#f1e4dc]/[0.12] transition-colors disabled:opacity-50 whitespace-nowrap"
                      >
                        <ImagePlus className="h-3.5 w-3.5" />
                        <span>{uploadingSlot === slot ? 'Uploading...' : label}</span>
                      </button>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#f1e4dc]/[0.06] p-1">
                  {photoFilters.map((f) => {
                    const active = config.photoFilter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => update('photoFilter', f.id)}
                        className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[#f1e4dc] text-[#2c090e]'
                            : 'text-[#f1e4dc]/70 hover:text-[#f1e4dc]'
                        }`}
                      >
                        {f.label}
                      </button>
                    );
                  })}
                </div>
              </section>

              <hr className="border-[#f1e4dc]/10" />

              {/* Card text */}
              <section className="space-y-4">
                <h3 className="text-xs font-semibold tracking-wide text-[#f1e4dc]/65">
                  Text & note
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block space-y-1.5">
                    <span className="text-xs text-[#f1e4dc]/80">To</span>
                    <input
                      type="text"
                      value={config.toText}
                      maxLength={40}
                      onChange={(e) => update('toText', e.target.value)}
                      placeholder="To: Name"
                      className="w-full rounded-lg border border-[#f1e4dc]/18 bg-[#f1e4dc]/[0.06] px-3 py-2 text-sm text-[#f1e4dc] placeholder:text-[#f1e4dc]/35 focus:border-[#f1e4dc]/50 focus:outline-none"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs text-[#f1e4dc]/80">From</span>
                    <input
                      type="text"
                      value={config.fromText}
                      maxLength={40}
                      onChange={(e) => update('fromText', e.target.value)}
                      placeholder="From: Name"
                      className="w-full rounded-lg border border-[#f1e4dc]/18 bg-[#f1e4dc]/[0.06] px-3 py-2 text-sm text-[#f1e4dc] placeholder:text-[#f1e4dc]/35 focus:border-[#f1e4dc]/50 focus:outline-none"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="text-xs text-[#f1e4dc]/80">Message</span>
                  <textarea
                    rows={3}
                    value={config.message}
                    maxLength={220}
                    onChange={(e) => update('message', e.target.value)}
                    placeholder="Write your note..."
                    className="w-full resize-none rounded-lg border border-[#f1e4dc]/18 bg-[#f1e4dc]/[0.06] px-3 py-2 text-sm leading-relaxed text-[#f1e4dc] placeholder:text-[#f1e4dc]/35 focus:border-[#f1e4dc]/50 focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs text-[#f1e4dc]/80">Frost prompt</span>
                  <input
                    type="text"
                    value={config.wipePrompt}
                    maxLength={40}
                    onChange={(e) => update('wipePrompt', e.target.value)}
                    placeholder="wipe to reveal"
                    className="w-full rounded-lg border border-[#f1e4dc]/18 bg-[#f1e4dc]/[0.06] px-3 py-2 text-sm text-[#f1e4dc] placeholder:text-[#f1e4dc]/35 focus:border-[#f1e4dc]/50 focus:outline-none"
                  />
                </label>
              </section>

              <hr className="border-[#f1e4dc]/10" />

              {/* Colors */}
              <section className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold tracking-wide text-[#f1e4dc]/65">
                    Colors
                  </h3>
                  {hasCustomColors && (
                    <button
                      type="button"
                      onClick={handleResetColors}
                      className="text-xs text-[#f1e4dc]/65 hover:text-[#f1e4dc] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                    >
                      Reset colors
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {themeIds.map((id) => {
                    const p = THEME_PALETTES[id];
                    const active = config.themeId === id && !hasCustomColors;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => handleSelectTheme(id)}
                        className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                          active
                            ? 'border-[#f1e4dc]/75 bg-[#f1e4dc]/12 text-[#f1e4dc]'
                            : 'border-[#f1e4dc]/14 bg-transparent text-[#f1e4dc]/70 hover:border-[#f1e4dc]/30 hover:text-[#f1e4dc]'
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-full border border-[#f1e4dc]/35 shrink-0"
                          style={{ backgroundColor: p.cardBg }}
                        />
                        <span className="truncate">{p.name}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2 pt-1">
                  {COLOR_FIELDS.map(({ key, label }) => {
                    const value = config.customColors?.[key] || palette[key];
                    return (
                      <label
                        key={key}
                        className="flex items-center justify-between gap-3 rounded-lg border border-[#f1e4dc]/12 bg-[#f1e4dc]/[0.04] px-3 py-2 cursor-pointer hover:border-[#f1e4dc]/25 transition-colors"
                      >
                        <span className="text-xs text-[#f1e4dc]/85">{label}</span>
                        <span className="flex items-center gap-2.5">
                          <span className="font-mono text-[11px] text-[#f1e4dc]/55 uppercase tabular-nums">
                            {value}
                          </span>
                          <input
                            type="color"
                            value={value}
                            onChange={(e) => updateCustomColor(key, e.target.value)}
                            aria-label={`Pick ${label} color`}
                            className="h-6 w-7 cursor-pointer rounded border border-[#f1e4dc]/30 bg-transparent p-0"
                          />
                        </span>
                      </label>
                    );
                  })}
                </div>
              </section>

              <hr className="border-[#f1e4dc]/10" />

              {/* Snowfall density */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold tracking-wide text-[#f1e4dc]/65">
                    Snowfall density
                  </span>
                  <span className="tabular-nums text-[#f1e4dc]/80">
                    {Math.round(config.snowDensity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.4"
                  max="1.8"
                  step="0.1"
                  value={config.snowDensity}
                  onChange={(e) => update('snowDensity', parseFloat(e.target.value))}
                  className="studio-range"
                  aria-label="Snowfall density"
                />
              </section>
            </>
          ) : (
            <div className="space-y-6">
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold tracking-wide text-[#f1e4dc]/65">
                    Border layouts
                  </h3>
                  {config.decorations.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearDecorations}
                      className="text-xs text-[#f1e4dc]/65 hover:text-[#f1e4dc] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                    >
                      Clear all
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {BORDER_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onApplyPreset(preset.id)}
                      className="rounded-lg border border-[#f1e4dc]/18 bg-[#f1e4dc]/[0.05] px-2 py-2 text-center text-xs font-medium text-[#f1e4dc]/90 hover:border-[#f1e4dc]/45 hover:bg-[#f1e4dc]/[0.1] transition-colors whitespace-nowrap truncate"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </section>

              <hr className="border-[#f1e4dc]/10" />

              {/* Theme filter bar */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold tracking-wide text-[#f1e4dc]/65">
                  Sticker themes
                </h3>
                <div
                  role="tablist"
                  aria-label="Filter sticker themes"
                  className="grid grid-cols-3 gap-1.5"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={stickerThemeFilter === 'all'}
                    onClick={() => setStickerThemeFilter('all')}
                    className={`rounded-md border px-2 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                      stickerThemeFilter === 'all'
                        ? 'border-[#f1e4dc] bg-[#f1e4dc] text-[#2c090e]'
                        : 'border-[#f1e4dc]/16 bg-[#f1e4dc]/[0.04] text-[#f1e4dc]/75 hover:border-[#f1e4dc]/35 hover:text-[#f1e4dc]'
                    }`}
                  >
                    All ({DECORATION_CATALOG.length})
                  </button>
                  {STICKER_THEMES.map((theme) => {
                    const count = DECORATION_CATALOG.filter(
                      (i) => i.theme === theme.id
                    ).length;
                    const active = stickerThemeFilter === theme.id;
                    const shortLabel =
                      theme.id === 'cozy'
                        ? 'Cozy'
                        : theme.id === 'love'
                        ? 'Love'
                        : theme.id === 'celestial'
                        ? 'Starry'
                        : theme.id === 'stamps'
                        ? 'Stamps'
                        : theme.label;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setStickerThemeFilter(theme.id)}
                        className={`rounded-md border px-2 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'border-[#f1e4dc] bg-[#f1e4dc] text-[#2c090e]'
                            : 'border-[#f1e4dc]/16 bg-[#f1e4dc]/[0.04] text-[#f1e4dc]/75 hover:border-[#f1e4dc]/35 hover:text-[#f1e4dc]'
                        }`}
                      >
                        {shortLabel} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Filtered themed sticker sections */}
              <div className="space-y-6">
                {STICKER_THEMES.filter(
                  (t) => stickerThemeFilter === 'all' || stickerThemeFilter === t.id
                ).map((theme, idx, arr) => {
                  const items = DECORATION_CATALOG.filter(
                    (item) => item.theme === theme.id
                  );
                  const isStamp = theme.id === 'stamps';
                  return (
                    <section key={theme.id} className="space-y-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <h4 className="text-xs font-semibold tracking-wide text-[#f1e4dc]/85">
                          {theme.label}
                        </h4>
                        <span className="text-[11px] text-[#f1e4dc]/45">
                          {theme.description}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2.5">
                        {items.map((item) => (
                          <button
                            key={item.type}
                            type="button"
                            onClick={() => onAddDecoration(item.type)}
                            className={`group flex flex-col items-center gap-1.5 rounded-lg border border-[#f1e4dc]/14 transition-colors hover:border-[#f1e4dc]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1e4dc]/60 ${
                              isStamp ? 'p-2.5' : 'p-2'
                            }`}
                            style={{ backgroundColor: palette.cardBg }}
                          >
                            <div
                              className={`flex items-center justify-center transition-transform duration-150 group-hover:scale-105 ${
                                isStamp ? 'h-12 w-14' : 'h-14 w-14'
                              }`}
                            >
                              <StickerArt
                                type={item.type}
                                palette={palette}
                                className={
                                  isStamp ? 'max-h-full max-w-full' : 'h-full w-full'
                                }
                              />
                            </div>
                            <span className="text-[11px] leading-tight text-[#f1e4dc]/85 text-center">
                              {item.label}
                            </span>
                          </button>
                        ))}
                      </div>
                      {idx < arr.length - 1 && (
                        <hr className="border-[#f1e4dc]/10 pt-2" />
                      )}
                    </section>
                  );
                })}
                <p className="text-xs leading-relaxed text-[#f1e4dc]/55">
                  Click any sticker or stamp to place it around the card borders. Drag directly on the card to move, rotate, resize, or remove it.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#f1e4dc]/12 px-6 py-4">
          <button
            type="button"
            onClick={() => {
              onStartOver();
              setUploadError(null);
            }}
            className="flex items-center gap-1.5 text-xs font-medium text-[#f1e4dc]/70 hover:text-[#f1e4dc] transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>New card</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#f1e4dc] px-5 py-2 text-xs font-semibold text-[#2c090e] hover:bg-white transition-colors whitespace-nowrap shrink-0"
          >
            Done
          </button>
        </div>
      </aside>
    </>
  );
}
