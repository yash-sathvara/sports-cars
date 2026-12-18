import { useEffect, useState } from 'react'

type NavKey = 'ABOUT' | 'FLEET' | 'PROCESS' | 'CONTACT'

interface NavbarProps {
  onNavigate?: (target: number | string) => void
  /**
   * Optional: the hero's scroll progress (0..1), the same value you pass to
   * HeroSceneOverlays / TelemetryHUD. If omitted, it is estimated from scrollY.
   */
  heroProgress?: number
}

const NAV_ITEMS: { label: Exclude<NavKey, 'CONTACT'>; target: number | string }[] = [
  { label: 'ABOUT', target: 0.34 },
  { label: 'FLEET', target: 'section-3' },
  { label: 'PROCESS', target: 'section-2' },
]

/** Hero progress where "FORTY CARS. ONE SKYLINE." (beat 2) has replaced the opening screen. */
const ABOUT_START = 0.22
/** Hero progress where "YOUR SEAT IS WAITING." + booking bar (beat 4) takes over. */
const CONTACT_START = 0.76

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))

function getActiveKey(heroProgress?: number): NavKey | null {
  const showroom = document.getElementById('section-2')
  const fleet = document.getElementById('section-3')
  const vh = window.innerHeight
  const y = window.scrollY
  const pageTop = (el: HTMLElement) => el.getBoundingClientRect().top + y

  // A section counts as "current" once it fills the middle of the screen.
  const probe = y + vh * 0.5

  if (fleet && probe >= pageTop(fleet)) {
    return probe <= pageTop(fleet) + fleet.offsetHeight ? 'FLEET' : null
  }
  if (showroom && probe >= pageTop(showroom)) return 'PROCESS'

  // Everything above the showroom is the hero scene.
  const heroScrollable = showroom ? pageTop(showroom) - vh : 0
  const p = heroProgress ?? (heroScrollable > 0 ? clamp01(y / heroScrollable) : 0)
  if (p >= CONTACT_START) return 'CONTACT'
  if (p >= ABOUT_START) return 'ABOUT'
  return null
}

export function Navbar({ onNavigate, heroProgress }: NavbarProps) {
  const [active, setActive] = useState<NavKey | null>(null)

  useEffect(() => {
    let rafId = 0

    const update = () => {
      rafId = 0
      const next = getActiveKey(heroProgress)
      setActive((prev) => (prev === next ? prev : next))
    }
    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [heroProgress])

  return (
    <header className="fixed top-0 inset-x-0 z-40 pointer-events-none">
      <div className="mx-auto flex items-center justify-between px-6 py-5 sm:px-10 md:px-14">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate?.(0)}
          className="pointer-events-auto group flex items-start gap-0.5 text-left focus:outline-none cursor-pointer"
        >
          <span className="font-display text-sm sm:text-base font-extrabold tracking-[0.04em] text-white uppercase">
            VINTALE
          </span>
          <span className="text-[10px] font-bold leading-none text-white/90">
            °
          </span>
        </button>

        {/* Navigation Links & Contact CTA */}
        <nav className="pointer-events-auto flex items-center gap-5 sm:gap-8">
          <ul className="hidden md:flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive = active === item.label
              return (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => onNavigate?.(item.target)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`relative pb-0.5 text-[10px] font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer hover:text-white ${isActive ? 'text-white' : 'text-white/80'
                      }`}
                  >
                    {item.label}
                    {/* Same 1px white/60 underline as CONTACT, drawn in from the left */}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 bottom-0 h-px origin-left bg-white/60 transition-transform duration-300 ease-out ${isActive ? 'scale-x-100' : 'scale-x-0'
                        }`}
                    />
                  </button>
                </li>
              )
            })}
          </ul>

          <button
            type="button"
            onClick={() => onNavigate?.(0.95)}
            aria-current={active === 'CONTACT' ? 'true' : undefined}
            className="group relative inline-flex items-center gap-1.5 pb-0.5 text-[10px] font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:text-orange-300 cursor-pointer"
          >
            <span>CONTACT</span>
            <span aria-hidden="true" className="text-[11px] leading-none">
              ↗
            </span>
            {/* Underline only shows while CONTACT is the active section */}
            <span
              aria-hidden="true"
              className={`absolute inset-x-0 bottom-0 h-px origin-left bg-white/60 transition-[transform,background-color] duration-300 ease-out group-hover:bg-orange-400 ${active === 'CONTACT' ? 'scale-x-100' : 'scale-x-0'
                }`}
            />
          </button>
        </nav>
      </div>
    </header>
  )
}