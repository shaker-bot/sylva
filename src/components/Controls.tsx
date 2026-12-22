import { PALETTE_IDS, PALETTES, type PaletteId } from '../lib/palettes'
import type { OverlayMode } from '../lib/tree'

const OVERLAYS: { id: OverlayMode; label: string }[] = [
  { id: 'bare', label: 'Bare' },
  { id: 'leaves', label: 'Leaves' },
  { id: 'blossoms', label: 'Blossoms' },
  { id: 'both', label: 'Both' },
]

type ControlsProps = {
  paletteId: PaletteId
  overlay: OverlayMode
  angle: number
  depth: number
  length: number
  wind: number
  onRegenerate: () => void
  onPalette: (id: PaletteId) => void
  onOverlay: (mode: OverlayMode) => void
  onAngle: (value: number) => void
  onDepth: (value: number) => void
  onLength: (value: number) => void
  onWind: (value: number) => void
}

export function Controls({
  paletteId,
  overlay,
  angle,
  depth,
  length,
  wind,
  onRegenerate,
  onPalette,
  onOverlay,
  onAngle,
  onDepth,
  onLength,
  onWind,
}: ControlsProps) {
  return (
    <section
      className="pointer-events-auto w-full max-w-3xl rounded-3xl border border-white/15 bg-black/35 p-3 shadow-2xl backdrop-blur-md sm:p-4"
      aria-label="Tree controls"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-white/60">
            Generative grove
          </p>
          <h1 className="text-2xl leading-none text-white sm:text-3xl">Sylva</h1>
        </div>
        <button
          type="button"
          onClick={onRegenerate}
          className="rounded-full bg-white/90 px-4 py-2 text-sm font-medium text-stone-900 transition hover:bg-white"
        >
          Regenerate
        </button>
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {PALETTE_IDS.map((id) => {
          const active = id === paletteId
          return (
            <button
              key={id}
              type="button"
              onClick={() => onPalette(id)}
              className={`rounded-full px-3 py-1.5 text-xs sm:text-sm ${
                active
                  ? 'bg-white text-stone-900'
                  : 'bg-white/10 text-white/85 hover:bg-white/20'
              }`}
            >
              {PALETTES[id].name}
            </button>
          )
        })}
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {OVERLAYS.map((item) => {
          const active = item.id === overlay
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onOverlay(item.id)}
              className={`rounded-full px-3 py-1.5 text-xs sm:text-sm ${
                active
                  ? 'bg-amber-100 text-stone-900'
                  : 'bg-white/10 text-white/85 hover:bg-white/20'
              }`}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-4">
        <Slider
          label="Angle"
          min={12}
          max={42}
          step={1}
          value={angle}
          display={`${Math.round(angle)}°`}
          onChange={onAngle}
        />
        <Slider
          label="Depth"
          min={6}
          max={11}
          step={1}
          value={depth}
          display={`${Math.round(depth)}`}
          onChange={onDepth}
        />
        <Slider
          label="Length"
          min={0.58}
          max={0.78}
          step={0.01}
          value={length}
          display={length.toFixed(2)}
          onChange={onLength}
        />
        <Slider
          label="Wind"
          min={0}
          max={1}
          step={0.01}
          value={wind}
          display={wind.toFixed(2)}
          onChange={onWind}
        />
      </div>
    </section>
  )
}

function Slider({
  label,
  min,
  max,
  step,
  value,
  display,
  onChange,
}: {
  label: string
  min: number
  max: number
  step: number
  value: number
  display: string
  onChange: (value: number) => void
}) {
  return (
    <label className="block text-white/85">
      <span className="mb-1 flex items-center justify-between text-[11px] uppercase tracking-[0.16em]">
        {label}
        <span className="tracking-normal text-white/60">{display}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/20 accent-amber-100"
      />
    </label>
  )
}
