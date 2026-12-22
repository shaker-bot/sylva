import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { Controls } from '../components/Controls'
import { FractalTreeCanvas } from '../components/FractalTreeCanvas'
import type { PaletteId } from '../lib/palettes'
import { randomSeed } from '../lib/rng'
import type { OverlayMode } from '../lib/tree'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  const [seed, setSeed] = useState(0x51a7c0de)
  const [paletteId, setPaletteId] = useState<PaletteId>('dusk')
  const [overlay, setOverlay] = useState<OverlayMode>('both')
  const [angle, setAngle] = useState(28)
  const [depth, setDepth] = useState(9)
  const [length, setLength] = useState(0.72)
  const [wind, setWind] = useState(0.32)
  const [bottomInset, setBottomInset] = useState(196)
  const controlsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = controlsRef.current
    if (!node) return
    const update = () => setBottomInset(node.getBoundingClientRect().height + 20)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <main className="relative h-dvh w-screen overflow-hidden">
      <FractalTreeCanvas
        seed={seed}
        paletteId={paletteId}
        overlay={overlay}
        angle={angle}
        depth={depth}
        length={length}
        wind={wind}
        bottomInset={bottomInset}
      />
      <div
        ref={controlsRef}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-6 sm:pb-5"
      >
        <Controls
          paletteId={paletteId}
          overlay={overlay}
          angle={angle}
          depth={depth}
          length={length}
          wind={wind}
          onRegenerate={() => setSeed(randomSeed())}
          onPalette={setPaletteId}
          onOverlay={setOverlay}
          onAngle={setAngle}
          onDepth={setDepth}
          onLength={setLength}
          onWind={setWind}
        />
      </div>
    </main>
  )
}
