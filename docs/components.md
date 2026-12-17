# Components & Scroll Beats

## `Navbar` (`src/components/Navbar.tsx`)

- Fixed top bar (`z-40`) with `pointer-events-none` on the wrapper and `pointer-events-auto` on interactive controls.
- **Left**: `VINTALE°` wordmark button that smoothly scrolls back to `progress = 0`.
- **Right**: `ABOUT` (`0.34`), `FLEET` (`0.60`), `PROCESS` (`0.85`), and `CONTACT ↗` (`0.95`), each calling `onNavigateProgress` for smooth scrolling to that scene.

## `HeroSceneOverlays` (`src/components/HeroSceneOverlays.tsx`)

Uses `getSceneTransform(progress, inStart, inEnd, outStart, outEnd, holdAtEnd)` to animate opacity, vertical translation (`translate3d`), scale, and subtle blur across four scroll beats:

| Beat | Scroll Range | Content | Behavior |
| :--- | :--- | :--- | :--- |
| **Beat 1** | `0.00 – 0.22` | `DRIVE THE / DUBAI / NIGHT`, top-right tagline, `FLEET`, `ABOVE` / `LUXURY CAR RENTAL`, `FROM AIRPORT / TO / DRIVER'S SEAT ©`, `Y26` | Visible at initial load; scales up, blurs, and fades out as you scroll past `0.05`. |
| **Beat 2** | `0.25 – 0.51` | `THE FLEET` / `FORTY CARS. ONE SKYLINE.` + description | Fades/slides in after Beat 1 exits; exits before Beat 3. |
| **Beat 3** | `0.53 – 0.76` | `WHITE-GLOVE DISPATCH` / `AT YOUR DOOR IN SIXTY MINUTES.` + description | Tracks the highway chase scene. |
| **Beat 4** | `0.78 – 1.00` | `YOUR SEAT IS WAITING.` + interactive reservation form | Holds at `1.00`; enables `pointer-events: auto` when opacity `> 0.35`. Includes vehicle, delivery point, pick-up date, and `RESERVE NOW →` confirmation state. |

## `TelemetryHUD` (`src/components/TelemetryHUD.tsx`)

- Hidden during Beat 1 (`progress < 0.18`) so `FROM AIRPORT / TO / DRIVER'S SEAT ©` occupies the bottom-left corner cleanly.
- Fades in from `0.18` to `0.26` and interpolates numeric values across the remaining scroll track:
  - `0.18 – 0.45`: `808` → `367` (`HP`, `SHEIKH ZAYED CORRIDOR`)
  - `0.45 – 0.72`: `367` → `198` (`KM/H`, `CHIRON SUPER SPORT`)
  - `0.72 – 1.00`: `198` → `123` (`MIN`, `CONCIERGE DISPATCH`)
