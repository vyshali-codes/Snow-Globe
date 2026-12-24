export type GlobeState = 'covered' | 'revealed';

export type PhotoFilter = 'bw' | 'sepia' | 'color';

export type ThemeId = 'burgundy' | 'pine' | 'midnight' | 'plum';

export interface PhotoItem {
  id: string;
  src: string;
  caption?: string;
  tilt: number;
}

export interface ThemePalette {
  id: ThemeId;
  name: string;
  pageBg: string;
  cardBg: string;
  globeInnerBg: string;
  globeInnerRim: string;
  pedestalBg: string;
  pedestalShadow: string;
  inkColor: string;
  inkMuted: string;
  frostColor: string;
  frostInk: string;
  snowbankLight: string;
  snowbankMid: string;
  snowbankDeep: string;
  accentBg: string;
  accentBorder: string;
}

export type DecorationCategory = 'sticker' | 'stamp';

export type DecorationType =
  | 'sticker-bear-santa'
  | 'sticker-gingerbread'
  | 'sticker-hot-cocoa'
  | 'sticker-snowman'
  | 'sticker-reindeer'
  | 'sticker-gift-bow'
  | 'stamp-northpole'
  | 'stamp-postmark'
  | 'stamp-wax-seal'
  | 'stamp-airmail'
  | 'stamp-snowflake';

export interface DecorationItem {
  id: string;
  type: DecorationType;
  /** X position as percentage of card width (0–100) */
  x: number;
  /** Y position as percentage of card height (0–100) */
  y: number;
  /** Rotation angle in degrees */
  rotation: number;
  /** Scale multiplier (0.65–1.5) */
  scale: number;
}

export interface DecorationMeta {
  type: DecorationType;
  label: string;
  category: DecorationCategory;
  defaultScale: number;
}

export const DECORATION_CATALOG: DecorationMeta[] = [
  // Cute real die-cut holiday stickers
  { type: 'sticker-bear-santa', label: 'Santa Bear', category: 'sticker', defaultScale: 1.0 },
  { type: 'sticker-gingerbread', label: 'Gingerbread', category: 'sticker', defaultScale: 0.96 },
  { type: 'sticker-hot-cocoa', label: 'Hot Cocoa', category: 'sticker', defaultScale: 0.96 },
  { type: 'sticker-snowman', label: 'Snowman', category: 'sticker', defaultScale: 1.0 },
  { type: 'sticker-reindeer', label: 'Reindeer', category: 'sticker', defaultScale: 1.0 },
  { type: 'sticker-gift-bow', label: 'Gift Box', category: 'sticker', defaultScale: 0.95 },
  // Vintage postal stamps & seals
  { type: 'stamp-northpole', label: 'North Pole Post', category: 'stamp', defaultScale: 0.98 },
  { type: 'stamp-postmark', label: 'Wavy Postmark', category: 'stamp', defaultScale: 1.0 },
  { type: 'stamp-wax-seal', label: 'Snow Wax Seal', category: 'stamp', defaultScale: 0.95 },
  { type: 'stamp-airmail', label: 'Airmail Label', category: 'stamp', defaultScale: 1.0 },
  { type: 'stamp-snowflake', label: 'Frost 05¢ Stamp', category: 'stamp', defaultScale: 0.95 },
];

export const BORDER_PRESETS: {
  id: string;
  label: string;
  items: Omit<DecorationItem, 'id'>[];
}[] = [
  {
    id: 'cozy',
    label: 'Cozy corner',
    items: [
      { type: 'sticker-bear-santa', x: 84, y: 12, rotation: 6, scale: 0.95 },
      { type: 'sticker-hot-cocoa', x: 14, y: 89, rotation: -8, scale: 0.9 },
      { type: 'stamp-postmark', x: 67, y: 13, rotation: -10, scale: 0.88 },
    ],
  },
  {
    id: 'holiday',
    label: 'Holiday cheer',
    items: [
      { type: 'sticker-snowman', x: 85, y: 12, rotation: 7, scale: 0.92 },
      { type: 'sticker-reindeer', x: 13, y: 88, rotation: -7, scale: 0.94 },
      { type: 'sticker-gift-bow', x: 86, y: 78, rotation: 9, scale: 0.85 },
      { type: 'sticker-gingerbread', x: 13, y: 21, rotation: -12, scale: 0.84 },
    ],
  },
  {
    id: 'keepsake',
    label: 'Keepsake mail',
    items: [
      { type: 'stamp-airmail', x: 77, y: 9, rotation: 4, scale: 0.98 },
      { type: 'stamp-northpole', x: 86, y: 22, rotation: -6, scale: 0.88 },
      { type: 'stamp-wax-seal', x: 15, y: 89, rotation: -8, scale: 0.92 },
      { type: 'sticker-gift-bow', x: 12, y: 22, rotation: -10, scale: 0.78 },
    ],
  },
];

export interface CustomColors {
  cardBg?: string;
  globeInnerBg?: string;
  pedestalBg?: string;
  inkColor?: string;
  frostColor?: string;
}

export interface CardConfig {
  toText: string;
  fromText: string;
  message: string;
  wipePrompt: string;
  photos: PhotoItem[];
  photoFilter: PhotoFilter;
  themeId: ThemeId;
  customColors: CustomColors;
  snowDensity: number; // 0.5 to 1.8
  soundEnabled: boolean;
  decorations: DecorationItem[];
}

export const THEME_PALETTES: Record<ThemeId, ThemePalette> = {
  burgundy: {
    id: 'burgundy',
    name: 'Burgundy Wine',
    pageBg: '#23070b',
    cardBg: '#461016',
    globeInnerBg: '#622b2f',
    globeInnerRim: '#4d1e22',
    pedestalBg: '#5e161d',
    pedestalShadow: '#350a0f',
    inkColor: '#f1e4dc',
    inkMuted: '#d8c2b7',
    frostColor: '#cec0b6',
    frostInk: '#4d1d22',
    snowbankLight: '#d8cac0',
    snowbankMid: '#c7b7ad',
    snowbankDeep: '#b4a398',
    accentBg: 'rgba(241, 228, 220, 0.08)',
    accentBorder: 'rgba(241, 228, 220, 0.22)',
  },
  pine: {
    id: 'pine',
    name: 'Forest Pine',
    pageBg: '#0c1612',
    cardBg: '#1b2f26',
    globeInnerBg: '#324b40',
    globeInnerRim: '#23382e',
    pedestalBg: '#284034',
    pedestalShadow: '#122019',
    inkColor: '#eee8dd',
    inkMuted: '#cbd0c6',
    frostColor: '#ccd1ca',
    frostInk: '#243a30',
    snowbankLight: '#dadcd5',
    snowbankMid: '#c5cbc3',
    snowbankDeep: '#aeb7ae',
    accentBg: 'rgba(238, 232, 221, 0.08)',
    accentBorder: 'rgba(238, 232, 221, 0.22)',
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight Slate',
    pageBg: '#0b1018',
    cardBg: '#182436',
    globeInnerBg: '#2e3f57',
    globeInnerRim: '#202e42',
    pedestalBg: '#23344d',
    pedestalShadow: '#101927',
    inkColor: '#ece9e4',
    inkMuted: '#c2ccd8',
    frostColor: '#c9cfd8',
    frostInk: '#1e2c40',
    snowbankLight: '#d7dce3',
    snowbankMid: '#c2cad4',
    snowbankDeep: '#abb4c2',
    accentBg: 'rgba(236, 233, 228, 0.08)',
    accentBorder: 'rgba(236, 233, 228, 0.22)',
  },
  plum: {
    id: 'plum',
    name: 'Dusty Plum',
    pageBg: '#160b14',
    cardBg: '#351b2f',
    globeInnerBg: '#503249',
    globeInnerRim: '#3e2337',
    pedestalBg: '#47253f',
    pedestalShadow: '#23101f',
    inkColor: '#f2e6ea',
    inkMuted: '#d6bec8',
    frostColor: '#d0c4ca',
    frostInk: '#3d1f35',
    snowbankLight: '#dcd0d6',
    snowbankMid: '#cbbdc4',
    snowbankDeep: '#b7a7b0',
    accentBg: 'rgba(242, 230, 234, 0.08)',
    accentBorder: 'rgba(242, 230, 234, 0.22)',
  },
};

export const EMPTY_CONFIG: CardConfig = {
  toText: '',
  fromText: '',
  message: '',
  wipePrompt: 'wipe to reveal',
  photos: [],
  photoFilter: 'color',
  themeId: 'burgundy',
  customColors: {},
  snowDensity: 1.0,
  soundEnabled: true,
  decorations: [],
};
