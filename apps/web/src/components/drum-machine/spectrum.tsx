"use client"

import * as React from "react"

import { Equalizer } from "@workspace/ui/components/equalizer"

const BANDS = 16
const SEGMENTS = 12
// How much a bar may drop each frame, so it falls instead of flickering.
const FALL = 0.04

type SpectrumProps = {
  // The current level of each of `bands` bars, 0 to 1.
  getLevels: (bands: number) => number[]
  bands?: number
  segments?: number
}

const silence = (bands: number) => Array.from({ length: bands }, () => 0)

// Watches the sound as it plays and shows it as an equalizer. Bars jump up
// with the sound and fall back slowly.
function Spectrum({
  getLevels,
  bands = BANDS,
  segments = SEGMENTS,
}: SpectrumProps) {
  const [levels, setLevels] = React.useState(() => silence(bands))
  const getLevelsRef = React.useRef(getLevels)

  React.useEffect(() => {
    getLevelsRef.current = getLevels
  })

  React.useEffect(() => {
    let held = silence(bands)
    setLevels(held)
    let frame = requestAnimationFrame(function draw() {
      const heard = getLevelsRef.current(bands)
      const next = held.map((previous, band) =>
        Math.max(heard.at(band) ?? 0, previous - FALL, 0)
      )
      // Only draw when a lamp would change.
      const lamps = (values: number[]) =>
        values.map((value) => Math.round(value * segments)).join()
      if (lamps(next) !== lamps(held)) {
        setLevels(next)
      }
      held = next
      frame = requestAnimationFrame(draw)
    })
    return () => cancelAnimationFrame(frame)
  }, [bands, segments])

  return <Equalizer levels={levels} segments={segments} />
}

export { Spectrum }
