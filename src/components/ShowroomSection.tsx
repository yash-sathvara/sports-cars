import { useRef } from 'react'
import {
  SECTION_2_FRAME_PATH,
  SECTION_2_TOTAL_FRAMES,
} from '../constants/frames'
import { useScrollFrameSequence } from '../hooks/useScrollFrameSequence'

const SHOWROOM_STATEMENT = "We don't\nrent cars.\nWe hand you\nthe city."

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))

export function ShowroomSection() {
  const containerRef = useRef<HTMLDivElement | null>(null)

  // Play all 124 frames from 0% -> 58% scroll, holding the last frame for the burn-out
  const { canvasRef, progress } = useScrollFrameSequence({
    containerRef,
    totalFrames: SECTION_2_TOTAL_FRAMES,
    getFramePath: SECTION_2_FRAME_PATH,
    endProgress: 0.58,
  })

  // Top-left eyebrow "STEP INTO THE SHOWROOM" visible at entry, fades out by 38%
  const showroomLabelOpacity = clamp01(1 - (progress - 0.18) / 0.2)

  // Bottom-right subtle fleet lineup tag fades out before the burn
  const lineupOpacity = clamp01(1 - (progress - 0.3) / 0.2)

  // Burn-out effect AFTER the last frame finishes (58% -> 78%)
  const burnT = clamp01((progress - 0.58) / 0.2)
  const burnPeak = Math.sin(burnT * Math.PI) // 0 -> 1 -> 0 flare curve

  const burnBlur = burnT * 26
  const burnScale = 1 + burnT * 0.08
  const burnBrightness = Math.max(0.05, 1 + burnPeak * 1.4 - burnT * 0.95)
  const burnContrast = 1 + burnT * 1.8
  const burnSaturate = 1 + burnPeak * 2.2
  const canvasOpacity = clamp01(1 - (progress - 0.68) / 0.1)

  // Fiery optical film-burn flare layered above the darkening canvas
  const emberGlowOpacity = burnPeak * 0.95

  // Dark obsidian scrim settles in only after the burn peak (66% -> 78%)
  const blackoutOpacity = clamp01((progress - 0.66) / 0.12) * 0.97

  // Typewriter statement appears right after the burn clears (76% -> 96%)
  const typeProgress = clamp01((progress - 0.76) / 0.2)
  const visibleChars = Math.round(typeProgress * SHOWROOM_STATEMENT.length)
  const typedText = SHOWROOM_STATEMENT.slice(0, visibleChars)
  const lines = typedText.split('\n')

  const showStatement = progress > 0.75
  const statementOpacity = clamp01((progress - 0.75) / 0.06)
  const isTypingComplete = visibleChars >= SHOWROOM_STATEMENT.length

  return (
    <section
      id="section-2"
      ref={containerRef}
      className="relative h-[460vh] w-full bg-[#050507]"
      aria-label="Vintale showroom showcase"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#050507]">
        <canvas
          ref={canvasRef}
          className="block h-full w-full will-change-[filter,transform,opacity]"
          style={{
            opacity: canvasOpacity,
            transform:
              burnT > 0.01 ? `scale(${burnScale.toFixed(3)})` : 'none',
            filter:
              burnT > 0.01
                ? `blur(${burnBlur.toFixed(1)}px) brightness(${burnBrightness.toFixed(2)}) contrast(${burnContrast.toFixed(2)}) saturate(${burnSaturate.toFixed(2)})`
                : 'none',
          }}
          aria-label="Luxury showroom lineup scroll animation"
        />

        {/* Top & bottom edge gradients for seamless integration */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#050507]/85 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#050507]/90 to-transparent" />

        {/* Dark obsidian scrim after burn peak */}
        <div
          className="pointer-events-none absolute inset-0 bg-[#050507]"
          style={{ opacity: blackoutOpacity }}
        />

        {/* High-intensity optical film-burn flare (above scrim so it is clearly visible) */}
        <div
          className="pointer-events-none absolute inset-0 mix-blend-screen"
          style={{
            opacity: emberGlowOpacity,
            background:
              'radial-gradient(circle at 50% 50%, rgba(255, 220, 150, 0.95) 0%, rgba(255, 105, 20, 0.85) 28%, rgba(185, 28, 28, 0.45) 55%, rgba(5, 5, 7, 0) 78%)',
          }}
        />

        {/* Top-left eyebrow: STEP INTO THE SHOWROOM */}
        <div
          className="pointer-events-none absolute top-16 left-6 z-20 sm:top-20 sm:left-10 md:left-14"
          style={{ opacity: showroomLabelOpacity }}
        >
          <span className="text-[10px] font-semibold tracking-[0.2em] text-white/80 uppercase">
            STEP INTO THE SHOWROOM
          </span>
        </div>

        {/* Bottom-right subtle lineup label */}
        <div
          className="pointer-events-none absolute right-6 bottom-6 z-20 text-right sm:right-10 sm:bottom-9 md:right-14"
          style={{ opacity: lineupOpacity }}
        >
          <span className="font-mono text-[10px] tracking-[0.22em] text-white/55 uppercase">
            G63 • CHIRON • DEFENDER
          </span>
        </div>

        {/* Centered Typewriter Statement after burn effect */}
        {showStatement && (
          <div
            className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-6"
            style={{ opacity: statementOpacity }}
          >
            <div className="max-w-2xl text-center">
              <p className="font-display text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-white sm:text-6xl md:text-7xl">
                {lines.map((line, idx) => {
                  const isLastLine = idx === lines.length - 1
                  return (
                    <span key={idx} className="block min-h-[1.06em]">
                      {line}
                      {isLastLine && (
                        <span
                          aria-hidden="true"
                          className={`ml-1 inline-block h-[0.85em] w-[3px] align-middle bg-white ${
                            isTypingComplete ? 'animate-pulse' : ''
                          }`}
                        />
                      )}
                    </span>
                  )
                })}
              </p>
            </div>
          </div>
        )}

        {/* Bottom-left subtle scroll continuation cue */}
        {showStatement && (
          <div
            className="pointer-events-none absolute bottom-6 left-6 z-30 flex items-center gap-2 sm:bottom-9 sm:left-10 md:left-14"
            style={{ opacity: statementOpacity * 0.7 }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
            <span className="font-mono text-[10px] tracking-[0.2em] text-white/65 uppercase">
              KEEP SCROLLING TO EXPLORE THE FLEET
            </span>
          </div>
        )}
      </div>
    </section>
  )
}
