import { bandLevels } from "./bands"
import { MAX_TEMPO, MIN_TEMPO, STEPS, type DrumId } from "./drums"
import { noteFrequency, type InstrumentId } from "./instruments"
import { ROWS, type Row } from "./rows"
import { stepKey } from "./step-key"

type Voice = (
  ctx: AudioContext,
  out: AudioNode,
  time: number,
  noise: AudioBuffer
) => void

// A note. `frequency` is already worked out for the instrument's register.
type NoteVoice = (
  ctx: AudioContext,
  out: AudioNode,
  time: number,
  frequency: number
) => void

type DrumEngineOptions = {
  getPattern: () => readonly string[]
  getTempo: () => number
  getInstrument: () => InstrumentId
  onStep: (step: number | null) => void
  // The audio was stopped from outside: the phone locked, the browser was
  // closed, a call came in. The engine has already stopped by the time this runs.
  onInterrupt?: () => void
  createContext?: () => AudioContext
}

const TICK_MS = 25
const SCHEDULE_AHEAD = 0.1
const START_DELAY = 0.05
// Safari "interrupted" is not in every lib typing, so compare as strings.
const STALLED = new Set<string>(["suspended", "interrupted", "closed"])
// Safari can report "running" after an interruption while the clock is dead.
// If the clock has not moved in this long, nothing is being played.
const CLOCK_CHECK_MS = 250

const stepDuration = (tempo: number) => {
  const bpm = Math.min(MAX_TEMPO, Math.max(MIN_TEMPO, tempo))
  return 60 / bpm / 4
}

function envelope(
  ctx: AudioContext,
  out: AudioNode,
  time: number,
  peak: number,
  decay: number
) {
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(peak, time)
  gain.gain.exponentialRampToValueAtTime(0.001, time + decay)
  gain.connect(out)
  return gain
}

function tone(
  ctx: AudioContext,
  out: AudioNode,
  time: number,
  options: {
    type: OscillatorType
    from: number
    to?: number
    sweep?: number
    decay: number
    peak: number
  }
) {
  const gain = envelope(ctx, out, time, options.peak, options.decay)
  const osc = ctx.createOscillator()
  osc.type = options.type
  osc.frequency.setValueAtTime(options.from, time)
  if (options.to !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(
      options.to,
      time + (options.sweep ?? options.decay)
    )
  }
  osc.connect(gain)
  osc.start(time)
  osc.stop(time + options.decay + 0.05)
}

function hiss(
  ctx: AudioContext,
  out: AudioNode,
  noise: AudioBuffer,
  time: number,
  options: {
    filter: BiquadFilterType
    frequency: number
    decay: number
    peak: number
  }
) {
  const gain = envelope(ctx, out, time, options.peak, options.decay)
  const filter = ctx.createBiquadFilter()
  filter.type = options.filter
  filter.frequency.setValueAtTime(options.frequency, time)
  filter.connect(gain)
  const source = ctx.createBufferSource()
  source.buffer = noise
  source.connect(filter)
  source.start(time)
  source.stop(time + options.decay + 0.05)
}

const voices: Record<DrumId, Voice> = {
  kick: (ctx, out, time) =>
    tone(ctx, out, time, {
      type: "sine",
      from: 160,
      to: 45,
      sweep: 0.12,
      decay: 0.45,
      peak: 1,
    }),
  snare: (ctx, out, time, noise) => {
    hiss(ctx, out, noise, time, {
      filter: "highpass",
      frequency: 1500,
      decay: 0.18,
      peak: 0.6,
    })
    tone(ctx, out, time, {
      type: "triangle",
      from: 190,
      to: 120,
      sweep: 0.08,
      decay: 0.12,
      peak: 0.5,
    })
  },
  clap: (ctx, out, time, noise) => {
    for (const offset of [0, 0.012, 0.026]) {
      hiss(ctx, out, noise, time + offset, {
        filter: "bandpass",
        frequency: 1500,
        decay: 0.02,
        peak: 0.5,
      })
    }
    hiss(ctx, out, noise, time + 0.04, {
      filter: "bandpass",
      frequency: 1500,
      decay: 0.18,
      peak: 0.5,
    })
  },
  "closed-hat": (ctx, out, time, noise) =>
    hiss(ctx, out, noise, time, {
      filter: "highpass",
      frequency: 8000,
      decay: 0.05,
      peak: 0.35,
    }),
}

// Rises from silence over `attack`, then dies away over `decay`.
function swell(
  ctx: AudioContext,
  out: AudioNode,
  time: number,
  options: { peak: number; attack: number; decay: number }
) {
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.001, time)
  gain.gain.linearRampToValueAtTime(options.peak, time + options.attack)
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    time + options.attack + options.decay
  )
  gain.connect(out)
  return gain
}

// One oscillator into `dest`, at its own level, until the sound has died away.
function partial(
  ctx: AudioContext,
  dest: AudioNode,
  time: number,
  options: {
    type: OscillatorType
    frequency: number
    length: number
    level?: number
  }
) {
  const osc = ctx.createOscillator()
  osc.type = options.type
  osc.frequency.setValueAtTime(options.frequency, time)
  if (options.level === undefined || options.level === 1) {
    osc.connect(dest)
  } else {
    const level = ctx.createGain()
    level.gain.setValueAtTime(options.level, time)
    level.connect(dest)
    osc.connect(level)
  }
  osc.start(time)
  osc.stop(time + options.length + 0.05)
}

const instruments: Record<InstrumentId, NoteVoice> = {
  // Soft and round, like an electric piano.
  keys: (ctx, out, time, frequency) => {
    const shape = { peak: 0.4, attack: 0.004, decay: 0.7 }
    const gain = swell(ctx, out, time, shape)
    const length = shape.attack + shape.decay
    partial(ctx, gain, time, { type: "triangle", frequency, length })
    partial(ctx, gain, time, {
      type: "sine",
      frequency: frequency * 2,
      length,
      level: 0.3,
    })
  },
  // A saw with the top taken off.
  bass: (ctx, out, time, frequency) => {
    const shape = { peak: 0.55, attack: 0.005, decay: 0.3 }
    const filter = ctx.createBiquadFilter()
    filter.type = "lowpass"
    filter.frequency.setValueAtTime(500, time)
    filter.connect(swell(ctx, out, time, shape))
    partial(ctx, filter, time, {
      type: "sawtooth",
      frequency,
      length: shape.attack + shape.decay,
    })
  },
  // Two squares a hair apart, so it shimmers.
  lead: (ctx, out, time, frequency) => {
    const shape = { peak: 0.3, attack: 0.006, decay: 0.25 }
    const filter = ctx.createBiquadFilter()
    filter.type = "lowpass"
    filter.frequency.setValueAtTime(2800, time)
    filter.connect(swell(ctx, out, time, shape))
    const length = shape.attack + shape.decay
    partial(ctx, filter, time, { type: "square", frequency, length })
    partial(ctx, filter, time, {
      type: "square",
      frequency: frequency * 1.005,
      length,
      level: 0.5,
    })
  },
  // A bright saw whose filter closes as it fades.
  pluck: (ctx, out, time, frequency) => {
    const shape = { peak: 0.4, attack: 0.002, decay: 0.35 }
    const filter = ctx.createBiquadFilter()
    filter.type = "lowpass"
    filter.frequency.setValueAtTime(5000, time)
    filter.frequency.exponentialRampToValueAtTime(500, time + 0.25)
    filter.connect(swell(ctx, out, time, shape))
    partial(ctx, filter, time, {
      type: "sawtooth",
      frequency,
      length: shape.attack + shape.decay,
    })
  },
  // A sine and two overtones that aren't whole multiples, which is what makes
  // it ring like metal.
  bell: (ctx, out, time, frequency) => {
    const shape = { peak: 0.2, attack: 0.002, decay: 1.4 }
    const gain = swell(ctx, out, time, shape)
    const length = shape.attack + shape.decay
    partial(ctx, gain, time, { type: "sine", frequency, length })
    partial(ctx, gain, time, {
      type: "sine",
      frequency: frequency * 2.76,
      length,
      level: 0.4,
    })
    partial(ctx, gain, time, {
      type: "sine",
      frequency: frequency * 5.4,
      length,
      level: 0.2,
    })
  },
}

function createNoise(ctx: AudioContext) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let index = 0; index < data.length; index++) {
    data[index] = Math.random() * 2 - 1
  }
  return buffer
}

class DrumEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private bus: GainNode | null = null
  private analyser: AnalyserNode | null = null
  private bins: Uint8Array<ArrayBuffer> | null = null
  private noise: AudioBuffer | null = null
  private timer: ReturnType<typeof setInterval> | null = null
  private frame: number | null = null
  private nextStep = 0
  private nextTime = 0
  private queue: { step: number; time: number }[] = []

  constructor(private readonly options: DrumEngineOptions) {}

  isRunning() {
    return this.timer !== null
  }

  async start() {
    if (this.isRunning()) {
      return
    }
    const ctx = this.context()
    await ctx.resume()
    // The browser can refuse to let audio run. Stay stopped, so nothing looks
    // like it is playing when it is not.
    if (this.isRunning() || STALLED.has(ctx.state)) {
      return
    }
    this.bus = ctx.createGain()
    this.bus.connect(this.master!)
    this.nextStep = 0
    this.nextTime = ctx.currentTime + START_DELAY
    this.queue = []
    this.tick()
    this.timer = setInterval(this.tick, TICK_MS)
    this.frame = requestAnimationFrame(this.draw)
  }

  stop() {
    if (this.timer !== null) {
      clearInterval(this.timer)
      this.timer = null
    }
    if (this.frame !== null) {
      cancelAnimationFrame(this.frame)
      this.frame = null
    }
    this.bus?.disconnect()
    this.bus = null
    this.queue = []
    this.options.onStep(null)
  }

  audition(row: number) {
    if (!Number.isInteger(row) || row < 0 || row >= ROWS.length) {
      return
    }
    const ctx = this.context()
    void ctx.resume()
    this.sound(ROWS[row], ctx, this.master!, ctx.currentTime)
  }

  // How loud the sound is right now, in `bands` bars from low to high pitch,
  // each 0 to 1. All zeros until something has been played.
  levels(bands: number) {
    if (!this.analyser || !this.ctx) {
      return Array.from({ length: Math.max(0, bands) }, () => 0)
    }
    this.bins ??= new Uint8Array(this.analyser.frequencyBinCount)
    this.analyser.getByteFrequencyData(this.bins)
    return bandLevels(this.bins, this.ctx.sampleRate, bands)
  }

  // Checks that a running beat can still be heard. Call it when the page comes
  // back. Stops the beat and reports it if the audio has stalled underneath it.
  sync = () => {
    const ctx = this.ctx
    if (!ctx || !this.isRunning()) {
      return
    }
    if (STALLED.has(ctx.state)) {
      this.interrupt()
      return
    }
    const before = ctx.currentTime
    setTimeout(() => {
      if (this.ctx === ctx && this.isRunning() && ctx.currentTime === before) {
        this.interrupt()
      }
    }, CLOCK_CHECK_MS)
  }

  private interrupt() {
    this.stop()
    this.options.onInterrupt?.()
  }

  dispose() {
    this.stop()
    this.ctx?.removeEventListener("statechange", this.sync)
    void this.ctx?.close()
    this.ctx = null
    this.master = null
    this.analyser = null
    this.bins = null
    this.noise = null
  }

  private context() {
    if (!this.ctx) {
      const ctx = this.options.createContext
        ? this.options.createContext()
        : new AudioContext()
      const compressor = ctx.createDynamicsCompressor()
      compressor.connect(ctx.destination)
      // A listening post. It hears what goes out but adds nothing to it.
      this.analyser = ctx.createAnalyser()
      this.analyser.fftSize = 2048
      this.analyser.smoothingTimeConstant = 0.6
      this.analyser.minDecibels = -85
      this.analyser.maxDecibels = -10
      compressor.connect(this.analyser)
      this.master = ctx.createGain()
      this.master.gain.value = 0.7
      this.master.connect(compressor)
      this.noise = createNoise(ctx)
      // Locking the phone or leaving the browser suspends the audio. Hear it.
      ctx.addEventListener("statechange", this.sync)
      this.ctx = ctx
    }
    return this.ctx
  }

  private tick = () => {
    const ctx = this.ctx
    if (!ctx || !this.bus) {
      return
    }
    while (this.nextTime < ctx.currentTime + SCHEDULE_AHEAD) {
      this.play(this.nextStep, this.nextTime)
      this.queue.push({ step: this.nextStep, time: this.nextTime })
      this.nextTime += stepDuration(this.options.getTempo())
      this.nextStep = (this.nextStep + 1) % STEPS
    }
  }

  private play(step: number, time: number) {
    const pattern = new Set(this.options.getPattern())
    ROWS.forEach((row, index) => {
      if (pattern.has(stepKey(index, step))) {
        this.sound(row, this.ctx!, this.bus!, time)
      }
    })
  }

  private sound(row: Row, ctx: AudioContext, out: AudioNode, time: number) {
    if (row.kind === "drum") {
      voices[row.id](ctx, out, time, this.noise!)
    } else {
      const instrument = this.options.getInstrument()
      instruments[instrument](
        ctx,
        out,
        time,
        noteFrequency(instrument, row.semitone)
      )
    }
  }

  private draw = () => {
    const ctx = this.ctx
    if (ctx) {
      let current: number | null = null
      let next = this.queue.at(0)
      while (next && next.time <= ctx.currentTime) {
        current = next.step
        this.queue.shift()
        next = this.queue.at(0)
      }
      if (current !== null) {
        this.options.onStep(current)
      }
    }
    this.frame = requestAnimationFrame(this.draw)
  }
}

export { DrumEngine, stepDuration, type DrumEngineOptions }
