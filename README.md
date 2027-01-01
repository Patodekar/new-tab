# New Tab

A clean, customizable new tab extension with depth-layered wallpapers, a clock, app search, bookmarks, and widgets.

Developed by **Samarth Patodekar**.

---

## Download

- **[Download `new-tab.zip`](website/new-tab.zip)** (`16.8 MB`, ready to extract and load unpacked)
- Or on GitHub: click **Code → Download ZIP** and extract the `new-tab` folder.

---

## Installation

1. Download [`new-tab.zip`](website/new-tab.zip) and extract it so you have the `new-tab` folder (containing `manifest.json`).
2. Open your browser's extensions page:
   - **Chrome:** `chrome://extensions`
   - **Edge:** `edge://extensions`
   - **Brave:** `brave://extensions`
3. Turn on **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the `new-tab` folder.
5. Open a new tab.

> **Updating:** In the extension, open **Settings → Updates → Check for updates**. If a newer version is available, click **Download update**, replace the files inside your existing `new-tab` folder, and click **Reload** (`↻`) on the Extensions page.

---

## Features

- **15 depth-layered wallpapers** across Nature, Space, and World Landmarks — the clock tucks naturally behind the scenery.
- **Optional 3D Wallpaper Engine** — turn any landscape photo into a depth-layered wallpaper locally using **Depth Anything V2 Small** (~27 MB ONNX model, removable anytime).
- **Customizable clock** — position (`2%–40%`), size (`50%–150%`), weight (`200–700`), digit border (`0–8 px`), bottom fade (`0%–100%`), **Oswald** or **New Tab UI** font, 24-hour / 12-hour format, date toggle, and 5 colors pulled automatically from the active wallpaper (saved per wallpaper).
- **Unified search bar** — search Google **and** matching apps from your dock in a live dropdown above the bar (`↑`/`↓` + `Enter` or click).
- **Add Apps with bookmarks & search** — open `+ → Apps` to add a custom link, toggle **Popular apps**, or browse **all websites from your browser bookmarks** with a live search bar.
- **App dock & drawer mode** — drag to reorder apps, right-click to edit/refresh icons/remove, switch between scrolling **Bar** and expandable **Drawer** mode.
- **Widgets on demand** — draggable (free or snap-to-grid) with none auto-added by default: World Clock, Clock, Weather, App Folder, Bookmarks, Sticky Notes, To Do, Gmail accounts, and Spotify Player.
- **Built-in Weather** — optional temperature & icon next to the date (`°C` / `°F`, auto-location or searched city).
- **Light & Dark UI theme** — applies across the dock, search bar, settings, popups, and widgets.
- **Live Preview in Settings** — mirrors every tweak in real time before closing Settings.
- **Backup & Restore** — export and import apps, widgets, notes, and settings as JSON.
- **In-extension Update Checker** — **Settings → Updates** checks `website/version.json` for new releases.
- **Minimal `+` SVG favicon** — adapts to light and dark browser tab bars.
- **Local-first & private** — no tracking or forced accounts; data stays in local browser storage and IndexedDB.

---

## Default Setup

On a fresh install (or after clicking **Reset clock**):

| Setting | Default |
| --- | --- |
| Wallpaper | **Misty pines** |
| Clock Position | `13%` |
| Clock Size | `150%` |
| Clock Font | **Oswald** |
| Clock Weight | `400` |
| Digit Border | `0 px` |
| Clock Fade | `85%` |
| Clock Color | Default (first White swatch) |
| Time Format | **24-hour** |
| Date | Shown |
| Default Widgets | None auto-added |

---

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `/` | Focus the search bar |
| Any letter / number | Start typing directly into search (when enabled in Settings) |
| `↑` / `↓` + `Enter` | Select and open a matching app from the search dropdown |
| `Enter` | Submit a Google search (when no app is highlighted) |
| `Esc` | Close the dropdown/dialog, or clear and unfocus search |

---

## Built-in Wallpapers

| Category | Wallpapers |
| --- | --- |
| **Nature** | Alpine night, Desert sunset, Basalt coast, Aurora peaks, Misty pines, Moonlit lake |
| **Space** | Earthrise, Lunar crater, Saturn horizon, Martian valley |
| **Landmarks** | Eiffel Tower, Great Wall of China, Burj Khalifa, Statue of Liberty, Statue of Unity |

---

## Showcase Website

The self-contained showcase site lives in [`website/`](website/index.html) (includes its own `images/`, `fonts/`, `assets/`, `new-tab.zip`, and `version.json` — ready to deploy directly to Vercel with Root Directory set to `website`).

- Dark Apple Liquid Glass UI using **New Tab UI** & **Oswald** fonts
- Interactive MacBook preview with depth-layered `New Tab` title and 3D floating browser logos (Chrome, Brave, Edge, Firefox, Opera)
- Auto-rotating scenes every `2.5s` with matching background light bloom
- Filterable 15-theme gallery, feature bento cards, install guide, and floating **Donate** button with UPI QR & copyable ID

---

## Releasing an Update

1. Bump `"version"` in `manifest.json` (e.g. `1.7.1` → `1.7.2`).
2. Bump `"version"` and update `"notes"` in `website/version.json`.
3. Rebuild `website/new-tab.zip` (keeping the `new-tab/` root folder inside, excluding `website/` and `README.md`).
4. Push to GitHub (`Patodekar/new-tab`, branch `main`). Users clicking **Settings → Updates → Check for updates** will see the new version and download link.

---

## Project Structure

```text
new-tab/
├── manifest.json          # Extension manifest (MV3)
├── index.html             # Main New Tab page
├── engine.html            # 3D Wallpaper Engine UI
├── preview.html           # Live preview iframe inside Settings
├── fonts.css              # Local font declarations
├── dashboard.css          # Core layout and component styles
├── horizon-ui.css         # Glass UI, depth occlusion, and themes
├── assets/                # Extension icons, favicon.svg, notes icon, donate QR, Oswald font
├── fonts/                 # New Tab UI OpenType fonts
├── images/                # 15 wallpaper images, previews, and occlusion masks
├── js/                    # Modular extension scripts (25 files)
├── vendor/ort/            # ONNX Runtime WebAssembly files for 3D Wallpaper Engine
└── website/               # Standalone showcase website, new-tab.zip & version.json
```
