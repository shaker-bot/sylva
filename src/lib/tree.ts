import { mulberry32 } from './rng'

export type OverlayMode = 'bare' | 'leaves' | 'blossoms' | 'both'

export type TreeParams = {
  seed: number
  angle: number
  depth: number
  length: number
}

export type Branch = {
  angle: number
  length: number
  thickness: number
  depth: number
  children: Branch[]
  leafTint: number
  blossomTint: number
  hasLeaf: boolean
  hasBlossom: boolean
}

export type GeneratedTree = {
  root: Branch
  maxDepth: number
}

const TRUNK_LENGTH = 148

export function generateTree(params: TreeParams): GeneratedTree {
  const rand = mulberry32(params.seed)
  const maxDepth = Math.round(params.depth)
  const spread = (params.angle * Math.PI) / 180
  const decay = params.length

  function grow(depth: number, thickness: number, headingJitter: number): Branch {
    const remaining = maxDepth - depth
    const length =
      depth === 0
        ? TRUNK_LENGTH
        : TRUNK_LENGTH * decay ** depth * (0.82 + rand() * 0.32)

    const children: Branch[] = []
    if (remaining > 0) {
      const childCount = remaining > 4 && rand() > 0.86 ? 3 : 2
      for (let i = 0; i < childCount; i += 1) {
        const side = childCount === 2 ? (i === 0 ? -1 : 1) : i - 1
        const taper = Math.max(0.42, 1 - depth * 0.07)
        const angle =
          side * spread * taper * (0.82 + rand() * 0.28) + (rand() - 0.5) * 0.08
        children.push(grow(depth + 1, thickness * (0.62 + rand() * 0.08), angle))
      }
    }

    const terminal = children.length === 0
    return {
      angle: depth === 0 ? -Math.PI / 2 : headingJitter,
      length,
      thickness,
      depth,
      children,
      leafTint: rand(),
      blossomTint: rand(),
      hasLeaf: terminal || rand() > 0.55,
      hasBlossom: terminal || rand() > 0.72,
    }
  }

  return {
    root: grow(0, 16 + rand() * 3, 0),
    maxDepth,
  }
}

export function growthForDepth(
  progress: number,
  depth: number,
  maxDepth: number,
) {
  const start = (depth / (maxDepth + 1.4)) * 0.72
  const duration = 0.28 + (1 - depth / (maxDepth + 1)) * 0.12
  const t = (progress - start) / duration
  if (t <= 0) return 0
  if (t >= 1) return 1
  return t * t * (3 - 2 * t)
}

export function foliageProgress(progress: number) {
  const t = (progress - 0.7) / 0.3
  if (t <= 0) return 0
  if (t >= 1) return 1
  return t * t * (3 - 2 * t)
}
