# Interactive Snow Globe

A customizable, shareable greeting card app featuring a playable snow globe with a wipe-to-reveal frosted cover, falling snow, a 3D two-sided photo flip, custom colors, die-cut holiday stickers, and vintage postal stamps.

## Features

### Playable Snow Globe Card
- **Wipe to reveal**: Rub across the grainy frosted glass dome with a finger or mouse to erase the frost and reveal your card. You can also tap the globe or press `Enter` / `Space` to reveal immediately.
- **3D photo flip**: Tap or click the revealed photo (or press `Enter` / `Space`) to flip smoothly back and forth between your front and back photos.
- **Calm falling snow**: Gentle continuous snowfall drifts behind the photo inside the glass dome, with adjustable snowfall density (`40%`–`180%`).
- **Clear photos by default**: Photos render crisp and unobstructed behind the snow, with optional **Clear**, **Warm Sepia**, and **B&W** filters.
- **Replay & sound**: Reset back to the frosted cover at any time with **Replay** (or press `R`), and toggle subtle synthesized sound effects for wiping, revealing, and flipping.

### Creator Flow (No Sample Photos)
- Starts cleanly on the **Make a snow globe** screen asking for:
  - **Two uploaded photos** (Front photo and Back photo), automatically center-cropped to square.
  - **To**, **From**, and your personal **Message** (up to 220 characters; `To:` and `From:` prefixes are added automatically if omitted).
  - A starting card color theme.
- Drafts save automatically in your browser so you can come back and keep customizing before sharing.

### Full Customization
Open **Customize** to adjust everything on the card across two tabs:

- **Card & photos**
  - Replace either the Front or Back photo at any time.
  - Switch photo filter: **Clear**, **Warm Sepia**, or **B&W**.
  - Edit **To**, **From**, **Message**, and the **Frost prompt** text.
  - Choose from 4 theme presets: **Burgundy Wine**, **Forest Pine**, **Midnight Slate**, and **Dusty Plum**.
  - Fine-tune 5 individual colors with hex pickers: **Card background**, **Globe sky**, **Base color**, **Text & outlines**, and **Snow & frost** (with one-click **Reset colors**).
  - Adjust **Snowfall density** (`40%`–`180%`).
- **Stickers & stamps**
  - Apply 6 one-click border layouts: **Cozy corner**, **Holiday cheer**, **Keepsake mail**, **Winter cabin**, **Love note**, and **Starry wish**.
  - Filter across **5 decoration themes** (`All`, `Holiday`, `Cozy`, `Love`, `Starry`, `Stamps`) containing **18 real die-cut stickers** and **5 vintage stamps**:
    - **Holiday**: Santa Bear, Gingerbread, Hot Cocoa, Snowman, Reindeer, Gift Box
    - **Cozy Winter**: Penguin, Knit Mitten, Snow Cabin, Pine Sprig
    - **Sweet & Love**: Love Letter, Heart Cookie, Rose Bouquet, Bow Cherries
    - **Starry Night**: Sleepy Moon, Glow Lantern, Shooting Star, Crystal Flake
    - **Vintage Stamps**: North Pole Post, Wavy Postmark, Snow Wax Seal, Airmail Label, Frost 05¢ Stamp
  - Drag decorations directly around the card borders. When selected, use the floating quick-edit bar to rotate (`-15°` / `+15°`), resize (`−` / `+`), or remove, or use the keyboard (`Arrow` keys to nudge, `Delete`/`Backspace` to remove, `Esc` to deselect).
- Start fresh anytime with **New card**.

### Shareable View-Only Links
- Click **Share** to generate a unique, read-only link (`?card=<id>`) stored in Firebase Firestore.
- Copy the link directly or send it through your device's native share sheet (when supported).
- **Strictly view-only for recipients**: Anyone opening a shared link can wipe to reveal, flip between both photos, replay, and toggle sound—all editing controls are hidden and stickers/stamps are locked in place. A single **Make it yours** button lets recipients create their own card from scratch.
- Shared cards are immutable once created and do not overwrite the recipient's local draft.

### Responsive Design
- Adapts cleanly across **mobile**, **tablet**, and **laptop** viewports with touch-friendly controls, full-bleed mobile layout, framed card presentation on larger screens, and fluid dome sizing.

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `Enter` / `Space` | Reveal the snow globe (when covered) or flip between photos |
| `R` | Replay from the frosted cover |
| `Esc` | Close the Customize drawer / Share modal, or deselect a sticker |
| `Arrow` keys | Nudge the selected sticker or stamp |
| `Delete` / `Backspace` | Remove the selected sticker or stamp |

## Tech Stack
- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4**
- **Firebase Firestore** (write-once shareable card storage with security rules)
- **Web Audio API** (subtle synthesized wipe, reveal, and flip sounds)
- **HTML5 Canvas** (frost wipe cover and snowfall animation)
- **Google Fonts**: *Cedarville Cursive*, *Courier Prime*, and *DM Sans*

## Local Development

```bash
npm install
npm run dev
```

Available scripts:
- `npm run dev` — Start the Vite dev server on port 3000
- `npm run build` — Build for production
- `npm run preview` — Preview the production build locally
- `npm run lint` — Run TypeScript type checking (`tsc --noEmit`)
