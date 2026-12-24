import { CustomColors, THEME_PALETTES, ThemeId, ThemePalette } from '../types';

function clamp(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function hexToRgb(hex: string): [number, number, number] | null {
  const cleaned = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return null;
  const num = parseInt(cleaned, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

function shade(hex: string, factor: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  return rgbToHex(rgb[0] * factor, rgb[1] * factor, rgb[2] * factor);
}

function mix(hexA: string, hexB: string, t: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  if (!a || !b) return hexA;
  return rgbToHex(
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t
  );
}

function luminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Resolves a full cohesive ThemePalette by layering any user-picked custom colors
 * over the selected base theme and deriving complementary shades & readable contrast.
 */
export function resolvePalette(
  themeId: ThemeId,
  custom: CustomColors | undefined
): ThemePalette {
  const base = THEME_PALETTES[themeId] ?? THEME_PALETTES.burgundy;
  if (!custom) return base;

  const cardBg = custom.cardBg || base.cardBg;
  const globeInnerBg = custom.globeInnerBg || base.globeInnerBg;
  const pedestalBg = custom.pedestalBg || base.pedestalBg;
  const inkColor = custom.inkColor || base.inkColor;
  const frostColor = custom.frostColor || base.frostColor;

  const inkIsLight = luminance(inkColor) > 0.4;
  const frostIsLight = luminance(frostColor) > 0.4;
  const cardIsLight = luminance(cardBg) > 0.45;

  const frostInk = frostIsLight
    ? shade(cardBg, luminance(cardBg) > 0.4 ? 0.35 : 0.92)
    : '#f7eee8';

  const inkRgb = hexToRgb(inkColor) ?? [241, 228, 220];

  return {
    ...base,
    cardBg,
    pageBg: custom.cardBg
      ? cardIsLight
        ? shade(cardBg, 0.86)
        : shade(cardBg, 0.52)
      : base.pageBg,
    globeInnerBg,
    globeInnerRim: custom.globeInnerBg ? shade(globeInnerBg, 0.76) : base.globeInnerRim,
    pedestalBg,
    pedestalShadow: custom.pedestalBg ? shade(pedestalBg, 0.56) : base.pedestalShadow,
    inkColor,
    inkMuted: custom.inkColor
      ? mix(inkColor, cardBg, inkIsLight ? 0.25 : 0.3)
      : base.inkMuted,
    frostColor,
    frostInk: custom.frostColor || custom.cardBg ? frostInk : base.frostInk,
    snowbankLight: custom.frostColor ? mix(frostColor, '#ffffff', 0.14) : base.snowbankLight,
    snowbankMid: custom.frostColor ? shade(frostColor, 0.93) : base.snowbankMid,
    snowbankDeep: custom.frostColor ? shade(frostColor, 0.84) : base.snowbankDeep,
    accentBg: `rgba(${inkRgb[0]}, ${inkRgb[1]}, ${inkRgb[2]}, 0.09)`,
    accentBorder: `rgba(${inkRgb[0]}, ${inkRgb[1]}, ${inkRgb[2]}, 0.25)`,
  };
}
