import { useRef, useState } from 'react';
import { ImagePlus, Replace } from 'lucide-react';
import {
  CardConfig,
  PhotoItem,
  THEME_PALETTES,
  ThemeId,
} from '../types';
import { resolvePalette } from '../utils/color';
import { processImageFile } from '../utils/storage';

interface CreateCardScreenProps {
  initialConfig: CardConfig;
  onCreate: (config: CardConfig) => void;
}

export function CreateCardScreen({
  initialConfig,
  onCreate,
}: CreateCardScreenProps) {
  const [toText, setToText] = useState(initialConfig.toText);
  const [fromText, setFromText] = useState(initialConfig.fromText);
  const [message, setMessage] = useState(initialConfig.message);
  const [themeId, setThemeId] = useState<ThemeId>(initialConfig.themeId);
  const [photo1, setPhoto1] = useState<PhotoItem | null>(
    initialConfig.photos[0] ?? null
  );
  const [photo2, setPhoto2] = useState<PhotoItem | null>(
    initialConfig.photos[1] ?? null
  );
  const [uploadingSlot, setUploadingSlot] = useState<0 | 1 | null>(null);
  const [error, setError] = useState<string | null>(null);

  const file1Ref = useRef<HTMLInputElement | null>(null);
  const file2Ref = useRef<HTMLInputElement | null>(null);

  const palette = resolvePalette(themeId, {});
  const themeIds: ThemeId[] = ['burgundy', 'pine', 'midnight', 'plum'];

  const handleUpload = async (slot: 0 | 1, files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setError(null);
    setUploadingSlot(slot);
    try {
      const src = await processImageFile(file, 520);
      const item: PhotoItem = {
        id: `photo-${slot}-${Date.now()}`,
        src,
        caption: slot === 0 ? 'Front photo' : 'Back photo',
        tilt: slot === 0 ? -6.5 : 6,
      };
      if (slot === 0) setPhoto1(item);
      else setPhoto2(item);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load that image.');
    } finally {
      setUploadingSlot(null);
      if (slot === 0 && file1Ref.current) file1Ref.current.value = '';
      if (slot === 1 && file2Ref.current) file2Ref.current.value = '';
    }
  };

  const canCreate = Boolean(
    toText.trim() && fromText.trim() && message.trim() && photo1 && photo2
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!photo1 || !photo2) {
      setError('Please upload both photos to fill your snow globe.');
      return;
    }
    if (!toText.trim() || !fromText.trim() || !message.trim()) {
      setError('Please fill in To, From, and your message.');
      return;
    }
    const cleanTo = toText.trim();
    const cleanFrom = fromText.trim();
    onCreate({
      ...initialConfig,
      toText: /^to\b/i.test(cleanTo) ? cleanTo : `To: ${cleanTo}`,
      fromText: /^from\b/i.test(cleanFrom) ? cleanFrom : `From: ${cleanFrom}`,
      message: message.trim(),
      themeId,
      customColors: {},
      photoFilter: 'color',
      photos: [photo1, photo2],
    });
  };

  return (
    <div
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-x-hidden px-4 py-5 sm:px-6 sm:py-8 lg:py-6 transition-colors duration-500"
      style={{
        background: `radial-gradient(circle at 50% 35%, ${palette.cardBg} 0%, ${palette.pageBg} 78%)`,
        color: palette.inkColor,
      }}
    >
      <main
        className="paper-grain-bg relative z-10 w-full max-w-[440px] sm:max-w-[500px] lg:max-w-[520px] rounded-[20px] border border-[#f1e4dc]/14 px-5 py-6 sm:px-9 sm:py-8 lg:py-7 shadow-[0_32px_90px_rgba(0,0,0,0.55)]"
        style={{ backgroundColor: palette.cardBg }}
      >
        <div className="relative z-10">
          <div className="text-center mb-5 sm:mb-6">
            <h1 className="font-script text-[clamp(2rem,6vw,2.6rem)] leading-tight tracking-wide">
              Make a snow globe
            </h1>
            <p
              className="mt-2 font-typewriter text-xs sm:text-[13px] leading-relaxed max-w-[330px] mx-auto"
              style={{ color: palette.inkMuted }}
            >
              Add your note and two favorite photos to craft a shareable keepsake card.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Two photo upload slots — no sample photos */}
            <div className="space-y-2">
              <span className="block text-xs font-medium tracking-wide opacity-80">
                Upload two photos
              </span>
              <div className="grid grid-cols-2 gap-3.5">
                {[
                  { slot: 0 as const, label: 'Front photo', photo: photo1, ref: file1Ref },
                  { slot: 1 as const, label: 'Back photo', photo: photo2, ref: file2Ref },
                ].map(({ slot, label, photo, ref }) => (
                  <div key={slot}>
                    <input
                      ref={ref}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUpload(slot, e.target.files)}
                      className="sr-only"
                    />
                    <button
                      type="button"
                      onClick={() => ref.current?.click()}
                      disabled={uploadingSlot === slot}
                      className="group relative flex aspect-square w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1e4dc]/70"
                      style={{
                        borderColor: photo
                          ? 'rgba(241, 228, 220, 0.38)'
                          : 'rgba(241, 228, 220, 0.32)',
                        backgroundColor: 'rgba(0, 0, 0, 0.16)',
                      }}
                    >
                      {photo ? (
                        <>
                          <img
                            src={photo.src}
                            alt={label}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                            <Replace className="h-4 w-4 text-white" />
                            <span className="text-[11px] font-medium text-white">
                              Change photo
                            </span>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col items-center gap-2 px-3 text-center">
                          <ImagePlus className="h-6 w-6 opacity-75" />
                          <span className="text-xs font-medium opacity-90">
                            {uploadingSlot === slot ? 'Adding...' : label}
                          </span>
                          <span className="text-[11px] opacity-55">
                            Tap to upload
                          </span>
                        </div>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* To & From */}
            <div className="grid grid-cols-2 gap-3.5">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium opacity-80">To</span>
                <input
                  type="text"
                  value={toText}
                  maxLength={36}
                  onChange={(e) => setToText(e.target.value)}
                  placeholder="Recipient's name"
                  className="w-full rounded-lg border border-[#f1e4dc]/22 bg-black/15 px-3 py-2.5 text-sm text-[#f1e4dc] placeholder:text-[#f1e4dc]/40 focus:border-[#f1e4dc]/60 focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium opacity-80">From</span>
                <input
                  type="text"
                  value={fromText}
                  maxLength={36}
                  onChange={(e) => setFromText(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-lg border border-[#f1e4dc]/22 bg-black/15 px-3 py-2.5 text-sm text-[#f1e4dc] placeholder:text-[#f1e4dc]/40 focus:border-[#f1e4dc]/60 focus:outline-none"
                />
              </label>
            </div>

            {/* Message */}
            <label className="block space-y-1.5">
              <span className="text-xs font-medium opacity-80">Message</span>
              <textarea
                rows={3}
                value={message}
                maxLength={220}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write a note to appear under the snow globe..."
                className="w-full resize-none rounded-lg border border-[#f1e4dc]/22 bg-black/15 px-3 py-2.5 text-sm leading-relaxed text-[#f1e4dc] placeholder:text-[#f1e4dc]/40 focus:border-[#f1e4dc]/60 focus:outline-none"
              />
            </label>

            {/* Card color theme picker */}
            <div className="space-y-2">
              <span className="block text-xs font-medium opacity-80">Card color</span>
              <div className="grid grid-cols-4 gap-2">
                {themeIds.map((id) => {
                  const p = THEME_PALETTES[id];
                  const active = themeId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setThemeId(id)}
                      className={`flex flex-col items-center gap-1 rounded-lg border py-2 px-1 text-[11px] transition-colors ${
                        active
                          ? 'border-[#f1e4dc]/80 bg-white/10 font-medium'
                          : 'border-[#f1e4dc]/18 hover:border-[#f1e4dc]/40 opacity-80'
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-[#f1e4dc]/45"
                        style={{ backgroundColor: p.cardBg }}
                      />
                      <span className="truncate max-w-full">
                        {p.name.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {error && (
              <p className="rounded-lg border border-amber-300/35 bg-amber-950/50 px-3 py-2 text-xs text-amber-100">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={!canCreate}
              className="w-full rounded-xl py-3 px-4 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent disabled:opacity-45 disabled:cursor-not-allowed hover:brightness-105"
              style={{
                backgroundColor: palette.inkColor,
                color: palette.cardBg,
              }}
            >
              Create snow globe
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
