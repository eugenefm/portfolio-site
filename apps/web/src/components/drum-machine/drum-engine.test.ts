import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

import { DrumEngine, stepDuration } from "./drum-engine"
import { STEPS } from "./drums"
import { INSTRUMENTS, noteFrequency, type InstrumentId } from "./instruments"
import { ROWS } from "./rows"
import { stepKey } from "./step-key"

type Start = {
  kind: "osc" | "noise"
  type?: string
  frequency?: number
  time: number
}

type FakeAnalyser = {
  connect: ReturnType<typeof vi.fn>
  disconnect: ReturnType<typeof vi.fn>
  fftSize: number
  smoothingTimeConstant: number
  minDecibels: number
  maxDecibels: number
  frequencyBinCount: number
  getByteFrequencyData: ReturnType<typeof vi.fn>
}

function createFakeContext() {
  const starts: Start[] = []
  const param = () => ({
    value: 0,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  })
  const node = () => ({ connect: vi.fn(), disconnect: vi.fn() })
  const buses: ReturnType<typeof node>[] = []
  const analysers: FakeAnalyser[] = []
  // What the analyser hears: one byte per bin, set by the test.
  let heard: Uint8Array = new Uint8Array(0)
  const listeners: (() => void)[] = []
  const raw = {
    currentTime: 0,
    sampleRate: 8000,
    state: "running" as string,
    destination: node(),
    resume: vi.fn(async () => {}),
    close: vi.fn(async () => {}),
    addEventListener: vi.fn((_type: string, listener: () => void) => {
      listeners.push(listener)
    }),
    removeEventListener: vi.fn((_type: string, listener: () => void) => {
      listeners.splice(listeners.indexOf(listener), 1)
    }),
    createDynamicsCompressor: node,
    createAnalyser: () => {
      const analyser: FakeAnalyser = {
        ...node(),
        fftSize: 0,
        smoothingTimeConstant: 0,
        minDecibels: 0,
        maxDecibels: 0,
        frequencyBinCount: 1024,
        getByteFrequencyData: vi.fn((bins: Uint8Array) => bins.set(heard)),
      }
      analysers.push(analyser)
      return analyser
    },
    createGain: () => {
      const gain = { ...node(), gain: param() }
      buses.push(gain)
      return gain
    },
    createBiquadFilter: () => ({ ...node(), type: "", frequency: param() }),
    createOscillator: () => {
      let frequency: number | undefined
      const osc = {
        ...node(),
        type: "sine",
        frequency: {
          ...param(),
          setValueAtTime: (value: number) => {
            frequency ??= value
          },
        },
        start: (time: number) =>
          starts.push({ kind: "osc", type: osc.type, frequency, time }),
        stop: vi.fn(),
      }
      return osc
    },
    createBufferSource: () => ({
      ...node(),
      buffer: null,
      start: (time: number) => starts.push({ kind: "noise", time }),
      stop: vi.fn(),
    }),
    createBuffer: (_channels: number, length: number) => ({
      getChannelData: () => new Float32Array(length),
    }),
  }
  return {
    ctx: raw as unknown as AudioContext,
    raw,
    starts,
    buses,
    analysers,
    hear: (bins: Uint8Array) => {
      heard = bins
    },
    // The browser changing the audio's state, as it does when a phone locks.
    changeState: (state: string) => {
      raw.state = state
      for (const listener of [...listeners]) {
        listener()
      }
    },
    listeners,
  }
}

function setup(
  options: {
    pattern?: string[]
    tempo?: number
    instrument?: InstrumentId
  } = {}
) {
  const fake = createFakeContext()
  const state = {
    pattern: options.pattern ?? [],
    tempo: options.tempo ?? 120,
    instrument: options.instrument ?? "keys",
  }
  const steps: { step: number | null; at: number }[] = []
  const interrupts: number[] = []
  const engine = new DrumEngine({
    createContext: () => fake.ctx,
    getPattern: () => state.pattern,
    getTempo: () => state.tempo,
    getInstrument: () => state.instrument,
    onStep: (step) => steps.push({ step, at: fake.raw.currentTime }),
    onInterrupt: () => interrupts.push(fake.raw.currentTime),
  })
  const advance = (seconds: number) => {
    for (let elapsed = 0; elapsed < seconds - 1e-9; elapsed += 0.01) {
      fake.raw.currentTime += 0.01
      vi.advanceTimersByTime(10)
    }
  }
  return { ...fake, engine, state, steps, interrupts, advance }
}

const kicks = (starts: Start[]) =>
  starts.filter((start) => start.type === "sine").map((start) => start.time)
const hats = (starts: Start[]) =>
  starts.filter((start) => start.kind === "noise").map((start) => start.time)

beforeEach(() => {
  vi.useFakeTimers({
    toFake: [
      "setInterval",
      "clearInterval",
      "setTimeout",
      "clearTimeout",
      "requestAnimationFrame",
      "cancelAnimationFrame",
    ],
  })
})

afterEach(() => {
  vi.useRealTimers()
})

describe("stepDuration", () => {
  test("a step is a sixteenth note", () => {
    expect(stepDuration(120)).toBe(0.125)
    expect(stepDuration(60)).toBe(0.25)
  })

  test("tempo stays between 60 and 200", () => {
    expect(stepDuration(1000)).toBe(stepDuration(200))
    expect(stepDuration(10)).toBe(stepDuration(60))
  })
})

describe("DrumEngine", () => {
  test("levels are all zero until it has made a sound", () => {
    const run = setup()
    expect(run.engine.levels(4)).toEqual([0, 0, 0, 0])
    expect(run.analysers).toHaveLength(0)
  })

  test("levels read the analyser, once the audio is up", async () => {
    const run = setup()
    await run.engine.start()
    const [analyser] = run.analysers
    expect(analyser.fftSize).toBe(2048)

    const bins = new Uint8Array(analyser.fftSize / 2)
    run.hear(bins)
    expect(run.engine.levels(8)).toEqual(Array.from({ length: 8 }, () => 0))

    // 8000 Hz sample rate here, so each of the 1024 bins is 3.9 Hz wide.
    // Make the bass loud.
    bins.fill(255, 10, 40)
    const levels = run.engine.levels(8)
    expect(levels).toHaveLength(8)
    expect(levels[0]).toBe(1)
    expect(levels.at(-1)).toBe(0)
    run.engine.dispose()
  })

  test("the analyser only listens: it feeds nothing back", async () => {
    const run = setup()
    await run.engine.start()
    const [analyser] = run.analysers
    expect(analyser.connect).not.toHaveBeenCalled()
    run.engine.dispose()
    expect(run.engine.levels(3)).toEqual([0, 0, 0])
  })

  test("plays each enabled square at its step, in time", async () => {
    const run = setup({
      pattern: [stepKey(0, 0), stepKey(0, 2), stepKey(3, 1)],
    })
    await run.engine.start()
    run.advance(0.5)

    expect(kicks(run.starts)).toHaveLength(2)
    expect(kicks(run.starts)[0]).toBeCloseTo(0.05)
    expect(kicks(run.starts)[1]).toBeCloseTo(0.3)
    expect(hats(run.starts)).toHaveLength(1)
    expect(hats(run.starts)[0]).toBeCloseTo(0.175)
    run.engine.dispose()
  })

  test("plays nothing for squares that are off", async () => {
    const run = setup()
    await run.engine.start()
    run.advance(1)

    expect(run.starts).toEqual([])
    run.engine.dispose()
  })

  test("loops back to the first step after the last", async () => {
    const run = setup({ pattern: [stepKey(0, 0)] })
    await run.engine.start()
    run.advance(STEPS * 0.125 + 0.2)

    const times = kicks(run.starts)
    expect(times).toHaveLength(2)
    expect(times[1] - times[0]).toBeCloseTo(STEPS * 0.125)
    run.engine.dispose()
  })

  test("picks up squares toggled while it plays", async () => {
    const run = setup()
    await run.engine.start()
    run.advance(0.3)
    expect(kicks(run.starts)).toEqual([])

    run.state.pattern = [stepKey(0, 12)]
    run.advance(1.5)

    expect(kicks(run.starts)).toHaveLength(1)
    expect(kicks(run.starts)[0]).toBeCloseTo(0.05 + 12 * 0.125)
    run.engine.dispose()
  })

  test("follows tempo changes on the next step", async () => {
    const run = setup({
      pattern: Array.from({ length: STEPS }, (_, col) => stepKey(0, col)),
    })
    await run.engine.start()
    run.advance(1)
    run.state.tempo = 200
    run.advance(1)

    const times = kicks(run.starts)
    expect(times[2] - times[1]).toBeCloseTo(0.125)
    expect(times.at(-1)! - times.at(-2)!).toBeCloseTo(0.075)
    run.engine.dispose()
  })

  test("reports the playing step when the audio clock reaches it", async () => {
    const run = setup()
    await run.engine.start()
    run.advance(1)

    const played = run.steps.filter((entry) => entry.step !== null)
    expect(played.map((entry) => entry.step)).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
    for (const entry of played) {
      const due = 0.05 + entry.step! * 0.125
      expect(entry.at).toBeGreaterThanOrEqual(due - 1e-9)
      expect(entry.at - due).toBeLessThan(0.04)
    }
    run.engine.dispose()
  })

  test("stop silences it, clears the playhead and a restart begins at step one", async () => {
    const run = setup({ pattern: [stepKey(0, 0)] })
    await run.engine.start()
    run.advance(0.3)
    run.engine.stop()

    expect(run.engine.isRunning()).toBe(false)
    expect(run.steps.at(-1)?.step).toBeNull()
    expect(run.buses.some((bus) => bus.disconnect.mock.calls.length > 0)).toBe(
      true
    )
    const before = run.starts.length
    run.advance(1)
    expect(run.starts).toHaveLength(before)

    await run.engine.start()
    run.advance(0.3)
    expect(run.steps.filter((entry) => entry.step === 0)).toHaveLength(2)
    run.engine.dispose()
  })

  test("starting twice does not double the notes", async () => {
    const run = setup({ pattern: [stepKey(0, 0)] })
    await Promise.all([run.engine.start(), run.engine.start()])
    await run.engine.start()
    run.advance(0.3)

    expect(kicks(run.starts)).toHaveLength(1)
    run.engine.dispose()
  })

  test("audition plays one drum at once without starting the loop", () => {
    const run = setup()
    run.raw.currentTime = 2
    run.engine.audition(0)

    expect(kicks(run.starts)).toEqual([2])
    expect(run.engine.isRunning()).toBe(false)
    run.engine.audition(99)
    run.engine.audition(-1)
    expect(run.starts).toHaveLength(1)
    run.engine.dispose()
  })

  test("dispose closes the audio context", async () => {
    const run = setup()
    await run.engine.start()
    run.engine.dispose()

    expect(run.raw.close).toHaveBeenCalledOnce()
    expect(run.engine.isRunning()).toBe(false)
  })
})

describe("when the audio is taken away", () => {
  for (const state of ["suspended", "interrupted"]) {
    test(`stops and says so as soon as the browser reports it ${state}`, async () => {
      const run = setup({ pattern: [stepKey(0, 0)] })
      await run.engine.start()
      run.advance(0.3)
      expect(run.interrupts).toEqual([])

      run.changeState(state)

      expect(run.engine.isRunning()).toBe(false)
      expect(run.interrupts).toHaveLength(1)
      expect(run.steps.at(-1)?.step).toBeNull()
      const before = run.starts.length
      run.advance(1)
      expect(run.starts).toHaveLength(before)
      run.engine.dispose()
    })
  }

  test("a page restored with the audio already stalled stops when it checks", async () => {
    const run = setup()
    await run.engine.start()
    // Frozen with the page: no event ever arrived.
    run.raw.state = "suspended"

    run.engine.sync()

    expect(run.engine.isRunning()).toBe(false)
    expect(run.interrupts).toHaveLength(1)
    run.engine.dispose()
  })

  test("stops if it says running but the audio clock has stopped", async () => {
    const run = setup()
    await run.engine.start()
    run.advance(0.3)

    run.engine.sync()
    // Safari after an interruption: "running", but time goes nowhere.
    vi.advanceTimersByTime(300)

    expect(run.engine.isRunning()).toBe(false)
    expect(run.interrupts).toHaveLength(1)
    run.engine.dispose()
  })

  test("carries on when the audio is fine", async () => {
    const run = setup()
    await run.engine.start()
    run.advance(0.3)

    run.engine.sync()
    run.advance(0.3)

    expect(run.engine.isRunning()).toBe(true)
    expect(run.interrupts).toEqual([])
    run.engine.dispose()
  })

  test("checking a stopped engine does nothing", () => {
    const run = setup()
    run.engine.sync()
    vi.advanceTimersByTime(300)
    expect(run.interrupts).toEqual([])
  })

  test("does not start, or look like it is playing, when the browser will not run the audio", async () => {
    const run = setup({ pattern: [stepKey(0, 0)] })
    run.raw.resume.mockImplementationOnce(async () => {
      run.raw.state = "suspended"
    })

    await run.engine.start()
    run.advance(0.5)

    expect(run.engine.isRunning()).toBe(false)
    expect(run.starts).toEqual([])
    run.engine.dispose()
  })

  test("stops listening to the audio once disposed", async () => {
    const run = setup()
    await run.engine.start()
    expect(run.listeners).toHaveLength(1)

    run.engine.dispose()

    expect(run.listeners).toHaveLength(0)
  })
})

// The row for a note, by name. Rows are keyed by their place in the grid.
const noteRow = (name: string) =>
  ROWS.findIndex((row) => row.kind === "note" && row.id === name)
const oscillators = (starts: Start[]) =>
  starts.filter((start) => start.kind === "osc")
// The lowest pitch heard is the note itself. Overtones sit above it.
const pitch = (starts: Start[]) =>
  Math.min(...oscillators(starts).map((start) => start.frequency!))

describe("notes", () => {
  test("each instrument plays the note's pitch in its own register", () => {
    for (const instrument of INSTRUMENTS) {
      for (const [name, semitone] of [
        ["C", 0],
        ["F#", 6],
        ["B", 11],
      ] as const) {
        const run = setup({ instrument: instrument.id })
        run.engine.audition(noteRow(name))
        expect(pitch(run.starts), `${instrument.id} ${name}`).toBeCloseTo(
          instrument.root * 2 ** (semitone / 12)
        )
        run.engine.dispose()
      }
    }
  })

  test("the instruments sit in different registers, and a note is higher than the one below it", () => {
    const low = noteFrequency("bass", 0)
    const high = noteFrequency("lead", 0)
    expect(low).toBeLessThan(noteFrequency("keys", 0))
    expect(noteFrequency("keys", 0)).toBeLessThan(high)

    const rows = ROWS.map((row, index) => ({ row, index })).filter(
      ({ row }) => row.kind === "note"
    )
    const pitches = rows.map(({ index }) => {
      const run = setup()
      run.engine.audition(index)
      return pitch(run.starts)
    })
    // The grid lists notes from the highest down.
    expect([...pitches].sort((a, b) => b - a)).toEqual(pitches)
    expect(pitches).toHaveLength(12)
  })

  test("plays an enabled note at its step, in time", async () => {
    const run = setup({ pattern: [stepKey(noteRow("A"), 2)] })
    await run.engine.start()
    run.advance(0.5)

    const heard = oscillators(run.starts)
    expect(heard.length).toBeGreaterThan(0)
    for (const start of heard) {
      expect(start.time).toBeCloseTo(0.05 + 2 * 0.125)
    }
    expect(pitch(run.starts)).toBeCloseTo(noteFrequency("keys", 9))
    run.engine.dispose()
  })

  test("notes on the same step sound together, as a chord", async () => {
    const chord = ["C", "D#", "G"]
    const run = setup({
      instrument: "pluck",
      pattern: chord.map((name) => stepKey(noteRow(name), 0)),
    })
    await run.engine.start()
    run.advance(0.2)

    const fundamentals = new Set(
      oscillators(run.starts).map((start) => Math.round(start.frequency!))
    )
    for (const [name, semitone] of [
      ["C", 0],
      ["D#", 3],
      ["G", 7],
    ] as const) {
      expect(fundamentals, name).toContain(
        Math.round(noteFrequency("pluck", semitone))
      )
    }
    run.engine.dispose()
  })

  test("a note and a drum on the same step both sound", async () => {
    const run = setup({
      pattern: [stepKey(0, 0), stepKey(noteRow("C"), 0)],
    })
    await run.engine.start()
    run.advance(0.2)

    expect(kicks(run.starts).length).toBeGreaterThan(0)
    expect(
      oscillators(run.starts).some(
        (start) =>
          start.type === "triangle" &&
          Math.round(start.frequency!) === Math.round(noteFrequency("keys", 0))
      )
    ).toBe(true)
    run.engine.dispose()
  })

  test("the next note uses the instrument chosen while it plays", async () => {
    const run = setup({
      pattern: [stepKey(noteRow("C"), 0), stepKey(noteRow("C"), 8)],
    })
    await run.engine.start()
    run.advance(0.3)
    expect(pitch(run.starts)).toBeCloseTo(noteFrequency("keys", 0))

    run.state.instrument = "bass"
    run.advance(1)

    const later = run.starts.filter((start) => start.time > 0.5)
    expect(later.length).toBeGreaterThan(0)
    expect(pitch(later)).toBeCloseTo(noteFrequency("bass", 0))
    run.engine.dispose()
  })

  test("the instrument does not change how the drums sound", async () => {
    const heard = async (instrument: InstrumentId) => {
      const run = setup({ instrument, pattern: [stepKey(0, 0), stepKey(1, 0)] })
      await run.engine.start()
      run.advance(0.2)
      const result = run.starts.map((start) => [start.kind, start.type])
      run.engine.dispose()
      return result
    }
    expect(await heard("bell")).toEqual(await heard("bass"))
  })

  test("audition plays a note at once with the current instrument", () => {
    const run = setup({ instrument: "bell" })
    run.raw.currentTime = 3
    run.engine.audition(noteRow("E"))

    expect(oscillators(run.starts).length).toBeGreaterThan(0)
    for (const start of oscillators(run.starts)) {
      expect(start.time).toBe(3)
    }
    expect(pitch(run.starts)).toBeCloseTo(noteFrequency("bell", 4))
    expect(run.engine.isRunning()).toBe(false)

    const before = run.starts.length
    run.engine.audition(ROWS.length)
    expect(run.starts).toHaveLength(before)
    run.engine.dispose()
  })

  test("every instrument tells its oscillators when to stop", () => {
    for (const instrument of INSTRUMENTS) {
      const run = setup({ instrument: instrument.id })
      const stops: number[] = []
      const create = run.raw.createOscillator
      run.raw.createOscillator = () => {
        const osc = create()
        osc.stop = vi.fn((time: number) => {
          stops.push(time)
        })
        return osc
      }
      run.raw.currentTime = 1
      run.engine.audition(noteRow("C"))

      expect(stops.length, instrument.id).toBeGreaterThan(0)
      for (const time of stops) {
        expect(time, instrument.id).toBeGreaterThan(1)
        expect(time, instrument.id).toBeLessThan(3)
      }
      run.engine.dispose()
    }
  })
})
