export const PALETTE_IDS = [
  'dusk',
  'blossom',
  'harvest',
  'nocturne',
  'verdant',
] as const

export type PaletteId = (typeof PALETTE_IDS)[number]

export type Palette = {
  id: PaletteId
  name: string
  skyTop: string
  skyBottom: string
  ground: string
  trunk: string
  branch: string
  leaf: [string, string, string]
  blossom: [string, string, string]
  blossomCenter: string
  glow: string
}

export const PALETTES: Record<PaletteId, Palette> = {
  dusk: {
    id: 'dusk',
    name: 'Dusk',
    skyTop: '#1b1430',
    skyBottom: '#e08a5d',
    ground: '#2a1b22',
    trunk: '#3b241c',
    branch: '#5a3428',
    leaf: ['#c45c3e', '#e09a4a', '#8f3d4a'],
    blossom: ['#f2b3a0', '#f6d2b8', '#e8899a'],
    blossomCenter: '#f3d27a',
    glow: 'rgba(255, 176, 112, 0.18)',
  },
  blossom: {
    id: 'blossom',
    name: 'Blossom',
    skyTop: '#f7d6e4',
    skyBottom: '#fff4ea',
    ground: '#d9b7a4',
    trunk: '#6b4338',
    branch: '#8a5848',
    leaf: ['#7fa36a', '#9fbf7a', '#5e8a58'],
    blossom: ['#f4a0c0', '#ffd0e0', '#ef7aa8'],
    blossomCenter: '#fff1b8',
    glow: 'rgba(255, 214, 230, 0.35)',
  },
  harvest: {
    id: 'harvest',
    name: 'Harvest',
    skyTop: '#3d4d6b',
    skyBottom: '#f0c36a',
    ground: '#5a3d22',
    trunk: '#4a2e18',
    branch: '#6b4324',
    leaf: ['#d9842a', '#e8b03a', '#b85a22'],
    blossom: ['#f0d48a', '#f6e7b0', '#e8b85a'],
    blossomCenter: '#fff4cc',
    glow: 'rgba(240, 195, 106, 0.22)',
  },
  nocturne: {
    id: 'nocturne',
    name: 'Nocturne',
    skyTop: '#070b18',
    skyBottom: '#1c2a4a',
    ground: '#0c1220',
    trunk: '#8ea0c4',
    branch: '#6d82ab',
    leaf: ['#3d6b78', '#6f9aaa', '#2c4d62'],
    blossom: ['#d7e4f5', '#b9cce8', '#eef4ff'],
    blossomCenter: '#f4e7b0',
    glow: 'rgba(168, 196, 232, 0.16)',
  },
  verdant: {
    id: 'verdant',
    name: 'Verdant',
    skyTop: '#8ecae6',
    skyBottom: '#e7f6d8',
    ground: '#3f6b3a',
    trunk: '#3d2a1c',
    branch: '#5a3d28',
    leaf: ['#2f8a45', '#4caf62', '#1f6b38'],
    blossom: ['#f3f0c8', '#ffffff', '#e7f0a8'],
    blossomCenter: '#f0d36a',
    glow: 'rgba(180, 230, 160, 0.2)',
  },
}
