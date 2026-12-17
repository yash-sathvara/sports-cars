# Frame Extraction Pipeline

## Overview

`scripts/extract-frames.py` converts a source `.mp4` video into an optimized WebP image sequence using Python and OpenCV (`cv2`).

## Configuration

| Constant | Value | Purpose |
| :--- | :--- | :--- |
| `INPUT_VIDEO` | `src/assets/videos/section_final/sports-cars-section-1.mp4` | Source video file |
| `OUTPUT_DIR` | `src/assets/images/frames/section-1` | Destination folder for extracted frames |
| `TARGET_FPS` | `24` | Output frame rate (balances smoothness and bundle size) |
| `TARGET_WIDTH` | `1600` | Max width in pixels (aspect ratio preserved) |
| `WEBP_QUALITY` | `82` | WebP compression quality (`0–100`) |

## Folder Behavior

Before extracting, the script checks `os.path.exists(OUTPUT_DIR)`:
- If the folder does **not** exist, it creates `src/assets/images/frames/section-1/`.
- If the folder **already** exists, it writes `frame-0001.webp` … `frame-NNNN.webp` directly into it.

## Running Extraction

```bash
python scripts/extract-frames.py
```

## Adding Future Sections

1. Place the new source video under `src/assets/videos/section_final/`.
2. Extract frames into `src/assets/images/frames/section-2/`.
3. Add a matching `import.meta.glob('../assets/images/frames/section-2/*.webp', { eager: true })` export in `src/constants/frames.ts`.
4. Pass the new frame count and resolver to `useScrollFrameSequence` in a new section component.
