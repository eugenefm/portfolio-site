import { act, render } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

import { Spectrum } from "./spectrum"

const bars = () => [
  ...document.querySelectorAll<HTMLElement>('[data-slot="equalizer-bar"]'),
]
const lit = () => bars().map((bar) => Number(bar.dataset.lit))
const frames = (count: number) =>
  act(() => {
    vi.advanceTimersByTime(count * 16)
  })

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ["requestAnimationFrame", "cancelAnimationFrame"],
  })
})

afterEach(() => {
  vi.useRealTimers()
})

describe("Spectrum", () => {
  test("starts dark", () => {
    render(<Spectrum getLevels={(bands) => Array(bands).fill(0)} />)
    expect(bars()).toHaveLength(16)
    expect(lit().every((count) => count === 0)).toBe(true)
  })

  test("jumps up with the sound", () => {
    render(
      <Spectrum
        getLevels={(bands) => Array.from({ length: bands }, (_, i) => i / 15)}
      />
    )
    frames(2)
    expect(lit()[0]).toBe(0)
    expect(lit()[15]).toBe(12)
    expect(lit()[8]).toBeGreaterThan(lit()[4])
  })

  test("falls back slowly once it goes quiet, then rests at nothing", () => {
    let level = 1
    render(<Spectrum getLevels={(bands) => Array(bands).fill(level)} />)
    frames(2)
    expect(lit()[0]).toBe(12)

    level = 0
    frames(3)
    const falling = lit()[0]
    expect(falling).toBeLessThan(12)
    expect(falling).toBeGreaterThan(0)

    frames(60)
    expect(lit().every((count) => count === 0)).toBe(true)
  })

  test("reads the sound afresh each frame, not just the one it began with", () => {
    const getLevels = vi.fn((bands: number) => Array(bands).fill(0))
    const { rerender } = render(<Spectrum getLevels={getLevels} />)
    frames(2)
    const next = vi.fn((bands: number) => Array(bands).fill(1))
    rerender(<Spectrum getLevels={next} />)
    frames(2)
    expect(next).toHaveBeenCalled()
    expect(lit()[0]).toBe(12)
  })

  test("stops watching when it is taken away", () => {
    const getLevels = vi.fn((bands: number) => Array(bands).fill(0))
    const { unmount } = render(<Spectrum getLevels={getLevels} />)
    frames(3)
    unmount()
    const calls = getLevels.mock.calls.length
    frames(5)
    expect(getLevels.mock.calls).toHaveLength(calls)
  })
})
