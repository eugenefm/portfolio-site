import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, test, vi } from "vitest"

import { DrumMachine } from "@/components/drum-machine/drum-machine"
import { DEFAULT_PRESET } from "@/components/drum-machine/presets"
import {
  DrumMachineProvider,
  useDrumMachine,
} from "@/components/drum-machine/use-drum-machine"

import { MiniPlayer } from "./mini-player"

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
      levels: ReturnType<typeof vi.fn>
      dispose: ReturnType<typeof vi.fn>
      isRunning: () => boolean
    }[]
)

vi.mock("@/components/drum-machine/drum-engine", () => ({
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
    levels = vi.fn((bands: number) => Array.from({ length: bands }, () => 0))
    dispose = vi.fn()
    isRunning = () => this.running

    constructor(options: Options) {
      this.options = options
      engines.push(this)
    }
  },
}))

beforeEach(() => {
  engines.length = 0
})

describe("the Eugene.FM mini player", () => {
  test("starts compact at the bottom right with Play and Eugene.FM", () => {
    render(<MiniPlayer />)

    const bar = screen.getByRole("complementary", { name: "Eugene.FM player" })
    expect(bar.className).toContain("fixed")
    expect(bar.className).toContain("right-4")
    expect(bar.className).toContain("bottom-4")
    expect(bar.className).not.toContain("left-4")
    // Stopped, it slides in from the right.
    expect(bar.className).toContain("animate-slide-in-bounce")
    expect(bar.className).not.toContain("animate-slide-in-up")
    expect(bar.className).toContain("motion-reduce:animate-none")
    expect(bar.textContent).toContain("Eugene.FM")
    expect(screen.getByRole("button", { name: "Play Eugene.FM" })).toBeTruthy()
    expect(screen.queryByRole("link", { name: "Make a beat" })).toBeNull()
    expect(bar.querySelector("[data-slot='equalizer']")).toBeNull()
  })

  test("plays the default preset, expands full width, and shows the mini equalizer and Make a beat link", async () => {
    const user = userEvent.setup()
    render(<MiniPlayer />)

    await user.click(screen.getByRole("button", { name: "Play Eugene.FM" }))

    const bar = screen.getByRole("complementary", { name: "Eugene.FM player" })
    expect(engines).toHaveLength(1)
    expect(engines[0].start).toHaveBeenCalledOnce()
    expect(engines[0].options.getPattern()).toEqual(DEFAULT_PRESET.pattern)
    expect(engines[0].options.getTempo()).toBe(DEFAULT_PRESET.tempo)
    expect(engines[0].options.getInstrument()).toBe(DEFAULT_PRESET.instrument)

    expect(bar.className).toContain("left-4")
    expect(bar.className).toContain("right-4")
    // Pressing play widens the bar. It does not slide up.
    expect(bar.className).not.toContain("animate-slide-in-up")
    expect(bar.className).not.toContain("animate-slide-in-bounce")
    expect(bar.querySelector("[data-slot='equalizer']")).toBeTruthy()
    // On a phone the bar runs edge to edge along the bottom, padded for safe areas.
    expect(bar.className).toContain("max-md:left-0")
    expect(bar.className).toContain("max-md:right-0")
    expect(bar.className).toContain("max-md:bottom-0")
    expect(bar.className).toContain("max-md:rounded-none")
    expect(bar.className).toContain("env(safe-area-inset-bottom)")
    expect(bar.className).toContain("env(safe-area-inset-left)")
    expect(bar.className).toContain("env(safe-area-inset-right)")
    // On a phone the bar is full width, so the name goes; the lamp stays.
    const label = screen.getByText("Eugene.FM")
    expect(label.className).toContain("max-md:hidden")
    expect(
      screen.getByRole("link", { name: "Make a beat" }).getAttribute("href")
    ).toBe("/fm")

    await user.click(screen.getByRole("button", { name: "Stop Eugene.FM" }))
    expect(engines[0].stop).toHaveBeenCalledOnce()
    expect(bar.className).not.toContain("left-4")
    expect(bar.className).toContain("animate-slide-in-bounce")
    expect(screen.queryByRole("link", { name: "Make a beat" })).toBeNull()
  })

  test("slides up from the bottom when it appears while a beat is already playing", async () => {
    const user = userEvent.setup()

    function Arrive() {
      const machine = useDrumMachine()
      const [show, setShow] = React.useState(false)

      return (
        <>
          <button
            type="button"
            onClick={() => {
              void machine.play().then(() => setShow(true))
            }}
          >
            Arrive
          </button>
          {show ? <MiniPlayer /> : null}
        </>
      )
    }

    render(
      <DrumMachineProvider>
        <Arrive />
      </DrumMachineProvider>
    )

    await user.click(screen.getByRole("button", { name: "Arrive" }))

    const bar = screen.getByRole("complementary", { name: "Eugene.FM player" })
    expect(bar.className).toContain("animate-slide-in-up")
    expect(bar.className).toContain("left-4")
    expect(bar.className).not.toContain("animate-slide-in-bounce")

    await user.click(screen.getByRole("button", { name: "Stop Eugene.FM" }))
    await user.click(screen.getByRole("button", { name: "Play Eugene.FM" }))
    expect(bar.className).not.toContain("animate-slide-in-up")
    expect(bar.className).toContain("left-4")
  })

  test("keeps playing across navigation into the full drum machine when wrapped in DrumMachineProvider", async () => {
    const user = userEvent.setup()

    const { rerender } = render(
      <DrumMachineProvider>
        <MiniPlayer />
      </DrumMachineProvider>
    )

    await user.click(screen.getByRole("button", { name: "Play Eugene.FM" }))
    expect(engines).toHaveLength(1)
    expect(engines[0].isRunning()).toBe(true)

    rerender(
      <DrumMachineProvider>
        <DrumMachine />
      </DrumMachineProvider>
    )

    expect(engines).toHaveLength(1)
    expect(engines[0].dispose).not.toHaveBeenCalled()
    expect(engines[0].isRunning()).toBe(true)
    expect(screen.getByRole("button", { name: "Stop" })).toBeTruthy()
  })
})
