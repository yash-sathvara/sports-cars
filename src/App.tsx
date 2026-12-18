import { useRef } from 'react'
import { FleetShowcaseSection } from './components/FleetShowcaseSection'
import { HeroSceneOverlays } from './components/HeroSceneOverlays'
import { Navbar } from './components/Navbar'
import { ShowroomSection } from './components/ShowroomSection'
import { TelemetryHUD } from './components/TelemetryHUD'
import {
  SECTION_1_FRAME_PATH,
  SECTION_1_TOTAL_FRAMES,
} from './constants/frames'
import { useScrollFrameSequence } from './hooks/useScrollFrameSequence'

export function App() {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null)

  const { canvasRef, progress, loadProgress, isReady } = useScrollFrameSequence({
    containerRef: scrollContainerRef,
    totalFrames: SECTION_1_TOTAL_FRAMES,
    getFramePath: SECTION_1_FRAME_PATH,
  })

  const handleNavigate = (target: number | string) => {
    if (typeof target === 'string') {
      document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' })
      return
    }
    const container = scrollContainerRef.current
    if (!container) return
    const scrollable = container.offsetHeight - window.innerHeight
    const targetY = container.offsetTop + scrollable * target
    window.scrollTo({ top: targetY, behavior: 'smooth' })
  }

  return (
    <main className="relative bg-[#050507] text-white selection:bg-orange-500 selection:text-white">
      {/* Preloader Overlay while Section 1 WebP frames buffer */}
      <div
        className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050507] transition-opacity duration-700 ${
          isReady ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <span className="font-display text-3xl font-bold tracking-[0.25em] text-white uppercase">
          VINTALE
        </span>
        <div className="mt-5 h-[2px] w-48 overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full bg-orange-500 transition-[width] duration-150"
            style={{ width: `${loadProgress}%` }}
          />
        </div>
        <span className="mt-2.5 font-mono text-[10px] tracking-[0.25em] text-white/50 uppercase tabular-nums">
          LOADING EXPERIENCE {loadProgress}%
        </span>
      </div>

      {/* Persistent Top Header */}
      <Navbar onNavigate={handleNavigate} />

      {/* Section 1: Scroll-Pinned Dubai Night Canvas (550vh scroll track) */}
      <section
        id="section-1"
        ref={scrollContainerRef}
        className="relative h-[550vh] w-full"
        aria-label="Dubai night hypercar scroll animation"
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#050507]">
          <canvas
            ref={canvasRef}
            className="block h-full w-full"
            aria-label="Dubai night hypercar scroll animation"
          />

          {/* Cinematic Vignette & Left Scrim for Crisp Text Legibility */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 60% 50%, rgba(5,5,7,0.12) 0%, rgba(5,5,7,0.68) 100%)',
            }}
          />
          <div className="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-black/70 via-black/25 to-transparent sm:w-2/3" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/65 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/75 to-transparent" />

          {/* Section 1 Overlays & Telemetry HUD scoped to sticky viewport */}
          <HeroSceneOverlays progress={progress} />
          <TelemetryHUD progress={progress} />
        </div>
      </section>

      {/* Section 2: Scroll-Pinned Showroom Lineup & Typewriter Statement */}
      <ShowroomSection />

      {/* Section 3: Split-Screen Scroll-Driven Fleet Showcase */}
      <FleetShowcaseSection />
    </main>
  )
}

export default App
