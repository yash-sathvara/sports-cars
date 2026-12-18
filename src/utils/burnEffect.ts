const MASK_W = 240
const MASK_H = 135

// Deterministic 2D hash + value noise for organic film/paper burn holes
function hash2d(ix: number, iy: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123
  return n - Math.floor(n)
}

function smoothNoise(x: number, y: number): number {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)

  const a = hash2d(ix, iy)
  const b = hash2d(ix + 1, iy)
  const c = hash2d(ix, iy + 1)
  const d = hash2d(ix + 1, iy + 1)

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy
}

function fbm(x: number, y: number): number {
  let value = 0
  let amp = 0.52
  let freq = 1
  for (let i = 0; i < 4; i += 1) {
    value += amp * smoothNoise(x * freq, y * freq)
    freq *= 2.05
    amp *= 0.5
  }
  return value
}

export interface BurnRenderer {
  draw: (
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    img: HTMLImageElement,
    burnT: number,
  ) => void
}

export function createBurnRenderer(): BurnRenderer {
  // Precompute normalized FBM noise map in [0, 1]
  const noiseMap = new Float32Array(MASK_W * MASK_H)
  let minN = Infinity
  let maxN = -Infinity

  for (let y = 0; y < MASK_H; y += 1) {
    for (let x = 0; x < MASK_W; x += 1) {
      // Bias slightly so burn starts around outer/mid regions organically
      const nx = (x / MASK_W) * 5.2
      const ny = (y / MASK_H) * 3.2
      const n = fbm(nx, ny)
      noiseMap[y * MASK_W + x] = n
      if (n < minN) minN = n
      if (n > maxN) maxN = n
    }
  }

  const range = maxN - minN || 1
  for (let i = 0; i < noiseMap.length; i += 1) {
    noiseMap[i] = (noiseMap[i] - minN) / range
  }

  const maskCanvas = document.createElement('canvas')
  maskCanvas.width = MASK_W
  maskCanvas.height = MASK_H
  const maskCtx = maskCanvas.getContext('2d')

  const rimCanvas = document.createElement('canvas')
  rimCanvas.width = MASK_W
  rimCanvas.height = MASK_H
  const rimCtx = rimCanvas.getContext('2d')

  const maskData = maskCtx?.createImageData(MASK_W, MASK_H) ?? null
  const rimData = rimCtx?.createImageData(MASK_W, MASK_H) ?? null

  const drawCover = (
    ctx: CanvasRenderingContext2D,
    cw: number,
    ch: number,
    img: HTMLImageElement,
    offsetShiftX = 0,
    scaleBoost = 1,
  ) => {
    const iw = img.naturalWidth
    const ih = img.naturalHeight
    if (!cw || !ch || !iw || !ih) return
    const scale = Math.max(cw / iw, ch / ih) * scaleBoost
    const drawW = iw * scale
    const drawH = ih * scale
    const offsetX = (cw - drawW) * 0.5 + offsetShiftX
    const offsetY = (ch - drawH) * 0.5
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH)
  }

  return {
    draw(ctx, canvas, img, burnT) {
      const cw = canvas.width
      const ch = canvas.height
      if (!cw || !ch) return

      ctx.save()
      ctx.clearRect(0, 0, cw, ch)

      if (burnT <= 0.001) {
        drawCover(ctx, cw, ch, img)
        ctx.restore()
        return
      }

      if (burnT >= 0.999) {
        ctx.restore()
        return
      }

      // Subtle chromatic aberration split on edges as the burn begins
      const splitPx = Math.sin(burnT * Math.PI) * 14
      drawCover(ctx, cw, ch, img, 0, 1 + burnT * 0.03)
      if (splitPx > 0.5) {
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = 0.28 * Math.sin(burnT * Math.PI)
        drawCover(ctx, cw, ch, img, splitPx, 1 + burnT * 0.03)
        drawCover(ctx, cw, ch, img, -splitPx, 1 + burnT * 0.03)
        ctx.globalAlpha = 1
      }

      if (maskCtx && rimCtx && maskData && rimData) {
        const mBuf = maskData.data
        const rBuf = rimData.data
        const threshold = burnT * 1.16 - 0.08
        const charBand = 0.045
        const emberBand = 0.085

        for (let i = 0; i < noiseMap.length; i += 1) {
          const n = noiseMap[i]
          const p = i * 4

          if (n < threshold) {
            // Burned-through hole: erase from main canvas
            mBuf[p] = 0
            mBuf[p + 1] = 0
            mBuf[p + 2] = 0
            mBuf[p + 3] = 255

            rBuf[p + 3] = 0
          } else if (n < threshold + charBand) {
            // Dark charred edge
            mBuf[p + 3] = 0
            rBuf[p] = 18
            rBuf[p + 1] = 10
            rBuf[p + 2] = 8
            rBuf[p + 3] = 235
          } else if (n < threshold + emberBand) {
            // Glowing orange-amber ember rim
            const t = 1 - (n - (threshold + charBand)) / (emberBand - charBand)
            mBuf[p + 3] = 0
            rBuf[p] = 255
            rBuf[p + 1] = Math.round(95 + t * 135)
            rBuf[p + 2] = Math.round(20 + t * 90)
            rBuf[p + 3] = Math.round(t * 230)
          } else {
            mBuf[p + 3] = 0
            rBuf[p + 3] = 0
          }
        }

        maskCtx.putImageData(maskData, 0, 0)
        rimCtx.putImageData(rimData, 0, 0)

        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'

        // Draw charred + glowing ember rim onto the car frame
        ctx.globalCompositeOperation = 'source-atop'
        ctx.drawImage(rimCanvas, 0, 0, cw, ch)

        // Punch out organic holes to reveal background + text underneath
        ctx.globalCompositeOperation = 'destination-out'
        ctx.drawImage(maskCanvas, 0, 0, cw, ch)
      }

      ctx.restore()
    },
  }
}
