import { describe, expect, test } from "vitest"

import { bandLevels } from "./bands"

const RATE = 44100
const BINS = 1024
const hz = (bin: number) => (bin * RATE) / 2 / BINS
const binAt = (frequency: number) => Math.round((frequency * BINS) / (RATE / 2))
const quiet = () => new Uint8Array(BINS)

describe("bandLevels", () => {
  test("gives one level per bar, each from 0 to 1", () => {
    const data = quiet().fill(128)
    const levels = bandLevels(data, RATE, 16)
    expect(levels).toHaveLength(16)
    for (const level of levels) {
      expect(level).toBeCloseTo(128 / 255)
    }
    expect(bandLevels(quiet(), RATE, 5)).toEqual([0, 0, 0, 0, 0])
    expect(bandLevels(quiet().fill(255), RATE, 5)).toEqual([1, 1, 1, 1, 1])
  })

  test("a single tone lights the bar that covers its pitch, and at most a neighbour", () => {
    for (const [frequency, expected] of [
      [60, 0],
      [8000, 14],
    ] as const) {
      const data = quiet()
      data[binAt(frequency)] = 200
      const on = bandLevels(data, RATE, 16).flatMap((level, band) =>
        level > 0 ? [band] : []
      )
      // A bin on the line between two bars belongs to both.
      expect(on, `${frequency} Hz`).toContain(expected)
      expect(on.length, `${frequency} Hz`).toBeLessThanOrEqual(2)
      expect(on.at(-1)! - on[0], `${frequency} Hz`).toBe(on.length - 1)
    }
  })

  test("bars are spread by pitch, so the bass is not crammed into one", () => {
    // Everything under 500 Hz should fill more than a quarter of 16 bars,
    // where an even split of the spectrum would give it a single bar.
    const data = quiet()
    for (let bin = 0; bin < BINS; bin++) {
      data[bin] = hz(bin) < 500 ? 255 : 0
    }
    const loud = bandLevels(data, RATE, 16).filter((level) => level > 0)
    expect(loud.length).toBeGreaterThanOrEqual(4)
    expect(loud.length).toBeLessThan(8)
  })

  test("a bar shows the loudest thing it covers", () => {
    const data = quiet()
    data[binAt(1000)] = 90
    data[binAt(1000) + 1] = 210
    data[binAt(1000) + 2] = 30
    expect(Math.max(...bandLevels(data, RATE, 16))).toBeCloseTo(210 / 255)
  })

  test("copes with a low sample rate, a few bars, and no data at all", () => {
    const levels = bandLevels(new Uint8Array(64).fill(255), 8000, 12)
    expect(levels).toHaveLength(12)
    expect(levels.every((level) => level === 1)).toBe(true)
    expect(bandLevels(quiet(), RATE, 1)).toEqual([0])
    expect(bandLevels(new Uint8Array(0), RATE, 4)).toEqual([])
    expect(bandLevels(quiet(), RATE, 0)).toEqual([])
  })
})
