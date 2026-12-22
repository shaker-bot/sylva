import { useEffect, useRef } from 'react'
import { PALETTES, type PaletteId } from '../lib/palettes'
import {
  foliageProgress,
  generateTree,
  growthForDepth,
  type Branch,
  type GeneratedTree,
  type OverlayMode,
  type TreeParams,
} from '../lib/tree'

type Bounds = {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

type FractalTreeCanvasProps = {
  seed: number
  paletteId: PaletteId
  overlay: OverlayMode
  angle: number
  depth: number
  length: number
  wind: number
  bottomInset: number
}

const GROWTH_MS = 2800

function expandBounds(bounds: Bounds, x: number, y: number, pad: number) {
  bounds.minX = Math.min(bounds.minX, x - pad)
  bounds.minY = Math.min(bounds.minY, y - pad)
  bounds.maxX = Math.max(bounds.maxX, x + pad)
  bounds.maxY = Math.max(bounds.maxY, y + pad)
}

function measureTree(branch: Branch, x: number, y: number, heading: number, bounds: Bounds) {
  const nextHeading = keepUpright(heading + branch.angle)
  const x2 = x + Math.cos(nextHeading) * branch.length
  const y2 = y + Math.sin(nextHeading) * branch.length
  expandBounds(bounds, x, y, branch.thickness)
  expandBounds(bounds, x2, y2, branch.thickness + 10)
  for (const child of branch.children) {
    measureTree(child, x2, y2, nextHeading, bounds)
  }
}

function treeBounds(tree: GeneratedTree): Bounds {
  const bounds: Bounds = {
    minX: 0,
    minY: 0,
    maxX: 0,
    maxY: 0,
  }
  measureTree(tree.root, 0, 0, 0, bounds)
  return bounds
}

function keepUpright(heading: number) {
  const up = -Math.PI / 2
  let delta = heading - up
  while (delta > Math.PI) delta -= Math.PI * 2
  while (delta < -Math.PI) delta += Math.PI * 2
  const maxLean = 1.05
  return up + Math.max(-maxLean, Math.min(maxLean, delta))
}

function pickTint(tints: [string, string, string], value: number) {
  return tints[Math.min(2, Math.floor(value * 3))]
}

function drawLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  heading: number,
  size: number,
  color: string,
  alpha: number,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(heading)
  ctx.globalAlpha = alpha
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(size * 0.55, 0, size, size * 0.42, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawBlossom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  petal: string,
  center: string,
  alpha: number,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.globalAlpha = alpha
  ctx.fillStyle = petal
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2
    ctx.beginPath()
    ctx.ellipse(Math.cos(a) * size * 0.55, Math.sin(a) * size * 0.55, size * 0.48, size * 0.32, a, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = center
  ctx.beginPath()
  ctx.arc(0, 0, size * 0.28, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawBranch(
  ctx: CanvasRenderingContext2D,
  branch: Branch,
  x: number,
  y: number,
  heading: number,
  tree: GeneratedTree,
  progress: number,
  time: number,
  wind: number,
  overlay: OverlayMode,
  paletteId: PaletteId,
) {
  const palette = PALETTES[paletteId]
  const grown = growthForDepth(progress, branch.depth, tree.maxDepth)
  if (grown <= 0) return

  const depthRatio = tree.maxDepth === 0 ? 0 : branch.depth / tree.maxDepth
  const sway =
    wind *
    Math.sin(time * 1.15 + branch.depth * 0.55) *
    (0.03 + depthRatio * 0.16)
  const nextHeading = keepUpright(heading + branch.angle + sway)
  const length = branch.length * grown
  const x2 = x + Math.cos(nextHeading) * length
  const y2 = y + Math.sin(nextHeading) * length
  const thickness = Math.max(1.1, branch.thickness * (0.55 + grown * 0.45))

  ctx.strokeStyle = branch.depth < 2 ? palette.trunk : palette.branch
  ctx.lineWidth = thickness
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x2, y2)
  ctx.stroke()

  for (const child of branch.children) {
    drawBranch(
      ctx,
      child,
      x2,
      y2,
      nextHeading,
      tree,
      progress,
      time,
      wind,
      overlay,
      paletteId,
    )
  }

  const foliage = foliageProgress(progress) * grown
  if (foliage <= 0) return

  const showLeaves = overlay === 'leaves' || overlay === 'both'
  const showBlossoms = overlay === 'blossoms' || overlay === 'both'

  if (showLeaves && branch.hasLeaf) {
    drawLeaf(
      ctx,
      x2,
      y2,
      nextHeading + (branch.leafTint - 0.5) * 0.8,
      5.5 + branch.leafTint * 4.5,
      pickTint(palette.leaf, branch.leafTint),
      0.88 * foliage,
    )
  }

  if (showBlossoms && branch.hasBlossom) {
    drawBlossom(
      ctx,
      x2,
      y2,
      4.2 + branch.blossomTint * 2.8,
      pickTint(palette.blossom, branch.blossomTint),
      palette.blossomCenter,
      0.95 * foliage,
    )
  }
}

function fitTransform(
  bounds: Bounds,
  width: number,
  height: number,
  bottomInset: number,
) {
  const mobile = width < 720
  const padX = mobile ? 28 : 48
  const padTop = mobile ? 48 : 36
  const padBottom = Math.max(bottomInset + (mobile ? 18 : 28), mobile ? 176 : 156)
  const availW = Math.max(80, width - padX * 2)
  const availH = Math.max(80, height - padTop - padBottom)
  const treeW = Math.max(1, bounds.maxX - bounds.minX)
  const treeH = Math.max(1, bounds.maxY - bounds.minY)
  const scale = Math.min(availW / treeW, availH / treeH)
  const drawnW = treeW * scale
  const originX = padX + (availW - drawnW) / 2 - bounds.minX * scale
  const originY = padTop + availH - bounds.maxY * scale
  return { scale, originX, originY }
}

export function FractalTreeCanvas({
  seed,
  paletteId,
  overlay,
  angle,
  depth,
  length,
  wind,
  bottomInset,
}: FractalTreeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const propsRef = useRef({
    seed,
    paletteId,
    overlay,
    angle,
    depth,
    length,
    wind,
    bottomInset,
  })
  propsRef.current = {
    seed,
    paletteId,
    overlay,
    angle,
    depth,
    length,
    wind,
    bottomInset,
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let frame = 0
    let running = true
    let tree = generateTree({
      seed: propsRef.current.seed,
      angle: propsRef.current.angle,
      depth: propsRef.current.depth,
      length: propsRef.current.length,
    })
    let bounds = treeBounds(tree)
    let growthStarted = performance.now()
    let lastShape: TreeParams = {
      seed: propsRef.current.seed,
      angle: propsRef.current.angle,
      depth: propsRef.current.depth,
      length: propsRef.current.length,
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()

    const draw = (now: number) => {
      if (!running) return
      const current = propsRef.current
      if (
        current.seed !== lastShape.seed ||
        current.angle !== lastShape.angle ||
        current.depth !== lastShape.depth ||
        current.length !== lastShape.length
      ) {
        lastShape = {
          seed: current.seed,
          angle: current.angle,
          depth: current.depth,
          length: current.length,
        }
        tree = generateTree(lastShape)
        bounds = treeBounds(tree)
        growthStarted = now
      }

      const width = canvas.clientWidth
      const height = canvas.clientHeight
      const palette = PALETTES[current.paletteId]
      const progress = Math.min(1, (now - growthStarted) / GROWTH_MS)
      const time = now / 1000

      const sky = ctx.createLinearGradient(0, 0, 0, height)
      sky.addColorStop(0, palette.skyTop)
      sky.addColorStop(1, palette.skyBottom)
      ctx.globalAlpha = 1
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, width, height)

      const glow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.72,
        20,
        width * 0.5,
        height * 0.72,
        Math.max(width, height) * 0.55,
      )
      glow.addColorStop(0, palette.glow)
      glow.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, width, height)

      const { scale, originX, originY } = fitTransform(
        bounds,
        width,
        height,
        current.bottomInset,
      )

      const groundY = originY + 8
      ctx.fillStyle = palette.ground
      ctx.beginPath()
      ctx.ellipse(originX, groundY + 16, Math.min(width * 0.22, 168), 26, 0, 0, Math.PI * 2)
      ctx.fill()

      ctx.save()
      ctx.translate(originX, originY)
      ctx.scale(scale, scale)
      drawBranch(
        ctx,
        tree.root,
        0,
        0,
        0,
        tree,
        progress,
        time,
        current.wind,
        current.overlay,
        current.paletteId,
      )
      ctx.restore()

      frame = window.requestAnimationFrame(draw)
    }

    frame = window.requestAnimationFrame(draw)

    return () => {
      running = false
      window.cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full touch-none"
      aria-label="Generative fractal tree"
    />
  )
}
