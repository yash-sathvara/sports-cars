import { useEffect, useRef, useState } from 'react'

interface UseScrollFrameSequenceOptions {
  containerRef: React.RefObject<HTMLElement | null>
  totalFrames: number
  getFramePath: (index: number) => string
  /** Scroll progress (0..1) at which the final video frame is reached. Defaults to 1. */
  endProgress?: number
  /** Enable transparent canvas backing store (needed for cutout/burn effects). */
  alpha?: boolean
  /** Optional custom draw callback (receives ctx, canvas, image, smoothed progress). */
  onDrawFrame?: (
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    img: HTMLImageElement,
    progress: number,
  ) => void
}

interface UseScrollFrameSequenceResult {
  canvasRef: React.RefObject<HTMLCanvasElement | null>
  progress: number
  loadProgress: number
  isReady: boolean
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value))

export function useScrollFrameSequence({
  containerRef,
  totalFrames,
  getFramePath,
  endProgress = 1,
  alpha = false,
  onDrawFrame,
}: UseScrollFrameSequenceOptions): UseScrollFrameSequenceResult {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const imagesRef = useRef<(HTMLImageElement | null)[]>([])
  const smoothedProgressRef = useRef(0)
  const lastDrawnFrameRef = useRef(-1)
  const lastDrawnProgressRef = useRef(-1)
  const lastReportedProgressRef = useRef(-1)
  const needsResizeRef = useRef(true)
  const onDrawFrameRef = useRef(onDrawFrame)

  useEffect(() => {
    onDrawFrameRef.current = onDrawFrame
  }, [onDrawFrame])

  const [progress, setProgress] = useState(0)
  const [loadProgress, setLoadProgress] = useState(0)
  const [isReady, setIsReady] = useState(false)

  // Preload all WebP frames into memory
  useEffect(() => {
    if (totalFrames <= 0) return

    let cancelled = false
    let loaded = 0
    const images: (HTMLImageElement | null)[] = new Array(totalFrames).fill(null)
    imagesRef.current = images

    const handleFrameSettled = () => {
      if (cancelled) return
      loaded += 1
      const pct = Math.round((loaded / totalFrames) * 100)
      setLoadProgress(pct)
      if (loaded >= totalFrames) {
        setIsReady(true)
        lastDrawnFrameRef.current = -1
      }
    }

    for (let i = 0; i < totalFrames; i += 1) {
      const img = new Image()
      img.decoding = 'async'
      img.src = getFramePath(i)
      img.onload = () => {
        images[i] = img
        handleFrameSettled()
      }
      img.onerror = () => {
        handleFrameSettled()
      }
    }

    return () => {
      cancelled = true
    }
  }, [totalFrames, getFramePath])

  // Resize + rAF scroll-scrubbing loop
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha })
    if (!ctx) return

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (width === 0 || height === 0) return

      const targetW = Math.round(width * dpr)
      const targetH = Math.round(height * dpr)
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW
        canvas.height = targetH
      }
      needsResizeRef.current = false
      lastDrawnFrameRef.current = -1
    }

    const onResize = () => {
      needsResizeRef.current = true
    }

    syncCanvasSize()
    window.addEventListener('resize', onResize, { passive: true })

    let rafId = 0

    const drawCoverImage = (img: HTMLImageElement) => {
      const cw = canvas.width
      const ch = canvas.height
      const iw = img.naturalWidth
      const ih = img.naturalHeight
      if (!cw || !ch || !iw || !ih) return

      const scale = Math.max(cw / iw, ch / ih)
      const drawW = iw * scale
      const drawH = ih * scale
      const offsetX = (cw - drawW) * 0.5
      const offsetY = (ch - drawH) * 0.5

      ctx.drawImage(img, offsetX, offsetY, drawW, drawH)
    }

    const renderLoop = () => {
      if (needsResizeRef.current) {
        syncCanvasSize()
      }

      const container = containerRef.current
      let targetProgress = 0
      if (container) {
        const rect = container.getBoundingClientRect()
        const scrollable = container.offsetHeight - window.innerHeight
        targetProgress =
          scrollable > 0 ? clamp(-rect.top / scrollable, 0, 1) : 0
      }

      const diff = targetProgress - smoothedProgressRef.current
      if (Math.abs(diff) < 0.00025) {
        smoothedProgressRef.current = targetProgress
      } else {
        smoothedProgressRef.current += diff * 0.12
      }

      const p = smoothedProgressRef.current
      if (
        Math.abs(p - lastReportedProgressRef.current) > 0.001 ||
        ((p === 0 || p === 1) && lastReportedProgressRef.current !== p)
      ) {
        lastReportedProgressRef.current = p
        setProgress(p)
      }

      if (totalFrames > 0) {
        const frameProgress =
          endProgress > 0 ? clamp(p / endProgress, 0, 1) : 1
        const frameIdx = clamp(
          Math.round(frameProgress * (totalFrames - 1)),
          0,
          totalFrames - 1,
        )
        const customDraw = onDrawFrameRef.current
        const progressChanged =
          customDraw !== undefined &&
          Math.abs(p - lastDrawnProgressRef.current) > 0.0005

        if (frameIdx !== lastDrawnFrameRef.current || progressChanged) {
          const img = imagesRef.current[frameIdx]
          if (img && img.complete && img.naturalWidth > 0) {
            if (customDraw) {
              customDraw(ctx, canvas, img, p)
            } else {
              drawCoverImage(img)
            }
            lastDrawnFrameRef.current = frameIdx
            lastDrawnProgressRef.current = p
          }
        }
      }

      rafId = window.requestAnimationFrame(renderLoop)
    }

    rafId = window.requestAnimationFrame(renderLoop)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
    }
  }, [containerRef, totalFrames, endProgress, alpha])

  return { canvasRef, progress, loadProgress, isReady }
}
