import { CardConfig, EMPTY_CONFIG } from '../types';

const STORAGE_KEY = 'interactive_snow_globe_card_v2';

export function loadCardConfig(): CardConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_CONFIG;
    const parsed = JSON.parse(raw) as Partial<CardConfig>;
    const photos = Array.isArray(parsed.photos)
      ? parsed.photos.filter(
          (p) => p && typeof p.src === 'string' && p.src.length > 0
        )
      : [];

    return {
      toText: typeof parsed.toText === 'string' ? parsed.toText : '',
      fromText: typeof parsed.fromText === 'string' ? parsed.fromText : '',
      message: typeof parsed.message === 'string' ? parsed.message : '',
      wipePrompt:
        typeof parsed.wipePrompt === 'string' && parsed.wipePrompt.trim()
          ? parsed.wipePrompt
          : EMPTY_CONFIG.wipePrompt,
      photos,
      photoFilter:
        parsed.photoFilter === 'bw' ||
        parsed.photoFilter === 'sepia' ||
        parsed.photoFilter === 'color'
          ? parsed.photoFilter
          : EMPTY_CONFIG.photoFilter,
      themeId:
        parsed.themeId === 'burgundy' ||
        parsed.themeId === 'pine' ||
        parsed.themeId === 'midnight' ||
        parsed.themeId === 'plum'
          ? parsed.themeId
          : EMPTY_CONFIG.themeId,
      customColors:
        parsed.customColors && typeof parsed.customColors === 'object'
          ? {
              cardBg:
                typeof parsed.customColors.cardBg === 'string'
                  ? parsed.customColors.cardBg
                  : undefined,
              globeInnerBg:
                typeof parsed.customColors.globeInnerBg === 'string'
                  ? parsed.customColors.globeInnerBg
                  : undefined,
              pedestalBg:
                typeof parsed.customColors.pedestalBg === 'string'
                  ? parsed.customColors.pedestalBg
                  : undefined,
              inkColor:
                typeof parsed.customColors.inkColor === 'string'
                  ? parsed.customColors.inkColor
                  : undefined,
              frostColor:
                typeof parsed.customColors.frostColor === 'string'
                  ? parsed.customColors.frostColor
                  : undefined,
            }
          : {},
      snowDensity:
        typeof parsed.snowDensity === 'number' &&
        Number.isFinite(parsed.snowDensity)
          ? Math.min(1.8, Math.max(0.4, parsed.snowDensity))
          : EMPTY_CONFIG.snowDensity,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean'
          ? parsed.soundEnabled
          : EMPTY_CONFIG.soundEnabled,
      decorations: Array.isArray(parsed.decorations)
        ? parsed.decorations.filter(
            (d) =>
              d &&
              typeof d.id === 'string' &&
              typeof d.type === 'string' &&
              typeof d.x === 'number' &&
              typeof d.y === 'number' &&
              typeof d.rotation === 'number' &&
              typeof d.scale === 'number'
          )
        : [],
    };
  } catch {
    return EMPTY_CONFIG;
  }
}

export function saveCardConfig(config: CardConfig): { ok: boolean; error?: string } {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Storage is full. Try uploading a smaller photo.',
    };
  }
}

export function clearCardConfig(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

/**
 * Downscales and center-crops an uploaded image file to a crisp square JPEG data URL
 * small enough for both localStorage and Firestore sharing.
 */
export function processImageFile(file: File, maxSize = 520): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select an image file.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read that image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not load that image.'));
      img.onload = () => {
        const size = Math.min(img.width, img.height);
        const sx = (img.width - size) / 2;
        const sy = (img.height - size) / 2;
        const target = Math.min(maxSize, Math.max(320, size));

        const canvas = document.createElement('canvas');
        canvas.width = target;
        canvas.height = target;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Image processing is not supported in this browser.'));
          return;
        }
        ctx.drawImage(img, sx, sy, size, size, 0, 0, target, target);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
