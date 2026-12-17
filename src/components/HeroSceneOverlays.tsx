import { useState, type FormEvent } from 'react'

interface HeroSceneOverlaysProps {
  progress: number
}

interface SceneTransform {
  opacity: number
  translateY: number
  scale: number
  blur: number
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))

function getSceneTransform(
  progress: number,
  inStart: number,
  inEnd: number,
  outStart: number,
  outEnd: number,
  holdAtEnd = false,
): SceneTransform {
  if (progress < inStart) {
    return { opacity: 0, translateY: 32, scale: 0.96, blur: 6 }
  }
  if (progress < inEnd) {
    const t = clamp01((progress - inStart) / (inEnd - inStart))
    const eased = 1 - Math.pow(1 - t, 3)
    return {
      opacity: eased,
      translateY: (1 - eased) * 32,
      scale: 0.96 + eased * 0.04,
      blur: (1 - eased) * 6,
    }
  }
  if (holdAtEnd || progress <= outStart) {
    return { opacity: 1, translateY: 0, scale: 1, blur: 0 }
  }
  if (progress < outEnd) {
    const t = clamp01((progress - outStart) / (outEnd - outStart))
    const eased = t * t
    return {
      opacity: 1 - eased,
      translateY: -eased * 28,
      scale: 1 + eased * 0.08,
      blur: eased * 8,
    }
  }
  return { opacity: 0, translateY: -28, scale: 1.08, blur: 8 }
}

const FLEET_OPTIONS = [
  'Bugatti Chiron Super Sport',
  'Ferrari SF90 Stradale',
  'Lamborghini Revuelto',
  'McLaren 750S Spider',
]

const PICKUP_LOCATIONS = [
  'Burj Khalifa / Downtown',
  'DXB Private Jet Terminal',
  'Palm Jumeirah Resort',
  'DIFC Gate Village',
]

export function HeroSceneOverlays({ progress }: HeroSceneOverlaysProps) {
  const [selectedCar, setSelectedCar] = useState(FLEET_OPTIONS[0])
  const [pickupLocation, setPickupLocation] = useState(PICKUP_LOCATIONS[0])
  const [pickupDate, setPickupDate] = useState('2026-12-20')
  const [reserved, setReserved] = useState(false)

  // Beat 1: Initial Hero Screen (visible at 0%, scales/blurs/fades out on scroll by 0.22)
  const beat1 = getSceneTransform(progress, -0.05, 0.0, 0.05, 0.22)

  // Beat 2: FORTY CARS. ONE SKYLINE. (0.25 -> 0.50)
  const beat2 = getSceneTransform(progress, 0.25, 0.33, 0.43, 0.51)

  // Beat 3: AT YOUR DOOR IN SIXTY MINUTES. (0.53 -> 0.75)
  const beat3 = getSceneTransform(progress, 0.53, 0.6, 0.69, 0.76)

  // Beat 4: YOUR SEAT IS WAITING. + Booking Bar (0.78 -> 1.00, holds at end)
  const beat4 = getSceneTransform(progress, 0.78, 0.86, 1.0, 1.0, true)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setReserved(true)
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {/* Beat 1: Reference Initial View (DRIVE THE / DUBAI / NIGHT + peripheral metadata) */}
      <section
        aria-hidden={beat1.opacity < 0.05}
        className="absolute inset-0"
        style={{
          opacity: beat1.opacity,
        }}
      >
        {/* Top-Right Micro-Copy under Contact */}
        <div
          className="absolute top-14 right-6 text-right sm:right-10 md:right-14"
          style={{
            transform: `translate3d(0, ${beat1.translateY * 0.5}px, 0)`,
          }}
        >
          <p className="text-[9px] sm:text-[10px] font-medium leading-[1.35] tracking-[0.14em] text-white/75 uppercase">
            SUPERCARS, DELIVERED
            <br />
            ANYWHERE IN DUBAI
          </p>
        </div>

        {/* Center 3-Line Heavy Display Headline */}
        <div
          className="absolute inset-0 flex items-center justify-center px-6 text-center"
          style={{
            transform: `translate3d(0, ${beat1.translateY}px, 0) scale(${beat1.scale})`,
            filter: beat1.blur > 0.1 ? `blur(${beat1.blur.toFixed(1)}px)` : 'none',
          }}
        >
          <h1 className="font-display text-[3.5rem] font-extrabold tracking-[-0.045em] text-white uppercase drop-shadow-[0_14px_40px_rgba(0,0,0,0.75)] sm:text-[5.5rem] md:text-[7rem] lg:text-[8.25rem] leading-[0.84]">
            DRIVE THE
            <br />
            DUBAI
            <br />
            NIGHT
          </h1>
        </div>

        {/* Mid-Left Tiny FLEET Label */}
        <div className="hidden sm:block absolute left-6 top-[54%] sm:left-10 md:left-14">
          <span className="text-[9px] font-semibold tracking-[0.2em] text-white/65 uppercase">
            FLEET
          </span>
        </div>

        {/* Mid-Right Status Indicators */}
        <div className="hidden sm:flex absolute right-6 top-[42%] flex-col items-end gap-5 sm:right-10 md:right-14">
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-semibold tracking-[0.18em] text-white/80 uppercase">
              ABOVE
            </span>
            <span className="h-1.5 w-1.5 rounded-sm bg-white" />
          </div>
          <span className="h-1.5 w-1.5 rounded-full border border-white/60" />
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
            <span className="text-[9px] font-semibold tracking-[0.18em] text-white/80 uppercase">
              LUXURY CAR RENTAL
            </span>
          </div>
        </div>

        {/* Bottom-Left Stacked Label: FROM AIRPORT / TO / DRIVER'S SEAT © */}
        <div
          className="absolute bottom-6 left-6 sm:bottom-9 sm:left-10 md:left-14"
          style={{
            transform: `translate3d(0, ${-beat1.translateY * 0.4}px, 0)`,
          }}
        >
          <p className="font-display text-lg sm:text-2xl font-bold leading-[1.02] tracking-[-0.02em] text-white uppercase">
            FROM AIRPORT
            <br />
            TO
            <br />
            DRIVER&apos;S SEAT <span className="text-sm align-top">©</span>
          </p>
        </div>

        {/* Bottom-Right Large Y26 Mark */}
        <div
          className="absolute bottom-6 right-6 sm:bottom-8 sm:right-10 md:right-14"
          style={{
            transform: `translate3d(0, ${-beat1.translateY * 0.4}px, 0)`,
          }}
        >
          <span className="font-display text-4xl sm:text-5xl font-extrabold tracking-[-0.04em] text-white uppercase">
            Y26
          </span>
        </div>
      </section>

      {/* Beat 2: FORTY CARS. ONE SKYLINE. */}
      <section
        aria-hidden={beat2.opacity < 0.05}
        className="absolute inset-0 flex items-center px-6 sm:px-10 md:px-14"
        style={{
          opacity: beat2.opacity,
          transform: `translate3d(0, ${beat2.translateY}px, 0) scale(${beat2.scale})`,
          filter: beat2.blur > 0.1 ? `blur(${beat2.blur.toFixed(1)}px)` : 'none',
        }}
      >
        <div className="max-w-xl">
          <div className="mb-3 flex items-center gap-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
            <span className="font-mono text-[11px] font-semibold tracking-[0.28em] text-orange-400 uppercase">
              THE FLEET
            </span>
          </div>
          <h2 className="font-display text-5xl font-extrabold tracking-[-0.03em] text-white uppercase drop-shadow-[0_8px_28px_rgba(0,0,0,0.8)] sm:text-7xl md:text-8xl leading-[0.88]">
            FORTY CARS.
            <br />
            ONE SKYLINE.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/80 sm:text-base">
            Forty bespoke hypercars staged across Downtown Dubai, Palm Jumeirah,
            and private aviation terminals — ready the moment you land.
          </p>
        </div>
      </section>

      {/* Beat 3: AT YOUR DOOR IN SIXTY MINUTES. */}
      <section
        aria-hidden={beat3.opacity < 0.05}
        className="absolute inset-0 flex items-end pb-28 sm:items-center sm:pb-0 px-6 sm:px-10 md:px-14"
        style={{
          opacity: beat3.opacity,
          transform: `translate3d(0, ${beat3.translateY}px, 0) scale(${beat3.scale})`,
          filter: beat3.blur > 0.1 ? `blur(${beat3.blur.toFixed(1)}px)` : 'none',
        }}
      >
        <div className="max-w-xl">
          <div className="mb-3 flex items-center gap-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
            <span className="font-mono text-[11px] font-semibold tracking-[0.28em] text-orange-400 uppercase">
              WHITE-GLOVE DISPATCH
            </span>
          </div>
          <h2 className="font-display text-5xl font-extrabold tracking-[-0.03em] text-white uppercase drop-shadow-[0_8px_28px_rgba(0,0,0,0.8)] sm:text-7xl md:text-8xl leading-[0.88]">
            AT YOUR DOOR
            <br />
            IN SIXTY MINUTES.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/80 sm:text-base">
            No counters, no paperwork queues. Our concierge delivers your
            selected chassis fueled and detailed wherever you are.
          </p>
        </div>
      </section>

      {/* Beat 4: YOUR SEAT IS WAITING. + Interactive Booking Bar */}
      <section
        aria-hidden={beat4.opacity < 0.05}
        className="absolute inset-0 flex items-center px-6 sm:px-10 md:px-14"
        style={{
          opacity: beat4.opacity,
          transform: `translate3d(0, ${beat4.translateY}px, 0) scale(${beat4.scale})`,
          filter: beat4.blur > 0.1 ? `blur(${beat4.blur.toFixed(1)}px)` : 'none',
          pointerEvents: beat4.opacity > 0.35 ? 'auto' : 'none',
        }}
      >
        <div className="w-full max-w-3xl">
          <div className="mb-3 flex items-center gap-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
            <span className="font-mono text-[11px] font-semibold tracking-[0.28em] text-orange-400 uppercase">
              PRIVATE RESERVATION
            </span>
          </div>
          <h2 className="font-display text-5xl font-extrabold tracking-[-0.03em] text-white uppercase drop-shadow-[0_8px_28px_rgba(0,0,0,0.85)] sm:text-7xl md:text-8xl leading-[0.88]">
            YOUR SEAT
            <br />
            IS WAITING.
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/80 sm:text-base">
            Lock in your hypercar and delivery window across Dubai. Instant
            concierge confirmation within minutes.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-white/20 bg-black/60 p-3 backdrop-blur-xl shadow-[0_24px_60px_rgba(0,0,0,0.65)] sm:grid-cols-4 sm:items-center"
          >
            <label className="flex flex-col gap-1 rounded-xl bg-white/5 px-3.5 py-2.5 text-left">
              <span className="font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase">
                VEHICLE
              </span>
              <select
                value={selectedCar}
                onChange={(e) => {
                  setSelectedCar(e.target.value)
                  setReserved(false)
                }}
                className="bg-transparent text-xs font-medium text-white focus:outline-none cursor-pointer"
              >
                {FLEET_OPTIONS.map((car) => (
                  <option key={car} value={car} className="bg-zinc-900 text-white">
                    {car}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 rounded-xl bg-white/5 px-3.5 py-2.5 text-left">
              <span className="font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase">
                DELIVERY POINT
              </span>
              <select
                value={pickupLocation}
                onChange={(e) => {
                  setPickupLocation(e.target.value)
                  setReserved(false)
                }}
                className="bg-transparent text-xs font-medium text-white focus:outline-none cursor-pointer"
              >
                {PICKUP_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc} className="bg-zinc-900 text-white">
                    {loc}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 rounded-xl bg-white/5 px-3.5 py-2.5 text-left">
              <span className="font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase">
                PICK-UP DATE
              </span>
              <input
                type="date"
                value={pickupDate}
                onChange={(e) => {
                  setPickupDate(e.target.value)
                  setReserved(false)
                }}
                className="bg-transparent text-xs font-medium text-white focus:outline-none [color-scheme:dark]"
              />
            </label>

            <button
              type="submit"
              className="flex h-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-bold tracking-[0.18em] text-black uppercase transition-all hover:bg-orange-500 hover:text-white cursor-pointer"
            >
              <span>{reserved ? 'RESERVED ✓' : 'RESERVE NOW'}</span>
              {!reserved && <span aria-hidden="true">→</span>}
            </button>
          </form>

          {reserved && (
            <div className="mt-3 inline-flex items-center gap-2.5 rounded-full border border-orange-500/40 bg-orange-500/15 px-4 py-1.5 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-orange-400" />
              <span className="font-mono text-[11px] tracking-wide text-orange-200">
                Dispatch queued for {selectedCar} at {pickupLocation} ({pickupDate}).
              </span>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
