import { useCallback, useEffect, useRef, useState } from 'react'
import { FLEET_CARS } from '../data/fleet'

const TOTAL = FLEET_CARS.length

/** Share of each scroll step spent moving; the rest is a "hold" where the car sits still. */
const MOVE_SHARE = 0.6
/** Per-frame catch-up factor (at 60fps) for the scroll smoothing. */
const SMOOTHING = 0.14
/** How far the outgoing photo drifts up (fraction of panel height) while the next one wipes over it. */
const EXIT_PARALLAX = 0.28
/** Copy is fully faded once it is this many slides away from its slot. */
const TEXT_FADE_RANGE = 0.42
/** Vertical travel (px) of the small copy while it fades. */
const TEXT_SHIFT_PX = 36

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))

const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

/**
 * Turns the linear scroll position (0..TOTAL-1) into a stepped one:
 * each car holds still for a while, then moves to the next with an ease.
 */
const toSteppedPosition = (exact: number): number => {
  if (exact <= 0) return 0
  if (exact >= TOTAL - 1) return TOTAL - 1
  const base = Math.floor(exact)
  const holdEdge = (1 - MOVE_SHARE) / 2
  const t = clamp01((exact - base - holdEdge) / MOVE_SHARE)
  return base + easeInOutCubic(t)
}

export function FleetShowcaseSection() {
  const containerRef = useRef<HTMLElement | null>(null)
  const imageRefs = useRef<(HTMLDivElement | null)[]>([])
  const topRefs = useRef<(HTMLDivElement | null)[]>([])
  const titleRefs = useRef<(HTMLHeadingElement | null)[]>([])
  const bottomRefs = useRef<(HTMLDivElement | null)[]>([])

  const [activeIndex, setActiveIndex] = useState(0)
  const [bookedId, setBookedId] = useState<string | null>(null)

  useEffect(() => {
    let rafId = 0
    let smoothed = 0
    let first = true
    let lastTime = performance.now()
    let lastPos = -1
    let lastIdx = 0

    // Writes styles straight to the DOM so scrolling never triggers a React re-render.
    const applyPosition = (pos: number) => {
      for (let i = 0; i < TOTAL; i++) {
        const d = i - pos
        const abs = Math.abs(d)
        const hidden = abs >= 1

        // Photos: the next one wipes up from the bottom over the current one,
        // which drifts up slightly. No cross-fade.
        const img = imageRefs.current[i]
        if (img) {
          img.style.visibility = hidden ? 'hidden' : 'visible'
          if (!hidden) {
            const y = d > 0 ? d * 100 : d * EXIT_PARALLAX * 100
            img.style.transform = `translate3d(0, ${y.toFixed(3)}%, 0)`
          }
        }

        // Copy: small text fades + shifts, the big model name slides vertically inside a mask.
        const top = topRefs.current[i]
        const title = titleRefs.current[i]
        const bottom = bottomRefs.current[i]

        const vis = hidden ? 'hidden' : 'visible'
        if (top) top.style.visibility = vis
        if (title) title.style.visibility = vis
        if (bottom) bottom.style.visibility = vis
        if (hidden) continue

        const fade = clamp01(1 - abs / TEXT_FADE_RANGE)
        const shift = `translate3d(0, ${(d * TEXT_SHIFT_PX).toFixed(2)}px, 0)`
        if (top) {
          top.style.opacity = fade.toFixed(3)
          top.style.transform = shift
        }
        if (bottom) {
          bottom.style.opacity = fade.toFixed(3)
          bottom.style.transform = shift
        }
        if (title) {
          title.style.transform = `translate3d(0, ${(d * 105).toFixed(3)}%, 0)`
        }
      }
    }

    const tick = (now: number) => {
      const el = containerRef.current
      if (el) {
        const dt = Math.min(64, now - lastTime)
        const rect = el.getBoundingClientRect()
        const scrollable = el.offsetHeight - window.innerHeight
        const raw = scrollable > 0 ? clamp01(-rect.top / scrollable) : 0

        if (first) {
          smoothed = raw // don't animate from 0 when the page loads mid-section
          first = false
        } else {
          const k = 1 - Math.pow(1 - SMOOTHING, dt / 16.667)
          smoothed += (raw - smoothed) * k
          if (Math.abs(raw - smoothed) < 0.0003) smoothed = raw
        }

        const pos = toSteppedPosition(smoothed * (TOTAL - 1))
        if (Math.abs(pos - lastPos) > 0.0005) {
          applyPosition(pos)
          lastPos = pos
        }

        const idx = Math.min(TOTAL - 1, Math.max(0, Math.round(pos)))
        if (idx !== lastIdx) {
          lastIdx = idx
          setActiveIndex(idx)
        }
      }
      lastTime = now
      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [])

  const scrollToCar = useCallback((index: number) => {
    const el = containerRef.current
    if (!el) return
    const scrollable = el.offsetHeight - window.innerHeight
    const sectionTop = el.getBoundingClientRect().top + window.scrollY
    const targetY = sectionTop + scrollable * (index / (TOTAL - 1))
    window.scrollTo({ top: targetY, behavior: 'smooth' })
  }, [])

  const progressPercent = ((activeIndex + 1) / TOTAL) * 100

  return (
    <section
      id="section-3"
      ref={containerRef}
      className="relative h-[680vh] w-full bg-[#050507]"
      aria-label="Vintale fleet collection"
    >
      <div className="sticky top-0 flex h-screen w-full flex-col overflow-hidden bg-[#050507] lg:flex-row">
        {/* Left Side: Active Car Details */}
        <div className="relative z-20 flex w-full flex-col justify-between px-6 pt-20 pb-6 sm:px-10 md:px-14 lg:h-full lg:w-1/2 lg:py-16">
          {/* Top label */}
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold tracking-[0.22em] text-white/65 uppercase">
              THE SHOWROOM
            </span>
            <span className="font-mono text-[10px] tracking-[0.2em] text-white/45 uppercase lg:hidden">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(TOTAL).padStart(2, '0')}
            </span>
          </div>

          {/* Center copy: every car is stacked in one grid cell and driven by scroll */}
          <div className="my-auto grid py-6">
            {FLEET_CARS.map((car, idx) => {
              const isActive = idx === activeIndex
              const initialHidden = idx === 0 ? undefined : { visibility: 'hidden' as const }

              return (
                <div
                  key={car.id}
                  aria-hidden={!isActive}
                  className={`col-start-1 row-start-1 ${isActive ? '' : 'pointer-events-none'}`}
                >
                  <div
                    ref={(el) => {
                      topRefs.current[idx] = el
                    }}
                    className="will-change-[transform,opacity]"
                    style={initialHidden}
                  >
                    <span className="font-mono text-[10px] font-semibold tracking-[0.24em] text-orange-400 uppercase">
                      {car.brand}
                    </span>
                  </div>

                  {/* Mask: old name slides up and out, new name slides up from below */}
                  <div className="overflow-hidden py-2">
                    <h2
                      ref={(el) => {
                        titleRefs.current[idx] = el
                      }}
                      className="font-display text-5xl font-extrabold leading-[0.9] tracking-[-0.03em] text-white will-change-transform sm:text-6xl xl:text-7xl"
                      style={initialHidden}
                    >
                      {car.model}
                    </h2>
                  </div>

                  <div
                    ref={(el) => {
                      bottomRefs.current[idx] = el
                    }}
                    className="will-change-[transform,opacity]"
                    style={initialHidden}
                  >
                    <p className="mt-1 font-mono text-[11px] font-medium tracking-[0.2em] text-white/60 uppercase">
                      {car.category} • {car.horsepower}
                    </p>

                    <p className="mt-5 max-w-md text-xs leading-relaxed text-white/75 sm:text-sm">
                      {car.description}
                    </p>

                    <div className="mt-7 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        tabIndex={isActive ? 0 : -1}
                        onClick={() =>
                          setBookedId((prev) => (prev === car.id ? null : car.id))
                        }
                        className="inline-flex cursor-pointer items-center gap-2 bg-white px-6 py-3 text-[11px] font-bold tracking-[0.2em] text-black uppercase transition-colors hover:bg-orange-500 hover:text-white"
                      >
                        <span>
                          {bookedId === car.id ? 'REQUESTED ✓' : 'RESERVE CAR'}
                        </span>
                      </button>
                      <span className="font-mono text-[11px] tracking-[0.18em] text-white/70 uppercase">
                        {car.dailyRate}
                      </span>
                    </div>

                    {bookedId === car.id && (
                      <p className="mt-3 font-mono text-[11px] tracking-wide text-orange-300">
                        Concierge inquiry noted for {car.brand} {car.model}.
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Bottom-Left Slide Index & Selector Dots */}
          <div className="flex items-center justify-between gap-6">
            <div className="flex flex-col gap-2">
              <span className="font-mono text-[11px] tracking-[0.22em] text-white/75 tabular-nums">
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(TOTAL).padStart(2, '0')}
              </span>
              <div className="h-[2px] w-28 overflow-hidden bg-white/15">
                <div
                  className="h-full bg-white transition-[width] duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="hidden items-center gap-2 sm:flex">
              {FLEET_CARS.map((car, idx) => (
                <button
                  key={car.id}
                  type="button"
                  aria-label={`View ${car.brand} ${car.model}`}
                  onClick={() => scrollToCar(idx)}
                  className={`h-1.5 cursor-pointer rounded-full transition-all ${idx === activeIndex
                      ? 'w-6 bg-orange-500'
                      : 'w-1.5 bg-white/25 hover:bg-white/60'
                    }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: stacked photos. The next car wipes up from the bottom. */}
        <div className="relative h-[46vh] w-full overflow-hidden bg-black lg:h-full lg:w-1/2">
          {FLEET_CARS.map((car, idx) => (
            <div
              key={car.id}
              ref={(el) => {
                imageRefs.current[idx] = el
              }}
              className="absolute inset-0 overflow-hidden bg-black will-change-transform"
              style={
                idx === 0
                  ? undefined
                  : { visibility: 'hidden', transform: 'translate3d(0, 100%, 0)' }
              }
            >
              <img
                src={car.image}
                alt={`${car.brand} ${car.model}`}
                draggable={false}
                decoding="async"
                className="h-full w-full object-cover object-center"
              />
            </div>
          ))}

          {/* Keeps the fixed navbar legible; no side/bottom fades so the wipe edge stays crisp */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-20 bg-gradient-to-b from-[#050507]/70 to-transparent" />
        </div>
      </div>
    </section>
  )
}