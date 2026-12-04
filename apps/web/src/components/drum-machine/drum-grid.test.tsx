import * as React from "react"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { describe, expect, test, vi } from "vitest"

import { DrumGrid } from "./drum-grid"
import { DRUMS, STEPS } from "./drums"
import { ROWS } from "./rows"
import { stepKey } from "./step-key"

type Change = Parameters<React.ComponentProps<typeof DrumGrid>["onValueChange"]>

function Harness({
  initial = [],
  playhead = null,
  onChange,
}: {
  initial?: string[]
  playhead?: number | null
  onChange?: (...change: Change) => void
}) {
  const [value, setValue] = React.useState(initial)
  return (
    <>
      <DrumGrid
        value={value}
        playhead={playhead}
        onValueChange={(next, details) => {
          onChange?.(next, details)
          setValue(next)
        }}
      />
      <button type="button">After the grid</button>
    </>
  )
}

const step = (drum: string, number: number) =>
  screen.getByRole("button", { name: `${drum}, step ${number}` })

const tabStops = () =>
  screen
    .getAllByRole("button")
    .filter(
      (button) =>
        button.dataset.slot === "step-grid-step" && button.tabIndex === 0
    )

describe("the grid", () => {
  test("is a named grid of 4 drums and 12 notes, 32 steps each", () => {
    render(<Harness />)

    const grid = screen.getByRole("grid", { name: "Pattern" })
    expect(within(grid).getAllByRole("row")).toHaveLength(ROWS.length)
    expect(ROWS).toHaveLength(DRUMS.length + 12)
    for (const row of ROWS) {
      expect(
        within(grid).getByRole("rowheader", { name: row.label })
      ).toBeTruthy()
    }
    expect(within(grid).getAllByRole("gridcell")).toHaveLength(
      ROWS.length * STEPS
    )
    const buttons = within(grid).getAllByRole("button")
    expect(buttons).toHaveLength(ROWS.length * STEPS)
    expect(buttons.map((button) => button.getAttribute("aria-label"))).toEqual(
      ROWS.flatMap((row) =>
        Array.from({ length: STEPS }, (_, i) => `${row.label}, step ${i + 1}`)
      )
    )
  })

  test("shows which squares are on", () => {
    render(<Harness initial={[stepKey(0, 0), stepKey(3, 7)]} />)

    expect(step("Kick", 1).getAttribute("aria-pressed")).toBe("true")
    expect(step("Kick", 1).hasAttribute("data-pressed")).toBe(true)
    expect(step("Closed hat", 8).getAttribute("aria-pressed")).toBe("true")
    expect(step("Kick", 2).getAttribute("aria-pressed")).toBe("false")
    expect(step("Kick", 2).hasAttribute("data-pressed")).toBe(false)
    expect(step("Kick", 1).hasAttribute("aria-disabled")).toBe(false)
  })

  test("a click turns a square on and off and reports why", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)

    await user.click(step("Snare", 5))
    expect(step("Snare", 5).getAttribute("aria-pressed")).toBe("true")
    expect(onChange).toHaveBeenLastCalledWith(
      [stepKey(1, 4)],
      expect.objectContaining({ reason: "item-press" })
    )

    await user.click(step("Snare", 5))
    expect(step("Snare", 5).getAttribute("aria-pressed")).toBe("false")
    expect(onChange).toHaveBeenLastCalledWith([], expect.anything())
  })

  test("the app can refuse a change", async () => {
    const user = userEvent.setup()
    render(
      <DrumGrid
        value={[]}
        playhead={null}
        onValueChange={(_value, details) => details.cancel()}
      />
    )

    await user.click(step("Kick", 1))
    expect(step("Kick", 1).getAttribute("aria-pressed")).toBe("false")
  })

  test("follows a value the app sets", () => {
    const { rerender } = render(
      <DrumGrid value={[]} playhead={null} onValueChange={() => {}} />
    )
    expect(step("C", 32).getAttribute("aria-pressed")).toBe("false")

    rerender(
      <DrumGrid
        value={[stepKey(ROWS.length - 1, 31)]}
        playhead={null}
        onValueChange={() => {}}
      />
    )
    expect(step("C", 32).getAttribute("aria-pressed")).toBe("true")
  })
})

describe("the keyboard", () => {
  test("the whole grid is one tab stop", async () => {
    const user = userEvent.setup()
    render(<Harness />)

    expect(tabStops()).toHaveLength(1)
    await user.tab()
    expect(document.activeElement).toBe(step("Kick", 1))
    await user.tab()
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "After the grid" })
    )
  })

  test("arrows move between squares, Home and End jump along a row", async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.tab()

    await user.keyboard("{ArrowRight}{ArrowRight}")
    expect(document.activeElement).toBe(step("Kick", 3))
    await user.keyboard("{ArrowDown}{ArrowDown}")
    expect(document.activeElement).toBe(step("Clap", 3))
    await user.keyboard("{ArrowLeft}")
    expect(document.activeElement).toBe(step("Clap", 2))
    await user.keyboard("{ArrowUp}")
    expect(document.activeElement).toBe(step("Snare", 2))
    await user.keyboard("{End}")
    expect(document.activeElement).toBe(step("Snare", 32))
    await user.keyboard("{Home}")
    expect(document.activeElement).toBe(step("Snare", 1))
  })

  test("Control with Home and End jump to the corners", async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.tab()

    await user.keyboard("{Control>}{End}{/Control}")
    expect(document.activeElement).toBe(step("C", 32))
    await user.keyboard("{Control>}{Home}{/Control}")
    expect(document.activeElement).toBe(step("Kick", 1))
  })

  test("focus stops at the edges", async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.tab()

    await user.keyboard("{ArrowLeft}{ArrowUp}")
    expect(document.activeElement).toBe(step("Kick", 1))
    await user.keyboard("{Control>}{End}{/Control}{ArrowRight}{ArrowDown}")
    expect(document.activeElement).toBe(step("C", 32))
  })

  test("the tab stop follows focus and Tab comes back to it", async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.tab()
    await user.keyboard("{ArrowDown}{ArrowRight}{ArrowRight}")

    expect(tabStops()).toEqual([step("Snare", 3)])
    await user.tab()
    await user.tab({ shift: true })
    expect(document.activeElement).toBe(step("Snare", 3))
  })

  test("Space and Enter turn the focused square on and off", async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.tab()
    await user.keyboard("{ArrowRight}")

    await user.keyboard(" ")
    expect(step("Kick", 2).getAttribute("aria-pressed")).toBe("true")
    await user.keyboard("{Enter}")
    expect(step("Kick", 2).getAttribute("aria-pressed")).toBe("false")
    expect(document.activeElement).toBe(step("Kick", 2))
  })

  test("moving with the arrows does not turn anything on", async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.tab()
    await user.keyboard("{ArrowRight}{ArrowDown}{End}")

    expect(
      screen
        .queryAllByRole("button", { pressed: true })
        .filter((button) => button.dataset.slot === "step-grid-step")
    ).toHaveLength(0)
  })

  test("a click moves the tab stop to the square", async () => {
    const user = userEvent.setup()
    render(<Harness />)

    await user.click(step("G", 10))
    expect(tabStops()).toEqual([step("G", 10)])
    await user.keyboard("{ArrowRight}")
    expect(document.activeElement).toBe(step("G", 11))
  })
})

describe("the sections", () => {
  test("are two named groups of rows, drums then notes", () => {
    render(<Harness />)

    const drums = screen.getByRole("rowgroup", { name: "Drums" })
    const notes = screen.getByRole("rowgroup", { name: "Notes" })
    expect(within(drums).getAllByRole("row")).toHaveLength(DRUMS.length)
    expect(within(notes).getAllByRole("row")).toHaveLength(12)
    expect(
      drums.compareDocumentPosition(notes) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    expect(within(drums).getByRole("rowheader", { name: "Kick" })).toBeTruthy()
    expect(within(notes).getByRole("rowheader", { name: "C#" })).toBeTruthy()
  })

  test("are labeled once each, by a legend, and rows are not labeled one by one", () => {
    render(<Harness />)

    const rails = [
      ...document.querySelectorAll<HTMLElement>('[data-slot="legend-rail"]'),
    ]
    expect(rails.map((rail) => rail.textContent)).toEqual(["Drums", "Notes"])
    // A picture only. The row groups carry the names.
    for (const rail of rails) {
      expect(rail.getAttribute("aria-hidden")).toBe("true")
    }
    // A phone draws no second legend over the columns.
    const loose = [...document.querySelectorAll('[data-slot="legend"]')].filter(
      (legend) => !legend.closest('[data-slot="legend-rail"]')
    )
    expect(loose).toHaveLength(0)
    // Every row is still named for assistive technology, but none is drawn.
    const headers = screen.getAllByRole("rowheader")
    expect(headers).toHaveLength(ROWS.length)
    for (const header of headers) {
      expect(header.className, header.textContent).toContain("sr-only")
    }
  })

  test("a legend does not get in the way of the squares", async () => {
    const user = userEvent.setup()
    render(<Harness />)

    await user.click(step("Kick", 1))
    expect(step("Kick", 1).getAttribute("aria-pressed")).toBe("true")
    expect(tabStops()).toEqual([step("Kick", 1)])
  })
})

describe("the grid on a phone", () => {
  const cells = () => [
    ...document.querySelectorAll<HTMLElement>('[role="gridcell"]'),
  ]
  const lights = () => [
    ...document.querySelectorAll<HTMLElement>(
      '[aria-hidden="true"] > .flex-col > span'
    ),
  ]
  const root = () =>
    document.querySelector<HTMLElement>('[role="grid"]')!.parentElement!

  test("every step is a square, whatever the screen", () => {
    render(<Harness />)

    const buttons = screen
      .getAllByRole("button")
      .filter((button) => button.dataset.slot === "step-grid-step")
    expect(buttons).toHaveLength(ROWS.length * STEPS)
    for (const button of buttons) {
      // Square from its width: on a wide screen it fills a cell as wide as
      // it is tall, on a phone it fills a cell sized to be square.
      expect(button.className).toContain("aspect-square")
      expect(button.className).toContain("w-full")
    }
    for (const cell of cells()) {
      expect(cell.className).toContain("max-md:size-(--cell)")
    }
  })

  test("the squares are sized from the width of the page, by how many columns there are", () => {
    const { rerender } = render(
      <DrumGrid
        value={[]}
        playhead={null}
        onValueChange={() => {}}
        screen="drums"
      />
    )
    const size = () => root().style.getPropertyValue("--cell")
    // Four drums: squares as wide as the columns allow, with no cap on them.
    expect(size()).not.toContain("min(")
    expect(size()).toContain("/ 4)")
    expect(size()).toContain("100cqw")

    rerender(
      <DrumGrid
        value={[]}
        playhead={null}
        onValueChange={() => {}}
        screen="notes"
      />
    )
    // Twelve notes share the same width, so each is smaller.
    expect(size()).toContain("/ 12)")
    // The gaps between columns come out of the width first.
    expect(size()).toContain(`${11 * 0.25}rem`)
  })

  test("the lights down the side are as tall as the squares beside them", () => {
    render(<Harness />)
    const side = lights()
    expect(side).toHaveLength(STEPS)
    for (const light of side) {
      expect(light.className).toContain("h-(--cell)")
    }
    // Same wider gap every four steps as the squares have.
    expect(side[4].className).toContain("mt-2")
    expect(side[3].className).not.toContain("mt-2")
    expect(cells()[4].className).toContain("max-md:mt-2")
    // Out of the flow, so the squares can sit in the middle of the page.
    const column = side[0].parentElement!.parentElement!
    expect(column.className).toContain("absolute")
    expect(column.className).toContain("md:hidden")
  })

  test("the columns are spread across the width, each one the width of a square", () => {
    render(<Harness />)
    const body = screen.getByRole("rowgroup", {
      name: "Drums",
    }).lastElementChild
    expect(body?.className).toContain("max-md:justify-center")
    for (const row of screen.getAllByRole("row")) {
      expect(row.className).toContain("max-md:w-(--cell)")
      expect(row.className).toContain("max-md:flex-none")
    }
  })
})

describe("the notes", () => {
  test("sit under the drums, highest first, and the arrows walk straight into them", async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.tab()

    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}")
    expect(document.activeElement).toBe(step("Closed hat", 1))
    await user.keyboard("{ArrowDown}")
    expect(document.activeElement).toBe(step("B", 1))
    await user.keyboard("{ArrowDown}")
    expect(document.activeElement).toBe(step("A#", 1))
  })

  test("turn on like any other square, in the right row", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)

    await user.click(step("F#", 9))
    const row = ROWS.findIndex((candidate) => candidate.label === "F#")
    expect(onChange).toHaveBeenLastCalledWith(
      [stepKey(row, 8)],
      expect.objectContaining({ reason: "item-press" })
    )
    expect(step("F#", 9).getAttribute("aria-pressed")).toBe("true")
    expect(step("F", 9).getAttribute("aria-pressed")).toBe("false")
  })
})

describe("the playhead", () => {
  const playing = () =>
    screen
      .getAllByRole("button")
      .filter((button) => button.hasAttribute("data-playing"))

  test("marks the one column that is playing", () => {
    const { rerender } = render(<Harness playhead={3} />)

    expect(playing()).toHaveLength(ROWS.length)
    expect(
      playing().map((button) => button.getAttribute("aria-label"))
    ).toEqual(ROWS.map((row) => `${row.label}, step 4`))

    rerender(<Harness playhead={4} />)
    expect(playing()).toHaveLength(ROWS.length)
    expect(playing()[0]).toBe(step("Kick", 5))
    expect(step("Kick", 4).hasAttribute("data-playing")).toBe(false)
  })

  test("is gone when nothing plays", () => {
    const { rerender } = render(<Harness playhead={0} />)
    expect(playing()).toHaveLength(ROWS.length)

    rerender(<Harness playhead={null} />)
    expect(playing()).toHaveLength(0)
  })

  test("does not press anything or change the tab stop", () => {
    render(<Harness playhead={9} />)

    expect(step("Kick", 10).getAttribute("aria-pressed")).toBe("false")
    expect(tabStops()).toEqual([step("Kick", 1)])
  })
})

describe("an agent", () => {
  test("can find the grid and change it by row name and step number", async () => {
    const onChange = vi.fn()
    const agent = createAgent()
    render(<Harness onChange={onChange} />)

    const components = agent
      .snapshot()
      .filter((entry) => !entry.offPage && entry.component !== "more")
    for (const entry of components) {
      expect(
        entry.label,
        `${entry.component} ${entry.ref} has no name`
      ).toBeTruthy()
    }
    const pattern = components.find((entry) => entry.label === "Pattern")
    expect(pattern?.actions).toEqual(["setStep", "clear"])

    const added = await agent.act({
      steps: [
        { ref: "Pattern", action: "setStep", args: ["Kick", 5, true] },
        { ref: "Pattern", action: "setStep", args: ["closed hat", 32] },
      ],
    })
    expect(added.ok, added.error?.message).toBe(true)
    expect(step("Kick", 5).getAttribute("aria-pressed")).toBe("true")
    expect(step("Closed hat", 32).getAttribute("aria-pressed")).toBe("true")
    expect(onChange).toHaveBeenLastCalledWith(
      expect.arrayContaining([stepKey(0, 4), stepKey(3, 31)]),
      expect.objectContaining({ reason: "imperative", source: "agent" })
    )

    const removed = await agent.act({
      steps: [{ ref: "Pattern", action: "setStep", args: ["Kick", 5, false] }],
    })
    expect(removed.ok, removed.error?.message).toBe(true)
    expect(step("Kick", 5).getAttribute("aria-pressed")).toBe("false")
    expect(step("Closed hat", 32).getAttribute("aria-pressed")).toBe("true")

    const cleared = await agent.act({
      steps: [{ ref: "Pattern", action: "clear" }],
    })
    expect(cleared.ok, cleared.error?.message).toBe(true)
    expect(step("Closed hat", 32).getAttribute("aria-pressed")).toBe("false")
  })

  test("is told what is wrong with a row or step that does not exist", async () => {
    const agent = createAgent()
    render(<Harness />)

    const noRow = await agent.act({
      steps: [{ ref: "Pattern", action: "setStep", args: ["Triangle", 1] }],
    })
    expect(noRow.ok).toBe(false)
    expect(noRow.error?.message).toContain('No row "Triangle"')
    expect(noRow.error?.message).toContain("Kick, Snare, Clap")

    for (const bad of [0, 33, 1.5]) {
      const result = await agent.act({
        steps: [{ ref: "Pattern", action: "setStep", args: ["Kick", bad] }],
      })
      expect(result.ok).toBe(false)
      expect(result.error?.message).toContain("Steps run from 1 to 32")
    }
    expect(
      screen
        .queryAllByRole("button", { pressed: true })
        .filter((button) => button.dataset.slot === "step-grid-step")
    ).toHaveLength(0)
  })

  test("can write a note by name, sharps included, in any case", async () => {
    const onChange = vi.fn()
    const agent = createAgent()
    render(<Harness onChange={onChange} />)

    const result = await agent.act({
      steps: [
        { ref: "Pattern", action: "setStep", args: ["C#", 3] },
        { ref: "Pattern", action: "setStep", args: ["a", 20] },
      ],
    })
    expect(result.ok, result.error?.message).toBe(true)
    expect(step("C#", 3).getAttribute("aria-pressed")).toBe("true")
    expect(step("A", 20).getAttribute("aria-pressed")).toBe("true")
    expect(step("C", 3).getAttribute("aria-pressed")).toBe("false")
  })

  test("is told every row it can choose from when it gets one wrong", async () => {
    const agent = createAgent()
    render(<Harness />)

    const result = await agent.act({
      steps: [{ ref: "Pattern", action: "setStep", args: ["H", 1] }],
    })
    expect(result.ok).toBe(false)
    for (const row of ROWS) {
      expect(result.error?.message).toContain(row.label)
    }
  })

  test("can be refused by the app", async () => {
    const agent = createAgent()
    render(
      <DrumGrid
        value={[]}
        playhead={null}
        onValueChange={(_value, details) => {
          if (details.source === "agent") {
            details.cancel()
          }
        }}
      />
    )

    await agent.act({
      steps: [{ ref: "Pattern", action: "setStep", args: ["Kick", 1] }],
    })
    expect(step("Kick", 1).getAttribute("aria-pressed")).toBe("false")
  })
})
