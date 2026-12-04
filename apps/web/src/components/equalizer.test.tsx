import { render } from "@testing-library/react"
import { describe, expect, test } from "vitest"

import { Equalizer } from "@workspace/ui/components/equalizer"

const bars = () => [
  ...document.querySelectorAll<HTMLElement>('[data-slot="equalizer-bar"]'),
]
const lit = () => bars().map((bar) => Number(bar.dataset.lit))

describe("Equalizer", () => {
  test("draws one bar for each level, lit by whole lamps", () => {
    render(<Equalizer levels={[0, 0.5, 1, 0.26]} segments={12} />)
    expect(lit()).toEqual([0, 6, 12, 3])
    const fills = bars().map(
      (bar) => (bar.firstChild as HTMLElement).style.height
    )
    expect(fills).toEqual(["0%", "50%", "100%", "25%"])
  })

  test("a faint sound does not light a lamp", () => {
    render(<Equalizer levels={[0.01]} segments={12} />)
    expect(lit()).toEqual([0])
  })

  test("keeps levels from going beyond the glass", () => {
    render(<Equalizer levels={[-3, 7]} segments={10} />)
    expect(lit()).toEqual([0, 10])
  })

  test("is a picture only, hidden from assistive technology", () => {
    render(<Equalizer levels={[1, 1]} />)
    const root = document.querySelector('[data-slot="equalizer"]')
    expect(root?.getAttribute("aria-hidden")).toBe("true")
  })

  test("follows new levels", () => {
    const { rerender } = render(<Equalizer levels={[1, 0]} segments={4} />)
    expect(lit()).toEqual([4, 0])
    rerender(<Equalizer levels={[0, 1]} segments={4} />)
    expect(lit()).toEqual([0, 4])
  })

  test("fills the glass by stretching, not by asking for a percentage of it", () => {
    // `h-full` on a glass that only has a minimum height computes to nothing,
    // and the bars vanish. Stretching works either way.
    render(<Equalizer levels={[1]} />)
    const root = document.querySelector('[data-slot="equalizer"]')!
    expect(root.className).toContain("self-stretch")
    expect(root.className).not.toContain("h-full")
    expect(root.className).toContain("w-full")
  })
})
