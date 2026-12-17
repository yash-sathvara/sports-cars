# Architecture Overview

## 1. Scroll-Pinned Canvas Engine (`useScrollFrameSequence`)

Located in `src/hooks/useScrollFrameSequence.ts`, this hook powers the scroll-driven animation:

1. **Preloading**:
   - Iterates over all frame URLs (`SECTION_1_TOTAL_FRAMES = 240`) and creates `HTMLImageElement` instances with `decoding = 'async'`.
   - Tracks `loadProgress` (`0–100%`) and sets `isReady = true` once all frames settle, fading out the preloader overlay in `App.tsx`.
2. **Scroll Progress Calculation**:
   - `App.tsx` wraps a sticky `100vh` viewport inside a `550vh` scroll container (`scrollContainerRef`).
   - On each `requestAnimationFrame` tick, `targetProgress` is computed from `-rect.top / (container.offsetHeight - window.innerHeight)` clamped to `[0, 1]`.
3. **Momentum Smoothing (`lerp`)**:
   - `smoothedProgress += (targetProgress - smoothedProgress) * 0.12` prevents stepped mouse-wheel jumps and creates fluid deceleration.
4. **High-DPI `cover` Rendering**:
   - Canvas backing store scales by `Math.min(window.devicePixelRatio || 1, 2)` on window resize.
   - Only redraws when `frameIdx` changes, using `Math.max(cw / iw, ch / ih)` to fill the viewport edge-to-edge without stretching.

## 2. Asset Bundling (`src/constants/frames.ts`)

Frames stored in `src/assets/images/frames/section-1/*.webp` are imported eagerly at build time using Vite's `import.meta.glob`:

```ts
const section1Modules = import.meta.glob<{ default: string }>(
  '../assets/images/frames/section-1/*.webp',
  { eager: true },
)
```

Keys are sorted lexicographically (`frame-0001.webp` … `frame-0240.webp`) and mapped to hashed asset URLs so both `vite dev` and `vite build` resolve every frame reliably.

## 3. Sticky Layout & Legibility Scrims

In `src/index.css`, `html` and `body` use `overflow-x: clip` rather than `overflow-x: hidden` so `position: sticky` remains active across all browsers. `App.tsx` layers subtle radial and linear gradient scrims over the canvas to keep white typography legible against bright night-time highlights.
