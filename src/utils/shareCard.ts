import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  CardConfig,
  CustomColors,
  DecorationItem,
  PhotoFilter,
  ThemeId,
} from '../types';

const CARDS_COLLECTION = 'cards';

function generateShareId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const bytes = new Uint8Array(18);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
}

/**
 * Re-encodes any image data URL down into a compact crisp JPEG data URL strictly
 * under the Firestore per-photo limit (~220KB max).
 */
function ensureCompactPhoto(dataUrl: string, maxChars = 240000): Promise<string> {
  return new Promise((resolve, reject) => {
    const validPrefix = /^data:image\/(jpeg|png|webp);base64,/.test(dataUrl);
    if (validPrefix && dataUrl.length <= maxChars) {
      resolve(dataUrl);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onerror = () => reject(new Error('Could not prepare photo for sharing.'));
    img.onload = () => {
      const size = Math.min(img.width, img.height);
      const sx = (img.width - size) / 2;
      const sy = (img.height - size) / 2;

      for (const dim of [520, 440, 380, 320]) {
        const canvas = document.createElement('canvas');
        canvas.width = dim;
        canvas.height = dim;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Image compression is not supported in this browser.'));
          return;
        }
        ctx.drawImage(img, sx, sy, size, size, 0, 0, dim, dim);

        for (const q of [0.8, 0.72, 0.62, 0.52]) {
          const out = canvas.toDataURL('image/jpeg', q);
          if (out.length <= maxChars) {
            resolve(out);
            return;
          }
        }
      }
      reject(new Error('One of your photos is too large to share. Try a smaller photo.'));
    };
    img.src = dataUrl;
  });
}

function sanitizeCustomColors(colors: CustomColors | undefined): CustomColors {
  const out: CustomColors = {};
  if (!colors) return out;
  const keys: (keyof CustomColors)[] = [
    'cardBg',
    'globeInnerBg',
    'pedestalBg',
    'inkColor',
    'frostColor',
  ];
  for (const k of keys) {
    const val = colors[k];
    if (typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val)) {
      out[k] = val;
    }
  }
  return out;
}

function sanitizeDecorations(items: DecorationItem[]): DecorationItem[] {
  return items.slice(0, 24).map((d) => ({
    id: String(d.id).slice(0, 64),
    type: d.type,
    x: Math.max(0, Math.min(100, Number(d.x) || 0)),
    y: Math.max(0, Math.min(100, Number(d.y) || 0)),
    rotation: Math.max(-360, Math.min(360, Number(d.rotation) || 0)),
    scale: Math.max(0.4, Math.min(2.0, Number(d.scale) || 1)),
  }));
}

export async function publishSharedCard(config: CardConfig): Promise<{
  id: string;
  url: string;
}> {
  if (!config.photos[0]?.src || !config.photos[1]?.src) {
    throw new Error('Please upload both photos before sharing.');
  }

  const [photo1, photo2] = await Promise.all([
    ensureCompactPhoto(config.photos[0].src),
    ensureCompactPhoto(config.photos[1].src),
  ]);

  const id = generateShareId();
  const path = `${CARDS_COLLECTION}/${id}`;

  const payload = {
    toText: (config.toText.trim() || 'For you').slice(0, 40),
    fromText: (config.fromText.trim() || 'With love').slice(0, 40),
    message: (config.message.trim() || 'Thinking of you.').slice(0, 240),
    wipePrompt: (config.wipePrompt.trim() || 'wipe to reveal').slice(0, 40),
    photo1,
    photo2,
    photoFilter: (['color', 'sepia', 'bw'].includes(config.photoFilter)
      ? config.photoFilter
      : 'color') as PhotoFilter,
    themeId: (['burgundy', 'pine', 'midnight', 'plum'].includes(config.themeId)
      ? config.themeId
      : 'burgundy') as ThemeId,
    customColors: sanitizeCustomColors(config.customColors),
    snowDensity: Math.min(1.8, Math.max(0.4, Number(config.snowDensity) || 1)),
    decorations: sanitizeDecorations(config.decorations),
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, CARDS_COLLECTION, id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  const shareUrl = new URL(window.location.href);
  shareUrl.search = '';
  shareUrl.hash = '';
  shareUrl.searchParams.set('card', id);
  return { id, url: shareUrl.toString() };
}

export async function fetchSharedCard(id: string): Promise<CardConfig | null> {
  if (!/^[a-zA-Z0-9_-]{12,64}$/.test(id)) return null;
  const path = `${CARDS_COLLECTION}/${id}`;
  try {
    const snap = await getDoc(doc(db, CARDS_COLLECTION, id));
    if (!snap.exists()) return null;
    const data = snap.data();

    return {
      toText: String(data.toText ?? ''),
      fromText: String(data.fromText ?? ''),
      message: String(data.message ?? ''),
      wipePrompt: String(data.wipePrompt ?? 'wipe to reveal'),
      photos: [
        {
          id: `shared-front-${id}`,
          src: String(data.photo1 ?? ''),
          caption: 'Front photo',
          tilt: -6.5,
        },
        {
          id: `shared-back-${id}`,
          src: String(data.photo2 ?? ''),
          caption: 'Back photo',
          tilt: 6,
        },
      ],
      photoFilter: (['color', 'sepia', 'bw'].includes(data.photoFilter)
        ? data.photoFilter
        : 'color') as PhotoFilter,
      themeId: (['burgundy', 'pine', 'midnight', 'plum'].includes(data.themeId)
        ? data.themeId
        : 'burgundy') as ThemeId,
      customColors: sanitizeCustomColors(data.customColors as CustomColors),
      snowDensity:
        typeof data.snowDensity === 'number'
          ? Math.min(1.8, Math.max(0.4, data.snowDensity))
          : 1.0,
      soundEnabled: true,
      decorations: Array.isArray(data.decorations)
        ? sanitizeDecorations(data.decorations as DecorationItem[])
        : [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}
