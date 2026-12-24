import { DecorationType, ThemePalette } from '../types';

interface StickerArtProps {
  type: DecorationType;
  palette: ThemePalette;
  className?: string;
}

const STICKER_IMAGES: Partial<Record<DecorationType, { src: string; alt: string }>> = {
  'sticker-bear-santa': {
    src: '/assets/stickers/bear_santa.png',
    alt: 'Cute teddy bear in Santa hat',
  },
  'sticker-gingerbread': {
    src: '/assets/stickers/gingerbread.png',
    alt: 'Smiling gingerbread cookie',
  },
  'sticker-hot-cocoa': {
    src: '/assets/stickers/hot_cocoa.png',
    alt: 'Cozy mug of hot cocoa',
  },
  'sticker-snowman': {
    src: '/assets/stickers/snowman.png',
    alt: 'Cute snowman with scarf',
  },
  'sticker-reindeer': {
    src: '/assets/stickers/reindeer.png',
    alt: 'Baby reindeer wearing scarf',
  },
  'sticker-gift-bow': {
    src: '/assets/stickers/gift_bow.png',
    alt: 'Wrapped gift with cream bow',
  },
  // Cozy Winter
  'sticker-penguin': {
    src: '/assets/stickers/penguin.png',
    alt: 'Baby penguin in knit beanie and scarf',
  },
  'sticker-mitten': {
    src: '/assets/stickers/mitten.png',
    alt: 'Knitted red winter mitten with snowflake',
  },
  'sticker-cabin': {
    src: '/assets/stickers/cabin.png',
    alt: 'Cozy snowy log cabin with glowing windows',
  },
  'sticker-pine-sprig': {
    src: '/assets/stickers/pine_sprig.png',
    alt: 'Pine sprig with berries, pinecone, and ribbon',
  },
  // Sweet & Love
  'sticker-love-letter': {
    src: '/assets/stickers/love_letter.png',
    alt: 'Vintage envelope sealed with a heart wax seal',
  },
  'sticker-heart-cookie': {
    src: '/assets/stickers/heart_cookie.png',
    alt: 'Heart-shaped iced sugar cookie with sprinkles',
  },
  'sticker-rose-bouquet': {
    src: '/assets/stickers/rose_bouquet.png',
    alt: 'Mini bouquet of blush and cream roses',
  },
  'sticker-cherries': {
    src: '/assets/stickers/cherries.png',
    alt: 'Sweet burgundy cherries tied with cream bow',
  },
  // Starry Night
  'sticker-crescent-moon': {
    src: '/assets/stickers/crescent_moon.png',
    alt: 'Sleepy crescent moon wearing a knit nightcap',
  },
  'sticker-lantern': {
    src: '/assets/stickers/lantern.png',
    alt: 'Glowing vintage brass lantern with holly',
  },
  'sticker-shooting-star': {
    src: '/assets/stickers/shooting_star.png',
    alt: 'Sparkling golden shooting star with swirl trail',
  },
  'sticker-crystal-flake': {
    src: '/assets/stickers/crystal_flake.png',
    alt: 'Ornate frosted crystal snowflake',
  },
};

/**
 * Renders real illustrated die-cut holiday stickers and vintage postal stamps.
 */
export function StickerArt({
  type,
  palette,
  className = 'w-full h-full',
}: StickerArtProps) {
  const realSticker = STICKER_IMAGES[type];
  if (realSticker) {
    return (
      <img
        src={realSticker.src}
        alt={realSticker.alt}
        referrerPolicy="no-referrer"
        draggable={false}
        className={`${className} object-contain pointer-events-none select-none`}
      />
    );
  }

  const ink = palette.inkColor;
  const muted = palette.inkMuted;
  const bg = palette.cardBg;
  const pedestal = palette.pedestalBg;
  const frost = palette.frostColor;

  const berry = '#c85a5e';
  const sage = '#8ea18a';
  const gold = '#dfc08b';

  switch (type) {
    case 'stamp-northpole':
      return (
        <svg viewBox="0 0 88 104" fill="none" className={className} aria-hidden="true">
          <path
            d="M 8 6 Q 12 10 16 6 Q 20 10 24 6 Q 28 10 32 6 Q 36 10 40 6 Q 44 10 48 6 Q 52 10 56 6 Q 60 10 64 6 Q 68 10 72 6 Q 76 10 80 6
               Q 76 12 80 16 Q 76 20 80 24 Q 76 28 80 32 Q 76 36 80 40 Q 76 44 80 48 Q 76 52 80 56 Q 76 60 80 64 Q 76 68 80 72 Q 76 76 80 80 Q 76 84 80 88 Q 76 92 80 96
               Q 76 92 72 96 Q 68 92 64 96 Q 60 92 56 96 Q 52 92 48 96 Q 44 92 40 96 Q 36 92 32 96 Q 28 92 24 96 Q 20 92 16 96 Q 12 92 8 96
               Q 12 92 8 88 Q 12 84 8 80 Q 12 76 8 72 Q 12 68 8 64 Q 12 60 8 56 Q 12 52 8 48 Q 12 44 8 40 Q 12 36 8 32 Q 12 28 8 24 Q 12 20 8 16 Q 12 12 8 6 Z"
            fill={ink}
            fillOpacity="0.93"
          />
          <rect x="16" y="14" width="56" height="74" fill={pedestal} />
          <rect
            x="19"
            y="17"
            width="50"
            height="68"
            stroke={ink}
            strokeWidth="0.9"
            strokeOpacity="0.65"
          />
          <text
            x="44"
            y="29"
            textAnchor="middle"
            fill={ink}
            fontSize="6.4"
            fontFamily="Courier Prime, monospace"
            letterSpacing="0.8"
          >
            NORTH POLE
          </text>
          <circle cx="44" cy="49" r="14" stroke={ink} strokeWidth="1.2" fill={bg} />
          <path d="M 32 56 Q 44 50 56 56 A 14 14 0 0 1 32 56 Z" fill={frost} fillOpacity="0.85" />
          <circle cx="39" cy="45" r="1.1" fill={ink} />
          <circle cx="48" cy="43" r="0.9" fill={ink} />
          <circle cx="44" cy="49" r="1.0" fill={ink} />
          <path d="M 34 62 L 54 62 L 57 69 L 31 69 Z" fill={ink} fillOpacity="0.88" />
          <text
            x="44"
            y="79"
            textAnchor="middle"
            fill={ink}
            fontSize="9.5"
            fontWeight="700"
            fontFamily="Courier Prime, monospace"
          >
            25¢
          </text>
        </svg>
      );

    case 'stamp-postmark':
      return (
        <svg viewBox="0 0 120 76" fill="none" className={className} aria-hidden="true">
          <g stroke={ink} strokeOpacity="0.72">
            <circle cx="38" cy="38" r="29" strokeWidth="1.4" />
            <circle cx="38" cy="38" r="22" strokeWidth="0.9" strokeDasharray="3 2" />
            <text
              x="38"
              y="32"
              textAnchor="middle"
              fill={ink}
              fillOpacity="0.78"
              fontSize="6.4"
              fontFamily="Courier Prime, monospace"
              letterSpacing="0.9"
            >
              DEC 25
            </text>
            <text
              x="38"
              y="42"
              textAnchor="middle"
              fill={ink}
              fillOpacity="0.78"
              fontSize="5.4"
              fontFamily="Courier Prime, monospace"
              letterSpacing="0.6"
            >
              WINTER
            </text>
            <text
              x="38"
              y="50"
              textAnchor="middle"
              fill={ink}
              fillOpacity="0.78"
              fontSize="5.4"
              fontFamily="Courier Prime, monospace"
              letterSpacing="0.6"
            >
              MAIL
            </text>
            {[22, 30, 38, 46, 54].map((y, idx) => (
              <path
                key={idx}
                d={`M 68 ${y} Q 77 ${y - 4.5} 86 ${y} T 104 ${y} T 118 ${y - 2}`}
                strokeWidth="1.25"
                strokeLinecap="round"
              />
            ))}
          </g>
        </svg>
      );

    case 'stamp-wax-seal':
      return (
        <svg viewBox="0 0 84 84" fill="none" className={className} aria-hidden="true">
          <path
            d="M 42 7 C 52 5, 62 11, 69 19 C 76 28, 79 40, 74 52 C 70 64, 59 75, 45 77 C 31 79, 17 72, 11 59 C 5 46, 7 31, 15 20 C 23 10, 32 8, 42 7 Z"
            fill={berry}
          />
          <path
            d="M 42 11 C 50 9, 59 14, 65 21 C 72 29, 74 40, 70 51 C 66 61, 56 71, 44 73 C 32 74, 20 68, 15 57 C 10 46, 11 33, 18 23 C 25 13, 34 12, 42 11 Z"
            stroke="#5c171b"
            strokeWidth="1.4"
            strokeOpacity="0.45"
          />
          <circle cx="42" cy="42" r="22" stroke="#f7dfd8" strokeWidth="1.5" strokeOpacity="0.72" />
          <circle cx="42" cy="42" r="19" fill="#a84347" fillOpacity="0.45" />
          <g stroke="#f7e6de" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.92">
            <line x1="42" y1="28" x2="42" y2="56" />
            <line x1="28" y1="42" x2="56" y2="42" />
            <line x1="32" y1="32" x2="52" y2="52" />
            <line x1="52" y1="32" x2="32" y2="52" />
            <path d="M 39 31 L 42 34 L 45 31" />
            <path d="M 39 53 L 42 50 L 45 53" />
            <path d="M 31 39 L 34 42 L 31 45" />
            <path d="M 53 39 L 50 42 L 53 45" />
          </g>
        </svg>
      );

    case 'stamp-airmail':
      return (
        <svg viewBox="0 0 116 58" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="4" width="110" height="50" rx="2" fill={ink} fillOpacity="0.94" />
          <rect x="7" y="8" width="102" height="42" fill={bg} />
          {[10, 26, 42, 58, 74, 90].map((x, idx) => (
            <polygon
              key={idx}
              points={`${x},8 ${x + 9},8 ${x + 4},13 ${x - 5},13`}
              fill={idx % 2 === 0 ? berry : sage}
              fillOpacity="0.88"
            />
          ))}
          {[10, 26, 42, 58, 74, 90].map((x, idx) => (
            <polygon
              key={idx}
              points={`${x + 4},45 ${x + 13},45 ${x + 8},50 ${x - 1},50`}
              fill={idx % 2 === 0 ? sage : berry}
              fillOpacity="0.88"
            />
          ))}
          <text
            x="58"
            y="29"
            textAnchor="middle"
            fill={ink}
            fontSize="10.2"
            fontWeight="700"
            fontFamily="Courier Prime, monospace"
            letterSpacing="1.6"
          >
            BY AIR MAIL
          </text>
          <text
            x="58"
            y="40"
            textAnchor="middle"
            fill={muted}
            fontSize="6.5"
            fontFamily="Courier Prime, monospace"
            letterSpacing="1.4"
          >
            WITH LOVE · NO. 25
          </text>
        </svg>
      );

    case 'stamp-snowflake':
      return (
        <svg viewBox="0 0 84 84" fill="none" className={className} aria-hidden="true">
          <path
            d="M 8 8 Q 12 12 16 8 Q 20 12 24 8 Q 28 12 32 8 Q 36 12 40 8 Q 44 12 48 8 Q 52 12 56 8 Q 60 12 64 8 Q 68 12 72 8 Q 76 12 76 16
               Q 72 20 76 24 Q 72 28 76 32 Q 72 36 76 40 Q 72 44 76 48 Q 72 52 76 56 Q 72 60 76 64 Q 72 68 76 72 Q 72 76 68 76
               Q 64 72 60 76 Q 56 72 52 76 Q 48 72 44 76 Q 40 72 36 76 Q 32 72 28 76 Q 24 72 20 76 Q 16 72 12 76 Q 8 76 8 72
               Q 12 68 8 64 Q 12 60 8 56 Q 12 52 8 48 Q 12 44 8 40 Q 12 36 8 32 Q 12 28 8 24 Q 12 20 8 16 Q 12 12 8 8 Z"
            fill={frost}
          />
          <rect x="16" y="16" width="52" height="52" fill={bg} />
          <rect x="19" y="19" width="46" height="46" stroke={ink} strokeWidth="0.9" strokeOpacity="0.55" />
          <g stroke={gold} strokeWidth="1.5" strokeLinecap="round">
            <line x1="42" y1="25" x2="42" y2="57" />
            <line x1="26" y1="41" x2="58" y2="41" />
            <line x1="31" y1="30" x2="53" y2="52" />
            <line x1="53" y1="30" x2="31" y2="52" />
            <circle cx="42" cy="41" r="3.5" fill={bg} />
          </g>
          <text
            x="57"
            y="61"
            textAnchor="end"
            fill={ink}
            fontSize="7.5"
            fontWeight="700"
            fontFamily="Courier Prime, monospace"
          >
            05¢
          </text>
        </svg>
      );

    default:
      return null;
  }
}
