# VINTALE — Drive the Dubai Night

A scroll-driven, full-viewport HTML5 Canvas luxury sports car experience built with **React 19**, **TypeScript**, **Vite**, and **Tailwind CSS v4**. Scrolling scrubs smoothly through an extracted WebP image sequence while synchronized editorial typography, telemetry readouts, and an interactive reservation bar animate over the canvas.

## Features

- **HTML5 Canvas Scroll Scrubbing**: 240 preloaded WebP frames (`24 fps`) rendered onto a sticky full-screen `<canvas>` with `requestAnimationFrame` linear interpolation (`lerp`) and responsive `object-fit: cover` scaling.
- **Scroll-Synchronized Editorial Beats**:
  - **0% – 22%**: `DRIVE THE / DUBAI / NIGHT` hero display with `FROM AIRPORT / TO / DRIVER'S SEAT ©` and `Y26` framing.
  - **25% – 51%**: `FORTY CARS. ONE SKYLINE.`
  - **53% – 76%**: `AT YOUR DOOR IN SIXTY MINUTES.`
  - **78% – 100%**: `YOUR SEAT IS WAITING.` with an interactive glassmorphic reservation bar.
- **Dynamic Telemetry HUD**: Bottom-left numeric readout (`808` → `367` → `198` → `123`) synced to scroll progress.
- **Section-Wise Frame Pipeline**: Python + OpenCV (`cv2`) extraction script that outputs optimized WebP sequences into `src/assets/images/frames/<section>/`, automatically bundled by Vite via `import.meta.glob`.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Fonts**: Plus Jakarta Sans, Inter, JetBrains Mono (Google Fonts)
- **Media Pipeline**: Python 3 + OpenCV (`opencv-python`)

## Project Structure

```text
sports-car/
├── docs/                          # Project documentation
│   ├── architecture.md            # Canvas scroll engine & asset pipeline
│   ├── components.md              # UI components & scroll beat timings
│   └── frame-extraction.md        # Video-to-WebP extraction guide
├── scripts/
│   └── extract-frames.py          # Extracts video frames into WebP
├── src/
│   ├── assets/
│   │   ├── images/frames/section-1/ # Extracted WebP frames (240 frames)
│   │   └── videos/                # Source & reference videos
│   ├── components/
│   │   ├── HeroSceneOverlays.tsx  # 4 scroll-synced text & booking beats
│   │   ├── Navbar.tsx             # Fixed top header & section navigation
│   │   └── TelemetryHUD.tsx       # Dynamic bottom-left telemetry counter
│   ├── constants/
│   │   └── frames.ts              # Vite import.meta.glob frame loader
│   ├── hooks/
│   │   └── useScrollFrameSequence.ts # Preloader, rAF lerp & canvas renderer
│   ├── App.tsx                    # Main layout & sticky canvas container
│   ├── index.css                  # Tailwind v4 & theme font tokens
│   └── main.tsx                   # React entry point
├── index.html
├── package.json
└── vite.config.ts
```

## Getting Started

### Prerequisites

- **Node.js** `20+` and **npm**
- **Python 3** with `opencv-python` (only required if re-extracting video frames)

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Production Build & Lint

```bash
npm run build
npm run lint
```

### Re-extracting Video Frames (Optional)

If you update the source video in `src/assets/videos/section_final/sports-cars-section-1.mp4`, regenerate the WebP frames with:

```bash
python scripts/extract-frames.py
```

## Documentation

- [Architecture Overview](docs/architecture.md)
- [Components & Scroll Beats](docs/components.md)
- [Frame Extraction Pipeline](docs/frame-extraction.md)
