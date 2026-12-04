import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

import { DrumMachine } from "./drum-machine"
import { INSTRUMENTS } from "./instruments"
import { DEFAULT_PRESET, PRESETS } from "./presets"
import { ROWS } from "./rows"
import { stepKey } from "./step-key"

type Options = {
  getPattern: () => string[]
  getTempo: () => number
  getInstrument: () => string
  onStep: (step: number | null) => void
}

const engines = vi.hoisted(
  () =>
    [] as {
      options: Options
      running: boolean
      start: ReturnType<typeof vi.fn>
      stop: ReturnType<typeof vi.fn>
      audition: ReturnType<typeof vi.fn>
      levels: ReturnType<typeof vi.fn>
      dispose: ReturnType<typeof vi.fn>
      isRunning: () => boolean
    }[]
)

vi.mock("./drum-engine", () => ({
  DrumEngine: class {
    options: Options
    running = false
    start = vi.fn(async () => {
      this.running = true
    })
    stop = vi.fn(() => {
      this.running = false
      this.options.onStep(null)
    })
    audition = vi.fn()
    levels = vi.fn((bands: number) => Array.from({ length: bands }, () => 0))
    dispose = vi.fn()
    isRunning = () => this.running

    constructor(options: Options) {
      this.options = options
      engines.push(this)
    }
  },
}))

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    children,
    ...props
  }: React.ComponentProps<"a"> & { to: string }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}))

const engine = () => engines[0]
const step = (drum: string, number: number) =>
  screen.getByRole("button", { name: `${drum}, step ${number}` })
const pressedSteps = () =>
  screen
    .queryAllByRole("button", { pressed: true })
    .filter((button) => button.dataset.slot === "step-grid-step")
const playing = () =>
  screen
    .getAllByRole("button")
    .filter((button) => button.hasAttribute("data-playing"))

async function play(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Play" }))
  await screen.findByRole("button", { name: "Stop" })
}

beforeEach(() => {
  engines.length = 0
})

describe("the machine", () => {
  test("opens stopped on the first preset, drums and chords both", () => {
    render(<DrumMachine />)

    expect(screen.getByRole("button", { name: "Play" })).toBeTruthy()
    expect(pressedSteps()).toHaveLength(DEFAULT_PRESET.pattern.length)
    expect(DEFAULT_PRESET).toBe(PRESETS[0])
    expect(step("Kick", 1).getAttribute("aria-pressed")).toBe("true")
    expect(step("Clap", 5).getAttribute("aria-pressed")).toBe("true")
    // The melody: G on the first sixteenth, D# on the fifth, C on the ninth.
    expect(step("G", 1).getAttribute("aria-pressed")).toBe("true")
    expect(step("D#", 5).getAttribute("aria-pressed")).toBe("true")
    expect(step("C", 9).getAttribute("aria-pressed")).toBe("true")
    expect(screen.getByText(`${DEFAULT_PRESET.tempo} BPM`)).toBeTruthy()
    expect(
      screen.queryAllByRole("button").filter((b) => b.dataset.playing)
    ).toHaveLength(0)
    expect(engines).toHaveLength(0)
  })

  test("a Back link above the title leads back to the portfolio", () => {
    render(<DrumMachine />)

    const bar = screen.getByRole("navigation", { name: "Machine" })
    const back = screen.getByRole("link", { name: "Back" })
    const title = screen.getByRole("heading", { name: "Eugene.FM" })
    const theme = within(bar).getByRole("button", { name: "Dark mode" })

    expect(bar.className).toContain("fixed")
    expect(bar.className).toContain("top-0")
    expect(bar.contains(back)).toBe(true)
    expect(back.getAttribute("href")).toBe("/")
    expect(back.className).toContain("justify-start")
    expect(back.className).toContain("gap-3")
    expect(theme.textContent.trim()).toBe("")
    expect(theme.className).toContain("size-11")
    expect(
      back.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
  })

  test("Play starts the engine and the button becomes Stop", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)

    await play(user)
    expect(engine().start).toHaveBeenCalledOnce()
    expect(screen.queryByRole("button", { name: "Play" })).toBeNull()

    await user.click(screen.getByRole("button", { name: "Stop" }))
    expect(engine().stop).toHaveBeenCalledOnce()
    expect(screen.getByRole("button", { name: "Play" })).toBeTruthy()
  })

  test("the playhead shows the step the engine reports and goes when it stops", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)
    await play(user)

    act(() => engine().options.onStep(5))
    expect(playing()).toHaveLength(ROWS.length)
    expect(playing()[0]).toBe(step("Kick", 6))

    act(() => engine().options.onStep(6))
    expect(playing()[0]).toBe(step("Kick", 7))

    await user.click(screen.getByRole("button", { name: "Stop" }))
    expect(
      screen.queryAllByRole("button").filter((b) => b.dataset.playing)
    ).toHaveLength(0)
  })

  test("the engine always reads the latest squares and tempo", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)
    await play(user)
    expect(engine().options.getPattern()).toEqual(DEFAULT_PRESET.pattern)

    await user.click(step("C", 3))
    expect(engine().options.getPattern()).toContain(stepKey(ROWS.length - 1, 2))
    await user.click(step("Kick", 1))
    expect(engine().options.getPattern()).not.toContain(stepKey(0, 0))

    expect(engine().options.getTempo()).toBe(DEFAULT_PRESET.tempo)
    screen.getByRole("slider", { name: "Tempo" }).focus()
    await user.keyboard("{ArrowRight}{ArrowRight}")
    expect(engine().options.getTempo()).toBe(DEFAULT_PRESET.tempo + 2)
  })

  test("Clear empties the grid, even while it plays", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)
    await play(user)

    await user.click(screen.getByRole("button", { name: "Clear" }))
    expect(pressedSteps()).toHaveLength(0)
    expect(engine().options.getPattern()).toEqual([])
    expect(screen.getByRole("button", { name: "Stop" })).toBeTruthy()
  })

  test("is torn down when it leaves the page", async () => {
    const user = userEvent.setup()
    const { unmount } = render(<DrumMachine />)
    await play(user)

    unmount()
    expect(engine().dispose).toHaveBeenCalledOnce()
  })
})

describe("the tempo", () => {
  test("is a slider named Tempo that the arrow keys change", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)

    const slider = screen.getByRole("slider", { name: "Tempo" })
    slider.focus()
    await user.keyboard("{ArrowRight}")
    expect(screen.getByText(`${DEFAULT_PRESET.tempo + 1} BPM`)).toBeTruthy()
    await user.keyboard("{ArrowLeft}{ArrowLeft}")
    expect(screen.getByText(`${DEFAULT_PRESET.tempo - 1} BPM`)).toBeTruthy()
    await user.keyboard("{End}")
    expect(screen.getByText("200 BPM")).toBeTruthy()
    await user.keyboard("{ArrowRight}")
    expect(screen.getByText("200 BPM")).toBeTruthy()
    await user.keyboard("{Home}")
    expect(screen.getByText("60 BPM")).toBeTruthy()
  })
})

describe("the click when a square goes on", () => {
  test("plays that drum once", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)

    await user.click(step("Clap", 9))
    expect(engine().audition).toHaveBeenCalledExactlyOnceWith(2)
  })

  test("is silent when a square goes off", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)

    await user.click(step("Kick", 1))
    expect(step("Kick", 1).getAttribute("aria-pressed")).toBe("false")
    expect(engines.flatMap((e) => e.audition.mock.calls)).toHaveLength(0)
  })

  test("is silent while the loop plays, since the loop will play it", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)
    await play(user)

    await user.click(step("Clap", 9))
    expect(step("Clap", 9).getAttribute("aria-pressed")).toBe("true")
    expect(engine().audition).not.toHaveBeenCalled()
  })

  test("is silent for a change an agent makes", async () => {
    const agent = createAgent()
    render(<DrumMachine />)

    const result = await agent.act({
      steps: [{ ref: "Pattern", action: "setStep", args: ["Clap", 9] }],
    })
    expect(result.ok, result.error?.message).toBe(true)
    expect(step("Clap", 9).getAttribute("aria-pressed")).toBe("true")
    expect(engines.flatMap((e) => e.audition.mock.calls)).toHaveLength(0)
  })
})

describe("an agent", () => {
  test("can see the machine's controls by name", () => {
    const agent = createAgent()
    render(<DrumMachine />)

    const labels = agent
      .snapshot()
      .filter((entry) => !entry.offPage)
      .map((entry) => entry.label)
    expect(labels).toEqual(
      expect.arrayContaining([
        "Pattern",
        "Instrument",
        "Tempo",
        "Play",
        "Clear",
      ])
    )
    for (const entry of agent.snapshot()) {
      if (entry.component === "more") continue
      expect(entry.label, `${entry.component} ${entry.ref}`).toBeTruthy()
    }
  })

  test("can write a beat, set the tempo and play it", async () => {
    const agent = createAgent()
    render(<DrumMachine />)

    const clear = await agent.act({
      steps: [{ ref: "Clear", action: "press" }],
    })
    expect(clear.ok, clear.error?.message).toBe(true)
    expect(pressedSteps()).toHaveLength(0)

    const written = await agent.act({
      steps: [
        { ref: "Pattern", action: "setStep", args: ["Kick", 1] },
        { ref: "Pattern", action: "setStep", args: ["Kick", 17] },
        { ref: "Pattern", action: "setStep", args: ["Snare", 9] },
        { ref: "Tempo", action: "setValue", args: [140] },
        { ref: "Play", action: "press" },
      ],
    })
    expect(written.ok, written.error?.message).toBe(true)

    expect(pressedSteps()).toHaveLength(3)
    expect(screen.getByText("140 BPM")).toBeTruthy()
    expect(await screen.findByRole("button", { name: "Stop" })).toBeTruthy()
    expect(engine().start).toHaveBeenCalledOnce()
    expect(engine().options.getTempo()).toBe(140)
    expect([...engine().options.getPattern()].sort()).toEqual(
      [stepKey(0, 0), stepKey(0, 16), stepKey(1, 8)].sort()
    )
  })

  test("is refused a tempo outside 60 to 200", async () => {
    const agent = createAgent()
    render(<DrumMachine />)

    const result = await agent.act({
      steps: [{ ref: "Tempo", action: "setValue", args: [500] }],
    })
    expect(result.ok).toBe(false)
    expect(screen.getByText(`${DEFAULT_PRESET.tempo} BPM`)).toBeTruthy()
  })
})

describe("the presets", () => {
  const preset = (id: string) => {
    const found = PRESETS.find((candidate) => candidate.id === id)
    if (!found) throw new Error(`no preset ${id}`)
    return found
  }
  const loadButton = (name: string) => screen.getByRole("button", { name })

  test("are a group of buttons, one per beat, numbered but still named", () => {
    render(<DrumMachine />)

    const group = screen.getByRole("group", { name: "Presets" })
    const buttons = within(group).getAllByRole("button")
    // What you see is a number. What assistive technology reads is the beat.
    expect(buttons.map((button) => button.textContent)).toEqual(
      PRESETS.map((_, index) => String(index + 1))
    )
    expect(buttons.map((button) => button.getAttribute("aria-label"))).toEqual(
      PRESETS.map((candidate) => candidate.name)
    )
    // Sighted users can still find out which is which by hovering.
    expect(buttons.map((button) => button.getAttribute("title"))).toEqual(
      PRESETS.map((candidate) => candidate.name)
    )
  })

  test("loading one replaces the beat and sets the tempo", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)

    await user.click(loadButton("Boom bap"))
    const boomBap = preset("boom-bap")
    expect(pressedSteps()).toHaveLength(boomBap.pattern.length)
    expect(screen.getByText(`${boomBap.tempo} BPM`)).toBeTruthy()
    // On in the beat: a kick on the "and" of 2 in the first bar.
    expect(step("Kick", 11).getAttribute("aria-pressed")).toBe("true")
    // On in the first preset, but not in this one. Replaced, not added to.
    expect(step("Kick", 5).getAttribute("aria-pressed")).toBe("false")
    expect(step("Closed hat", 1).getAttribute("aria-pressed")).toBe("true")
  })

  test("any preset can follow any other, and the same one twice is the same", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)

    for (const candidate of PRESETS) {
      await user.click(loadButton(candidate.name))
      expect(pressedSteps(), candidate.name).toHaveLength(
        candidate.pattern.length
      )
      expect(screen.getByText(`${candidate.tempo} BPM`)).toBeTruthy()
    }
    const last = PRESETS[PRESETS.length - 1]
    await user.click(loadButton(last.name))
    expect(pressedSteps()).toHaveLength(last.pattern.length)
  })

  test("the squares can be edited afterwards", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)

    await user.click(loadButton("Trap"))
    const before = pressedSteps().length
    await user.click(step("C", 1))
    expect(pressedSteps()).toHaveLength(before + 1)
    await user.click(step("Kick", 1))
    expect(pressedSteps()).toHaveLength(before)
  })

  test("a running machine switches over without stopping", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)
    await play(user)

    await user.click(loadButton("Trap"))
    const trap = preset("trap")
    expect([...engine().options.getPattern()].sort()).toEqual(
      [...trap.pattern].sort()
    )
    expect(engine().options.getTempo()).toBe(trap.tempo)
    expect(engine().start).toHaveBeenCalledOnce()
    expect(engine().stop).not.toHaveBeenCalled()
    expect(screen.getByRole("button", { name: "Stop" })).toBeTruthy()
  })

  test("loading one does not start the sound by itself", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)

    await user.click(loadButton("House"))
    expect(engines).toHaveLength(0)
    expect(screen.getByRole("button", { name: "Play" })).toBeTruthy()
  })

  test("announces what was loaded", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)
    expect(screen.getByRole("status").textContent).toBe("")

    await user.click(loadButton("Funk"))
    expect(screen.getByRole("status").textContent).toBe(
      `Funk loaded, ${preset("funk").tempo} BPM`
    )
  })

  test("work from the keyboard", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)

    loadButton("House").focus()
    await user.keyboard("{Enter}")
    expect(pressedSteps()).toHaveLength(preset("house").pattern.length)
    await user.tab()
    expect(document.activeElement).toBe(loadButton("Boom bap"))
    await user.keyboard(" ")
    expect(pressedSteps()).toHaveLength(preset("boom-bap").pattern.length)
  })

  test("an agent can load one by name", async () => {
    const agent = createAgent()
    render(<DrumMachine />)

    const labels = agent.snapshot().map((entry) => entry.label)
    expect(labels).toEqual(
      expect.arrayContaining(PRESETS.map((candidate) => candidate.name))
    )

    const result = await agent.act({
      steps: [{ ref: "Trap", action: "press" }],
    })
    expect(result.ok, result.error?.message).toBe(true)
    expect(screen.getByText(`${preset("trap").tempo} BPM`)).toBeTruthy()
    expect(pressedSteps()).toHaveLength(preset("trap").pattern.length)
  })
})

describe("the instrument", () => {
  const selector = () => screen.getByRole("combobox", { name: "Instrument" })
  const row = (name: string) =>
    ROWS.findIndex((candidate) => candidate.label === name)

  async function choose(
    user: ReturnType<typeof userEvent.setup>,
    label: string
  ) {
    await user.click(selector())
    await user.click(await screen.findByRole("option", { name: label }))
  }

  test("is chosen from a selector at the top, and starts on the default", () => {
    render(<DrumMachine />)

    const defaultLabel = INSTRUMENTS.find(
      (instrument) => instrument.id === DEFAULT_PRESET.instrument
    )?.label
    expect(selector().textContent).toContain(defaultLabel)
    // It comes before the grid in the page, so it is at the top.
    expect(
      selector().compareDocumentPosition(
        screen.getByRole("grid", { name: "Pattern" })
      ) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
  })

  test("offers every instrument", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)

    await user.click(selector())
    const options = (await screen.findAllByRole("option")).map(
      (option) => option.textContent
    )
    expect(options).toEqual(INSTRUMENTS.map((instrument) => instrument.label))
  })

  test("picking one shows it and leaves the beat and tempo alone", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)

    await choose(user, "Bass")
    expect(selector().textContent).toContain("Bass")
    expect(pressedSteps()).toHaveLength(DEFAULT_PRESET.pattern.length)
    expect(screen.getByText(`${DEFAULT_PRESET.tempo} BPM`)).toBeTruthy()
  })

  test("a running machine uses the new one without stopping", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)
    await play(user)
    expect(engine().options.getInstrument()).toBe(DEFAULT_PRESET.instrument)

    await choose(user, "Bell")
    expect(engine().options.getInstrument()).toBe("bell")
    await choose(user, "Lead")
    expect(engine().options.getInstrument()).toBe("lead")
    expect(engine().start).toHaveBeenCalledOnce()
    expect(engine().stop).not.toHaveBeenCalled()
    expect(screen.getByRole("button", { name: "Stop" })).toBeTruthy()
  })

  test("works from the keyboard", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)
    await play(user)

    selector().focus()
    await user.keyboard("{Enter}")
    await user.click(await screen.findByRole("option", { name: "Pluck" }))
    expect(engine().options.getInstrument()).toBe("pluck")
  })

  test("a note square that goes on is heard once, a drum square too", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)

    await user.click(step("A", 5))
    expect(engine().audition).toHaveBeenLastCalledWith(row("A"))
    await user.click(step("Clap", 9))
    expect(engine().audition).toHaveBeenLastCalledWith(row("Clap"))
    expect(engine().audition).toHaveBeenCalledTimes(2)

    await user.click(step("A", 5))
    expect(engine().audition).toHaveBeenCalledTimes(2)
  })

  test("a preset brings its own, and a pick after it wins", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)

    for (const preset of PRESETS) {
      await user.click(screen.getByRole("button", { name: preset.name }))
      const label = INSTRUMENTS.find((i) => i.id === preset.instrument)?.label
      expect(selector().textContent, preset.name).toContain(label)
    }

    await user.click(screen.getByRole("button", { name: "House" }))
    await choose(user, "Bell")
    expect(selector().textContent).toContain("Bell")
    await user.click(screen.getByRole("button", { name: "Clear" }))
    expect(selector().textContent).toContain("Bell")
  })

  test("a running machine switches instrument with the preset", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)
    await play(user)

    await user.click(screen.getByRole("button", { name: "Trap" }))
    expect(engine().options.getInstrument()).toBe("bell")
    await user.click(screen.getByRole("button", { name: "Funk" }))
    expect(engine().options.getInstrument()).toBe("bass")
  })

  test("an agent can pick one by name", async () => {
    const agent = createAgent()
    render(<DrumMachine />)

    const entry = agent
      .snapshot()
      .find((candidate) => candidate.label === "Instrument")
    expect(entry).toBeTruthy()

    const result = await agent.act({
      steps: [{ ref: "Instrument", action: "setValue", args: ["bass"] }],
    })
    expect(result.ok, result.error?.message).toBe(true)
    expect(selector().textContent).toContain("Bass")
  })

  test("an agent is refused an instrument that does not exist", async () => {
    const agent = createAgent()
    render(<DrumMachine />)

    const result = await agent.act({
      steps: [{ ref: "Instrument", action: "setValue", args: ["kazoo"] }],
    })
    expect(selector().textContent).not.toContain("kazoo")
    expect(result.ok).toBe(false)
  })
})

describe("the legends", () => {
  const legends = () =>
    [...document.querySelectorAll('[data-slot="legend"]')].map(
      (legend) => legend.textContent
    )

  test("name each group once, instead of each control", () => {
    render(<DrumMachine />)
    expect(legends()).toEqual([
      "Controls",
      "Instrument",
      "Presets",
      "Equalizer",
      // Beside the rows on a wide screen. A phone does not draw these.
      "Drums",
      "Notes",
    ])
  })

  test("the controls are icon buttons with no text, still named", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)

    for (const name of ["Play", "Clear"]) {
      const button = screen.getByRole("button", { name })
      expect(button.textContent, name).toBe("")
      expect(button.querySelector("svg"), name).toBeTruthy()
    }

    await user.click(screen.getByRole("button", { name: "Play" }))
    const stop = await screen.findByRole("button", { name: "Stop" })
    expect(stop.textContent).toBe("")
    expect(stop.querySelector("svg")).toBeTruthy()
  })

  test("the controls sit under their own bracket, apart from the presets", () => {
    render(<DrumMachine />)

    const brackets = [
      ...document.querySelectorAll('[data-slot="legend-bracket"]'),
    ]
    const owner = (name: string) =>
      brackets.find((bracket) =>
        bracket.contains(screen.getByRole("button", { name }))
      )
    expect(owner("Play")).toBe(owner("Clear"))
    expect(owner("Play")?.textContent).toContain("Controls")
    expect(owner("House")?.textContent).toContain("Presets")
    expect(owner("Play")).not.toBe(owner("House"))
  })

  test("the instrument select is a secondary key with a legend under it", () => {
    render(<DrumMachine />)

    const selector = screen.getByRole("combobox", { name: "Instrument" })
    // The name comes from a hidden label. The legend is the visible one.
    const labels = screen.getAllByText("Instrument")
    expect(
      labels.filter((label) => label.className.includes("sr-only"))
    ).toHaveLength(1)

    const bracket = selector.closest('[data-slot="legend-bracket"]')
    expect(bracket).toBeTruthy()
    const legend = bracket?.querySelector('[data-slot="legend"]')
    expect(legend?.textContent).toBe("Instrument")
    expect(
      selector.compareDocumentPosition(legend as Node) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()

    // Dressed like the secondary button, and as tall as the controls beside it.
    expect(selector.className).toContain("bg-secondary")
    expect(selector.className).toContain("uppercase")
    expect(selector.getAttribute("data-size")).toBe("lg")
    expect(screen.getByRole("button", { name: "Clear" }).className).toContain(
      "size-11"
    )
  })

  test("the presets are square keys, the same size as the controls", () => {
    render(<DrumMachine />)

    const group = screen.getByRole("group", { name: "Presets" })
    const buttons = within(group).getAllByRole("button")
    expect(buttons).toHaveLength(PRESETS.length)
    // `size-11` is both sides at once, so the key is square.
    for (const button of buttons) {
      expect(button.className, button.textContent).toContain("size-11")
    }
    expect(new Set(buttons.map((button) => button.className)).size).toBe(1)
    for (const name of ["Play", "Clear"]) {
      expect(screen.getByRole("button", { name }).className, name).toContain(
        "size-11"
      )
    }
    // Spread across the width of the controls and instrument above them.
    expect(group.className).toContain("justify-between")
  })
})

describe("the layout", () => {
  const position = (a: Element, b: Element) =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING
  // The smallest box that holds both.
  const shared = (a: Element, b: Element) => {
    let box: Element | null = a
    while (box && !box.contains(b)) {
      box = box.parentElement
    }
    return box
  }

  test("the tempo is at the top of the column, above the controls and instrument", () => {
    render(<DrumMachine />)

    const slider = screen.getByRole("slider", { name: "Tempo" })
    const playButton = screen.getByRole("button", { name: "Play" })
    const instrument = screen.getByRole("combobox", { name: "Instrument" })
    expect(position(slider, playButton)).toBeTruthy()
    expect(position(playButton, instrument)).toBeTruthy()
    // The controls and instrument share a row. The tempo joins them one level
    // up, in a column, above that row rather than beside it.
    const row = shared(playButton, instrument)!
    const column = shared(row, slider)!
    expect(row.contains(slider)).toBe(false)
    expect(row).not.toBe(column)
    expect(column.className).toContain("flex-col")
    expect(row.parentElement).toBe(column)
    // The first thing in the column.
    expect(column.firstElementChild?.contains(slider)).toBe(true)
  })

  test("the tempo reads out its value with no BPM label, and has room below it", () => {
    render(<DrumMachine />)

    const slider = screen.getByRole("slider", { name: "Tempo" })
    // The number is still in text for assistive technology, but nothing draws
    // the unit next to the readout.
    expect(screen.getByText(`${DEFAULT_PRESET.tempo} BPM`).className).toContain(
      "sr-only"
    )
    const visible = [...document.querySelectorAll('[data-slot="legend"]')]
    expect(visible.map((legend) => legend.textContent)).not.toContain("BPM")
    // The tempo field carries the extra space below it, and holds the readout.
    const field = slider.closest(".mb-2")
    expect(field).toBeTruthy()
    expect(field?.textContent).toContain("Tempo")
  })

  test("the presets sit under the controls and instrument, in their column", () => {
    render(<DrumMachine />)

    const playButton = screen.getByRole("button", { name: "Play" })
    const instrument = screen.getByRole("combobox", { name: "Instrument" })
    const slider = screen.getByRole("slider", { name: "Tempo" })
    const group = screen.getByRole("group", { name: "Presets" })
    const row = shared(playButton, instrument)!
    const column = row.parentElement!

    expect(column.contains(group)).toBe(true)
    expect(row.contains(group)).toBe(false)
    expect(position(instrument, group)).toBeTruthy()
    expect(position(slider, group)).toBeTruthy()
    // Their legend goes with them, not off on a row of their own.
    const bracket = group.closest('[data-slot="legend-bracket"]')
    expect(bracket?.parentElement).toBe(column)
    expect(bracket?.textContent).toContain("Presets")
  })

  test("the equalizer sits beside that column, not in it", () => {
    render(<DrumMachine />)

    const slider = screen.getByRole("slider", { name: "Tempo" })
    const playButton = screen.getByRole("button", { name: "Play" })
    const equalizer = document.querySelector('[data-slot="equalizer"]')!
    const bracket = equalizer.closest('[data-slot="legend-bracket"]')
    expect(bracket?.textContent).toContain("Equalizer")
    expect(bracket?.contains(slider)).toBe(false)
    expect(position(slider, equalizer)).toBeTruthy()
    expect(
      position(screen.getByRole("group", { name: "Presets" }), equalizer)
    ).toBeTruthy()
    // The column and the equalizer are siblings in one row.
    const top = shared(playButton, equalizer)!
    expect(top.contains(slider)).toBe(true)
    expect(top.className).toContain("flex-wrap")
    expect(bracket?.parentElement).toBe(top)
  })
})

describe("the equalizer", () => {
  const lamps = () =>
    [...document.querySelectorAll<HTMLElement>('[data-slot="equalizer-bar"]')]
      .map((bar) => Number(bar.dataset.lit))
      .reduce((total, count) => total + count, 0)

  test("is dark until there is sound", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)
    expect(lamps()).toBe(0)

    await play(user)
    expect(lamps()).toBe(0)
  })

  test("shows the engine's levels, and goes dark again after it stops", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)
    await play(user)

    engine().levels.mockImplementation((bands: number) =>
      Array.from({ length: bands }, () => 1)
    )
    await waitFor(() => expect(lamps()).toBe(16 * 12))

    engine().levels.mockImplementation((bands: number) =>
      Array.from({ length: bands }, () => 0)
    )
    await waitFor(() => expect(lamps()).toBe(0), { timeout: 3000 })
  })

  test("its glass has a height of its own on a phone, and only grows beside the controls", () => {
    render(<DrumMachine />)

    const glass = document.querySelector(
      '[data-slot="equalizer"]'
    )!.parentElement!
    const tokens = glass.className.split(/\s+/)
    // A fixed height on a phone. `flex-1` there would set the height to
    // nothing, since the bracket is a column.
    expect(tokens).toContain("h-28")
    expect(tokens).not.toContain("flex-1")
    expect(tokens).toContain("md:flex-1")
    expect(tokens).toContain("md:h-auto")
  })

  test("is a picture only: it adds nothing to what assistive technology reads", () => {
    render(<DrumMachine />)
    const equalizer = document.querySelector('[data-slot="equalizer"]')
    expect(equalizer?.getAttribute("aria-hidden")).toBe("true")
  })
})

describe("the screens", () => {
  const nav = () => screen.getByRole("navigation", { name: "Screens" })

  test("sits flush with the bottom of the window and reaches into the safe area", () => {
    render(<DrumMachine />)

    const bar = nav()
    expect(bar.className).toContain("bottom-0")
    expect(bar.className).not.toContain("border-t")
    expect(bar.className).not.toContain("p-3")

    const control = within(bar).getByRole("button", { name: "Controls" })
    expect(control.className).toContain("env(safe-area-inset-bottom)")
  })
  const tab = (name: string) => within(nav()).getByRole("button", { name })
  const current = () =>
    within(nav())
      .getAllByRole("button")
      .filter((button) => button.getAttribute("aria-current") === "page")
      .map((button) => button.textContent)
  const hides = (element: Element | null) =>
    element?.className.includes("max-md:hidden")
  const topBlock = () =>
    screen
      .getByRole("slider", { name: "Tempo" })
      .closest("[class*='md:flex-row']")
  const gridBlock = () =>
    screen.getByRole("grid").closest("[class*='md:overflow-x-auto']")
  const section = (name: string) => screen.getByRole("rowgroup", { name })
  const tabStops = () =>
    screen
      .getAllByRole("button")
      .filter(
        (button) =>
          button.dataset.slot === "step-grid-step" &&
          button.getAttribute("tabindex") === "0"
      )

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test("a strip along the bottom has a button for each screen, and only on a phone", () => {
    render(<DrumMachine />)

    expect(
      within(nav())
        .getAllByRole("button")
        .map((button) => button.textContent)
    ).toEqual(["Controls", "Notes", "Drums"])
    for (const word of ["fixed", "bottom-0", "inset-x-0", "md:hidden"]) {
      expect(nav().className, word).toContain(word)
    }
    expect(nav().querySelector('[data-slot="port-strip"]')).toBeTruthy()
  })

  test("opens on the controls", () => {
    render(<DrumMachine />)

    expect(current()).toEqual(["Controls"])
    expect(hides(topBlock())).toBeFalsy()
    expect(hides(gridBlock())).toBe(true)
  })

  test("the notes button shows the notes alone", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)

    await user.click(tab("Notes"))
    expect(current()).toEqual(["Notes"])
    expect(hides(topBlock())).toBe(true)
    expect(hides(gridBlock())).toBeFalsy()
    expect(hides(section("Notes"))).toBeFalsy()
    expect(hides(section("Drums"))).toBe(true)
  })

  test("the drums button shows the drums alone, and controls brings the rest back", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)

    await user.click(tab("Drums"))
    expect(current()).toEqual(["Drums"])
    expect(hides(section("Drums"))).toBeFalsy()
    expect(hides(section("Notes"))).toBe(true)

    await user.click(tab("Controls"))
    expect(current()).toEqual(["Controls"])
    expect(hides(topBlock())).toBeFalsy()
    expect(hides(gridBlock())).toBe(true)
  })

  test("changing screen keeps the beat and keeps playing", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)
    await play(user)
    await user.click(tab("Notes"))
    await user.click(step("B", 3).closest("button") ?? step("B", 3))
    await user.click(tab("Drums"))
    await user.click(tab("Notes"))

    expect(step("B", 3).getAttribute("aria-pressed")).toBe("true")
    expect(screen.getByRole("button", { name: "Stop" })).toBeTruthy()
    expect(engine().stop).not.toHaveBeenCalled()
  })

  const phone = () =>
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener: () => {},
      removeEventListener: () => {},
    }))

  test("on a phone the notes screen starts on the first note and stays among the notes", async () => {
    phone()
    const user = userEvent.setup()
    render(<DrumMachine />)
    await user.click(tab("Notes"))

    // The tab stop is a note, not the drums that are out of sight above it.
    expect(tabStops()).toEqual([step("B", 1)])
    step("B", 1).focus()
    // The grid is drawn on its side, so left is up and right is down the
    // rows. Nothing is before the first note.
    await user.keyboard("{ArrowLeft}")
    expect(document.activeElement).toBe(step("B", 1))
    await user.keyboard("{ArrowRight}")
    expect(document.activeElement).toBe(step("A#", 1))
    await user.keyboard("{ArrowLeft}")
    expect(document.activeElement).toBe(step("B", 1))
    for (let index = 0; index < 20; index++) {
      await user.keyboard("{ArrowRight}")
    }
    expect(document.activeElement).toBe(step("C", 1))
  })

  test("on a phone the drums screen is the same, and stops at the last drum", async () => {
    phone()
    const user = userEvent.setup()
    render(<DrumMachine />)
    await user.click(tab("Notes"))
    await user.click(tab("Drums"))

    expect(tabStops()).toEqual([step("Kick", 1)])
    step("Kick", 1).focus()
    await user.keyboard("{ArrowLeft}")
    expect(document.activeElement).toBe(step("Kick", 1))
    for (let index = 0; index < 10; index++) {
      await user.keyboard("{ArrowRight}")
    }
    expect(document.activeElement).toBe(step("Closed hat", 1))
  })

  test("on a phone, down is the next step, as it is drawn", async () => {
    phone()
    const user = userEvent.setup()
    render(<DrumMachine />)
    await user.click(tab("Drums"))

    step("Kick", 1).focus()
    await user.keyboard("{ArrowDown}")
    expect(document.activeElement).toBe(step("Kick", 2))
    await user.keyboard("{ArrowDown}{ArrowDown}")
    expect(document.activeElement).toBe(step("Kick", 4))
    await user.keyboard("{ArrowUp}")
    expect(document.activeElement).toBe(step("Kick", 3))
  })

  test("on a wide screen the arrows are as they always were, and no row is skipped", async () => {
    const user = userEvent.setup()
    render(<DrumMachine />)

    step("Kick", 1).focus()
    await user.keyboard("{ArrowRight}")
    expect(document.activeElement).toBe(step("Kick", 2))
    await user.keyboard("{ArrowLeft}")
    expect(document.activeElement).toBe(step("Kick", 1))
    // Four drums down is the first note.
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}")
    expect(document.activeElement).toBe(step("B", 1))
  })
})
