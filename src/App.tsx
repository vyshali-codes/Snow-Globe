import { useCallback, useEffect, useRef, useState } from 'react';
import {
  RotateCcw,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Stamp,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CardDecorations } from './components/CardDecorations';
import { CreateCardScreen } from './components/CreateCardScreen';
import { CustomizeDrawer, DrawerTab } from './components/CustomizeDrawer';
import { ShareModal } from './components/ShareModal';
import { SnowGlobeArtwork } from './components/SnowGlobeArtwork';
import {
  BORDER_PRESETS,
  CardConfig,
  DECORATION_CATALOG,
  DecorationItem,
  DecorationType,
  EMPTY_CONFIG,
  GlobeState,
} from './types';
import { globeAudio } from './utils/audio';
import { resolvePalette } from './utils/color';
import { fetchSharedCard, publishSharedCard } from './utils/shareCard';
import {
  clearCardConfig,
  loadCardConfig,
  saveCardConfig,
} from './utils/storage';

const BORDER_SLOTS: { x: number; y: number; rotation: number }[] = [
  { x: 84, y: 12, rotation: 6 },
  { x: 14, y: 89, rotation: -8 },
  { x: 86, y: 78, rotation: 9 },
  { x: 13, y: 21, rotation: -10 },
  { x: 86, y: 25, rotation: 10 },
  { x: 13, y: 73, rotation: -11 },
  { x: 52, y: 7, rotation: -2 },
  { x: 46, y: 93, rotation: 3 },
  { x: 69, y: 14, rotation: -9 },
  { x: 89, y: 50, rotation: 8 },
  { x: 11, y: 49, rotation: -8 },
  { x: 29, y: 92, rotation: 5 },
];

type AppMode = 'loading-shared' | 'shared-error' | 'create' | 'play';

export default function App() {
  const [config, setConfig] = useState<CardConfig>(() => loadCardConfig());
  const [mode, setMode] = useState<AppMode>(() => {
    if (typeof window !== 'undefined') {
      const id = new URLSearchParams(window.location.search).get('card');
      if (id) return 'loading-shared';
    }
    const initial = loadCardConfig();
    return initial.photos.length >= 2 ? 'play' : 'create';
  });
  const [isViewingShared, setIsViewingShared] = useState(false);
  const [sharedError, setSharedError] = useState<string | null>(null);

  const [globeState, setGlobeState] = useState<GlobeState>('covered');
  const [isFlipped, setIsFlipped] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('card');
  const [selectedDecorationId, setSelectedDecorationId] = useState<string | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);

  // Share modal state
  const [shareOpen, setShareOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [shareLoading, setShareLoading] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  const sharedVersionRef = useRef<string | null>(null);

  const cardRef = useRef<HTMLElement | null>(null);
  const palette = resolvePalette(config.themeId, config.customColors);

  // Load shared card if ?card=<id> is present in URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cardId = params.get('card');
    if (!cardId) return;

    let cancelled = false;
    setMode('loading-shared');
    setSharedError(null);

    fetchSharedCard(cardId)
      .then((loaded) => {
        if (cancelled) return;
        if (!loaded) {
          setSharedError('We could not find that snow globe card. It may have an invalid link.');
          setMode('shared-error');
          return;
        }
        setConfig(loaded);
        setIsViewingShared(true);
        setGlobeState('covered');
        setIsFlipped(false);
        setResetToken((t) => t + 1);
        setMode('play');
      })
      .catch(() => {
        if (cancelled) return;
        setSharedError('Could not load this shared card right now. Please try again.');
        setMode('shared-error');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const persistConfig = useCallback((next: CardConfig) => {
    setConfig(next);
    // Invalidate cached share URL whenever card content changes
    sharedVersionRef.current = null;
    if (!isViewingShared) {
      const res = saveCardConfig(next);
      setStorageError(res.ok ? null : res.error ?? 'Could not save changes.');
    }
  }, [isViewingShared]);

  const handleCreateCard = useCallback((next: CardConfig) => {
    setConfig(next);
    setIsViewingShared(false);
    sharedVersionRef.current = null;
    const res = saveCardConfig(next);
    setStorageError(res.ok ? null : res.error ?? 'Could not save changes.');
    setGlobeState('covered');
    setIsFlipped(false);
    setSelectedDecorationId(null);
    setResetToken((t) => t + 1);
    setMode('play');
    globeAudio.playRevealChime(next.soundEnabled);
  }, []);

  const handleStartNewCard = useCallback(() => {
    // Strip ?card= from URL if user came from a shared link
    if (window.location.search) {
      const clean = new URL(window.location.href);
      clean.search = '';
      window.history.replaceState({}, '', clean.toString());
    }
    clearCardConfig();
    setConfig(EMPTY_CONFIG);
    setIsViewingShared(false);
    sharedVersionRef.current = null;
    setShareUrl(null);
    setShareOpen(false);
    setDrawerOpen(false);
    setSelectedDecorationId(null);
    setStorageError(null);
    setIsFlipped(false);
    setGlobeState('covered');
    setMode('create');
  }, []);

  const handleShare = useCallback(async () => {
    setShareOpen(true);
    setShareError(null);

    const fingerprint = JSON.stringify({
      t: config.toText,
      f: config.fromText,
      m: config.message,
      w: config.wipePrompt,
      p1: config.photos[0]?.src.slice(0, 64),
      p1l: config.photos[0]?.src.length,
      p2: config.photos[1]?.src.slice(0, 64),
      p2l: config.photos[1]?.src.length,
      fl: config.photoFilter,
      th: config.themeId,
      cc: config.customColors,
      sd: config.snowDensity,
      d: config.decorations,
    });

    if (shareUrl && sharedVersionRef.current === fingerprint) {
      return;
    }

    setShareLoading(true);
    try {
      const { url } = await publishSharedCard(config);
      setShareUrl(url);
      sharedVersionRef.current = fingerprint;
    } catch (err) {
      setShareError(
        err instanceof Error
          ? err.message
          : 'Could not create share link. Please try again.'
      );
    } finally {
      setShareLoading(false);
    }
  }, [config, shareUrl]);

  const handleAddDecoration = useCallback(
    (type: DecorationType) => {
      const meta = DECORATION_CATALOG.find((item) => item.type === type);
      const slot = BORDER_SLOTS[config.decorations.length % BORDER_SLOTS.length];
      const cycle = Math.floor(config.decorations.length / BORDER_SLOTS.length);
      const jitterX = cycle > 0 ? (Math.random() - 0.5) * 10 : 0;
      const jitterY = cycle > 0 ? (Math.random() - 0.5) * 8 : 0;
      const newItem: DecorationItem = {
        id: `dec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        x: Math.max(8, Math.min(92, slot.x + jitterX)),
        y: Math.max(6, Math.min(94, slot.y + jitterY)),
        rotation: slot.rotation,
        scale: meta?.defaultScale ?? 1,
      };
      persistConfig({ ...config, decorations: [...config.decorations, newItem] });
      setSelectedDecorationId(newItem.id);
      globeAudio.playPhotoSwitch(config.soundEnabled);
    },
    [config, persistConfig]
  );

  const handleUpdateDecoration = useCallback(
    (id: string, patch: Partial<DecorationItem>) => {
      sharedVersionRef.current = null;
      setConfig((prev) => {
        const next: CardConfig = {
          ...prev,
          decorations: prev.decorations.map((d) =>
            d.id === id ? { ...d, ...patch } : d
          ),
        };
        if (!isViewingShared) {
          const res = saveCardConfig(next);
          if (!res.ok) setStorageError(res.error ?? 'Could not save changes.');
        }
        return next;
      });
    },
    [isViewingShared]
  );

  const handleRemoveDecoration = useCallback(
    (id: string) => {
      persistConfig({
        ...config,
        decorations: config.decorations.filter((d) => d.id !== id),
      });
      setSelectedDecorationId((cur) => (cur === id ? null : cur));
    },
    [config, persistConfig]
  );

  const handleApplyPreset = useCallback(
    (presetId: string) => {
      const preset = BORDER_PRESETS.find((p) => p.id === presetId);
      if (!preset) return;
      const items: DecorationItem[] = preset.items.map((item, idx) => ({
        ...item,
        id: `preset-${presetId}-${Date.now()}-${idx}`,
      }));
      persistConfig({ ...config, decorations: items });
      setSelectedDecorationId(null);
      globeAudio.playRevealChime(config.soundEnabled);
    },
    [config, persistConfig]
  );

  const handleClearDecorations = useCallback(() => {
    persistConfig({ ...config, decorations: [] });
    setSelectedDecorationId(null);
  }, [config, persistConfig]);

  const handleReveal = useCallback(() => {
    setGlobeState((prev) => {
      if (prev === 'covered') {
        globeAudio.playRevealChime(config.soundEnabled);
        return 'revealed';
      }
      return prev;
    });
  }, [config.soundEnabled]);

  const handleFlipPhoto = useCallback(() => {
    setIsFlipped((prev) => !prev);
    globeAudio.playPhotoSwitch(config.soundEnabled);
  }, [config.soundEnabled]);

  const handleReplay = useCallback(() => {
    setGlobeState('covered');
    setIsFlipped(false);
    setResetToken((t) => t + 1);
    globeAudio.playPhotoSwitch(config.soundEnabled);
  }, [config.soundEnabled]);

  const handleWipeMove = useCallback(() => {
    globeAudio.playWipeBrush(config.soundEnabled);
  }, [config.soundEnabled]);

  useEffect(() => {
    if (mode !== 'play') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (drawerOpen || shareOpen) {
        if (e.key === 'Escape') {
          setDrawerOpen(false);
          setShareOpen(false);
        }
        return;
      }
      const target = e.target as HTMLElement | null;
      const isInteractive =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'BUTTON' ||
          target.getAttribute('role') === 'button');
      if (isInteractive) return;

      if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        handleReplay();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (globeState === 'covered') handleReveal();
        else handleFlipPhoto();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    drawerOpen,
    globeState,
    handleFlipPhoto,
    handleReplay,
    handleReveal,
    mode,
    shareOpen,
  ]);

  const toggleSound = () => {
    persistConfig({ ...config, soundEnabled: !config.soundEnabled });
  };

  if (mode === 'loading-shared') {
    return (
      <div
        className="flex min-h-[100dvh] w-full flex-col items-center justify-center gap-3 px-6 text-center"
        style={{
          background: `radial-gradient(circle at 50% 40%, ${palette.cardBg} 0%, ${palette.pageBg} 78%)`,
          color: palette.inkColor,
        }}
      >
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#f1e4dc]/25 border-t-[#f1e4dc]" />
        <p className="font-typewriter text-sm opacity-80">Opening snow globe...</p>
      </div>
    );
  }

  if (mode === 'shared-error') {
    return (
      <div
        className="flex min-h-[100dvh] w-full flex-col items-center justify-center px-6 text-center"
        style={{
          background: `radial-gradient(circle at 50% 40%, ${palette.cardBg} 0%, ${palette.pageBg} 78%)`,
          color: palette.inkColor,
        }}
      >
        <div className="max-w-[340px] space-y-4">
          <h1 className="font-script text-3xl">Snow globe not found</h1>
          <p className="font-typewriter text-xs leading-relaxed opacity-80">
            {sharedError}
          </p>
          <button
            type="button"
            onClick={handleStartNewCard}
            className="rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors"
            style={{
              backgroundColor: palette.inkColor,
              color: palette.cardBg,
            }}
          >
            Make your own snow globe
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'create') {
    return (
      <CreateCardScreen
        initialConfig={config}
        onCreate={handleCreateCard}
      />
    );
  }

  return (
    <div
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-x-hidden transition-colors duration-500 sm:px-6 sm:py-6"
      style={{
        background: `radial-gradient(circle at 50% 38%, ${palette.cardBg} 0%, ${palette.pageBg} 78%)`,
        color: palette.inkColor,
      }}
    >
      {/* Clean single-row responsive controls */}
      <header className="z-20 flex w-full max-w-[440px] sm:max-w-[480px] lg:max-w-[460px] items-center justify-between gap-2 px-3 pt-3 pb-2 sm:px-1 sm:pt-0 sm:pb-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-lg border px-2.5 sm:px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1e4dc]/60"
            style={{
              borderColor: palette.accentBorder,
              backgroundColor: palette.accentBg,
              color: palette.inkColor,
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Replay</span>
          </button>

          {!isViewingShared && (
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-lg border px-2.5 sm:px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1e4dc]/60"
              style={{
                borderColor: palette.inkColor,
                backgroundColor: palette.inkColor,
                color: palette.cardBg,
              }}
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Share</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleSound}
            aria-label={config.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-lg border transition-colors shrink-0 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1e4dc]/60"
            style={{
              borderColor: palette.accentBorder,
              backgroundColor: palette.accentBg,
              color: palette.inkColor,
            }}
          >
            {config.soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 opacity-60" />
            )}
          </button>

          {isViewingShared ? (
            <button
              type="button"
              onClick={handleStartNewCard}
              className="inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1e4dc]/60"
              style={{
                borderColor: palette.inkColor,
                backgroundColor: palette.inkColor,
                color: palette.cardBg,
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Make it yours</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setDrawerTab('stickers');
                  setDrawerOpen(true);
                }}
                aria-label="Open cute holiday stickers and stamps"
                title="Stickers & stamps"
                className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-lg border transition-colors shrink-0 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1e4dc]/60"
                style={{
                  borderColor: palette.accentBorder,
                  backgroundColor: palette.accentBg,
                  color: palette.inkColor,
                }}
              >
                <Stamp className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setDrawerTab('card');
                  setDrawerOpen(true);
                }}
                className="inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-lg border px-2.5 sm:px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1e4dc]/60"
                style={{
                  borderColor: palette.accentBorder,
                  backgroundColor: palette.accentBg,
                  color: palette.inkColor,
                }}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Customize</span>
              </button>
            </>
          )}
        </div>
      </header>

      {/* Vintage Snow Globe Greeting Card */}
      <main
        ref={cardRef}
        onPointerDown={() => {
          if (!isViewingShared) setSelectedDecorationId(null);
        }}
        className="paper-grain-bg relative z-10 flex w-full max-w-[440px] sm:max-w-[480px] lg:max-w-[460px] flex-1 sm:flex-initial flex-col justify-between overflow-hidden px-6 pt-7 pb-6 sm:min-h-[min(82dvh,760px)] lg:min-h-[min(82dvh,700px)] sm:rounded-[18px] sm:border sm:border-[#f1e4dc]/12 sm:px-9 sm:pt-9 sm:pb-8 lg:px-8 lg:pt-8 lg:pb-7 sm:shadow-[0_32px_90px_rgba(0,0,0,0.58)]"
        style={{
          backgroundColor: palette.cardBg,
          color: palette.inkColor,
        }}
      >
        {/* Static on shared links; draggable/editable for the creator */}
        <CardDecorations
          decorations={config.decorations}
          palette={palette}
          selectedId={isViewingShared ? null : selectedDecorationId}
          readOnly={isViewingShared}
          containerRef={cardRef}
          onSelect={isViewingShared ? () => {} : setSelectedDecorationId}
          onUpdate={isViewingShared ? () => {} : handleUpdateDecoration}
          onRemove={isViewingShared ? () => {} : handleRemoveDecoration}
        />

        {/* Top-left cursive dedication */}
        <div className="relative z-10">
          <p className="font-script text-[clamp(1.75rem,5vw,2.15rem)] leading-tight tracking-wide break-words">
            {config.toText || '\u00A0'}
          </p>
        </div>

        {/* Center snow globe stage */}
        <div className="relative z-10 my-auto flex flex-col items-center py-3 sm:py-5">
          <SnowGlobeArtwork
            globeState={globeState}
            photos={config.photos}
            isFlipped={isFlipped}
            photoFilter={config.photoFilter}
            palette={palette}
            wipePrompt={config.wipePrompt}
            snowDensity={config.snowDensity}
            resetToken={resetToken}
            onReveal={handleReveal}
            onFlipPhoto={handleFlipPhoto}
            onWipeMove={handleWipeMove}
          />

          <div
            className={`mt-5 sm:mt-6 min-h-[3.8rem] sm:min-h-[4.4rem] max-w-[300px] sm:max-w-[330px] text-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              globeState === 'revealed'
                ? 'translate-y-0 opacity-100'
                : 'translate-y-2 opacity-0 pointer-events-none select-none'
            }`}
            aria-hidden={globeState !== 'revealed'}
          >
            <p
              className="font-typewriter text-[clamp(0.88rem,2.4vw,1.02rem)] leading-[1.52] tracking-[0.01em] break-words"
              style={{ color: palette.inkColor }}
            >
              {config.message}
            </p>
          </div>
        </div>

        {/* Bottom-right cursive signature */}
        <div className="relative z-10 flex items-end justify-end">
          <p className="font-script text-[clamp(1.75rem,5.2vw,2.15rem)] leading-tight tracking-wide break-words">
            {config.fromText || '\u00A0'}
          </p>
        </div>
      </main>

      {/* Quiet interaction hint */}
      <footer
        className="z-20 px-4 py-3 text-center text-xs transition-opacity duration-300"
        style={{ color: palette.inkMuted }}
      >
        {globeState === 'covered' ? (
          <span>Wipe across, tap, or press Enter to reveal</span>
        ) : (
          <span>
            {isFlipped
              ? 'Photo 2 of 2 · Tap photo to flip back'
              : 'Photo 1 of 2 · Tap photo to flip'}
          </span>
        )}
      </footer>

      {!isViewingShared && (
        <>
          <CustomizeDrawer
            open={drawerOpen}
            activeTab={drawerTab}
            config={config}
            storageError={storageError}
            onTabChange={setDrawerTab}
            onClose={() => setDrawerOpen(false)}
            onChange={persistConfig}
            onAddDecoration={handleAddDecoration}
            onApplyPreset={handleApplyPreset}
            onClearDecorations={handleClearDecorations}
            onStartOver={handleStartNewCard}
          />

          <ShareModal
            open={shareOpen}
            shareUrl={shareUrl}
            loading={shareLoading}
            error={shareError}
            onClose={() => setShareOpen(false)}
            onRetry={handleShare}
          />
        </>
      )}
    </div>
  );
}
