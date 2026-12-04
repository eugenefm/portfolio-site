import * as React from "react"

import { DrumEngine } from "./drum-engine"
import type { InstrumentId } from "./instruments"
import { DEFAULT_PRESET, type Preset } from "./presets"

function useDrumMachineState() {
  const [pattern, setPattern] = React.useState<string[]>(DEFAULT_PRESET.pattern)
  const [tempo, setTempo] = React.useState(DEFAULT_PRESET.tempo)
  const [instrument, setInstrument] = React.useState<InstrumentId>(
    DEFAULT_PRESET.instrument
  )
  const [playing, setPlaying] = React.useState(false)
  const [playhead, setPlayhead] = React.useState<number | null>(null)

  const patternRef = React.useRef(pattern)
  const tempoRef = React.useRef(tempo)
  const instrumentRef = React.useRef(instrument)
  const engineRef = React.useRef<DrumEngine | null>(null)

  React.useEffect(() => {
    patternRef.current = pattern
    tempoRef.current = tempo
    instrumentRef.current = instrument
  })

  React.useEffect(
    () => () => {
      engineRef.current?.dispose()
      engineRef.current = null
    },
    []
  )

  const engine = React.useCallback(() => {
    engineRef.current ??= new DrumEngine({
      getPattern: () => patternRef.current,
      getTempo: () => tempoRef.current,
      getInstrument: () => instrumentRef.current,
      onStep: setPlayhead,
      // The phone took the audio away. Say so, rather than look like it plays.
      onInterrupt: () => setPlaying(false),
    })
    return engineRef.current
  }, [])

  // Closing the browser or locking the phone suspends the audio, and a page
  // that is restored afterwards still thinks it is playing. Check on return.
  React.useEffect(() => {
    const check = () => engineRef.current?.sync()
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        check()
      }
    }
    document.addEventListener("visibilitychange", onVisibility)
    window.addEventListener("pageshow", check)
    return () => {
      document.removeEventListener("visibilitychange", onVisibility)
      window.removeEventListener("pageshow", check)
    }
  }, [])

  const play = React.useCallback(async () => {
    await engine().start()
    // The browser may have refused to run the audio, so ask the engine.
    setPlaying(engine().isRunning())
  }, [engine])

  const stop = React.useCallback(() => {
    engine().stop()
    setPlaying(false)
  }, [engine])

  const audition = React.useCallback(
    (row: number) => {
      if (!engineRef.current?.isRunning()) {
        engine().audition(row)
      }
    },
    [engine]
  )

  const levels = React.useCallback(
    (bands: number) =>
      engineRef.current?.levels(bands) ??
      Array.from({ length: bands }, () => 0),
    []
  )

  const clear = React.useCallback(() => setPattern([]), [])

  // Swaps the beat, tempo and instrument. If it is playing, it carries on with them.
  const loadPreset = React.useCallback((preset: Preset) => {
    setPattern(preset.pattern)
    setTempo(preset.tempo)
    setInstrument(preset.instrument)
  }, [])

  return {
    pattern,
    setPattern,
    tempo,
    setTempo,
    instrument,
    setInstrument,
    playing,
    playhead,
    play,
    stop,
    audition,
    levels,
    clear,
    loadPreset,
  }
}

type DrumMachineState = ReturnType<typeof useDrumMachineState>

const DrumMachineContext = React.createContext<DrumMachineState | null>(null)

function DrumMachineProvider({ children }: { children: React.ReactNode }) {
  const machine = useDrumMachineState()
  return React.createElement(
    DrumMachineContext.Provider,
    { value: machine },
    children
  )
}

function useDrumMachine(): DrumMachineState {
  const shared = React.useContext(DrumMachineContext)
  const local = useDrumMachineState()
  return shared ?? local
}

export { DrumMachineProvider, useDrumMachine }
