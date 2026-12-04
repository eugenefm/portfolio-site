const LOWEST = 50
const HIGHEST = 14000

// Boils an analyser's frequency bins (0 to 255 each, evenly spaced up to half
// the sample rate) down to a few bars, 0 to 1. The bars are spaced the way ears
// hear: each one covers the same musical interval, so the bass is not squeezed
// into the first bar. A bar shows the loudest bin it covers.
function bandLevels(
  data: ArrayLike<number>,
  sampleRate: number,
  bands: number
): number[] {
  if (bands < 1 || data.length === 0) {
    return []
  }
  const nyquist = sampleRate / 2
  const binHz = nyquist / data.length
  const highest = Math.min(HIGHEST, nyquist * 0.99)
  const edge = (index: number) => LOWEST * (highest / LOWEST) ** (index / bands)

  return Array.from({ length: bands }, (_, band) => {
    const first = Math.min(data.length - 1, Math.floor(edge(band) / binHz))
    const last = Math.min(
      data.length - 1,
      Math.max(first, Math.ceil(edge(band + 1) / binHz) - 1)
    )
    let loudest = 0
    for (let bin = first; bin <= last; bin++) {
      loudest = Math.max(loudest, data[bin])
    }
    return Math.min(1, Math.max(0, loudest / 255))
  })
}

export { bandLevels }
