import { useCallback, useRef } from 'react'
import {
  SECTION_2_FRAME_PATH,
  SECTION_2_TOTAL_FRAMES,
} from '../constants/frames'
import { useScrollFrameSequence } from '../hooks/useScrollFrameSequence'
import { createBurnRenderer, type BurnRenderer } from '../utils/burnEffect'

const SHOWROOM_STATEMENT = "We don't\nrent cars.\nWe hand you\nthe city."

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))

export function ShowroomSection() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const burnRendererRef = useRef<BurnRenderer | null>(null)

  const handleDrawFrame = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      canvas: HTMLCanvasElement,
      img: HTMLImageElement,
      p: number,
    ) => {
      if (!burnRendererRef.current) {
        burnRendererRef.current = createBurnRenderer()
      }
      // Burn-through holes open between 56% -> 84% scroll, after the last frame finishes
      const burnT = clamp01((p - 0.56) / 0.28)
      burnRendererRef.current.draw(ctx, canvas, img, burnT)
    },
    [],
  )

  // Play all 124 frames from 0% -> 56% scroll, then burn away the final frame
  const { canvasRef, progress } = useScrollFrameSequence({
    containerRef,
    totalFrames: SECTION_2_TOTAL_FRAMES,
    getFramePath: SECTION_2_FRAME_PATH,
    endProgress: 0.56,
    alpha: true,
    onDrawFrame: handleDrawFrame,
  })

  // Top-left eyebrow "STEP INTO THE SHOWROOM" visible at entry, fades out by 38%
  const showroomLabelOpacity = clamp01(1 - (progress - 0.18) / 0.2)

  // Bottom-right subtle fleet lineup tag fades out before the burn
  const lineupOpacity = clamp01(1 - (progress - 0.3) / 0.2)

  // Typewriter statement sits UNDER the canvas (z-10) so burning holes reveal it
  const showStatement = progress > 0.58
  const statementOpacity = clamp01((progress - 0.58) / 0.08)
  const typeProgress = clamp01((progress - 0.6) / 0.28)
  const visibleChars = Math.round(typeProgress * SHOWROOM_STATEMENT.length)
  const typedText = SHOWROOM_STATEMENT.slice(0, visibleChars)
  const lines = typedText.split('\n')
  const isTypingComplete = visibleChars >= SHOWROOM_STATEMENT.length

  return (
    <section
      id="section-2"
      ref={containerRef}
      className="relative h-[460vh] w-full bg-[#050507]"
      aria-label="Vintale showroom showcase"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#050507]">
        {/* Layer 1 (underneath): Typewriter Statement revealed through the burn holes */}
        {showStatement && (
          <div
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-6"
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

        {/* Layer 2 (above text): Showroom Canvas with organic burn-through holes */}
        <canvas
          ref={canvasRef}
          className="relative z-20 block h-full w-full"
          aria-label="Luxury showroom lineup scroll animation"
        />

        {/* Top & bottom edge gradients */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-32 bg-gradient-to-b from-[#050507]/85 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-36 bg-gradient-to-t from-[#050507]/90 to-transparent" />

        {/* Top-left eyebrow: STEP INTO THE SHOWROOM */}
        <div
          className="pointer-events-none absolute top-16 left-6 z-30 sm:top-20 sm:left-10 md:left-14"
          style={{ opacity: showroomLabelOpacity }}
        >
          <span className="text-[10px] font-semibold tracking-[0.2em] text-white/80 uppercase">
            STEP INTO THE SHOWROOM
          </span>
        </div>

        {/* Bottom-right subtle lineup label */}
        <div
          className="pointer-events-none absolute right-6 bottom-6 z-30 text-right sm:right-10 sm:bottom-9 md:right-14"
          style={{ opacity: lineupOpacity }}
        >
          <span className="font-mono text-[10px] tracking-[0.22em] text-white/55 uppercase">
            G63 • CHIRON • DEFENDER
          </span>
        </div>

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
