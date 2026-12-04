import { MAX_TEMPO, MIN_TEMPO, STEPS } from "./drums"
import type { InstrumentId } from "./instruments"
import { ROWS, type RowId } from "./rows"
import { stepKey } from "./step-key"

type Preset = {
  id: string
  name: string
  tempo: number
  instrument: InstrumentId
  pattern: string[]
}

// One string per row, two bars of sixteenth notes: "x" is a hit, "." a rest.
// A "|" or a space is only there to help the eye and is ignored.
type Beat = Partial<Record<RowId, string>>

function fromBeat(
  id: string,
  name: string,
  tempo: number,
  instrument: InstrumentId,
  beat: Beat
): Preset {
  const pattern = ROWS.flatMap((row, index) => {
    const line = (beat[row.id] ?? "").replace(/[\s|]/g, "")
    if (line === "") return []
    if (line.length !== STEPS || /[^x.]/.test(line)) {
      throw new Error(`${name}: ${row.id} needs ${STEPS} steps of x or .`)
    }
    return [...line].flatMap((cell, col) =>
      cell === "x" ? [stepKey(index, col)] : []
    )
  })
  if (tempo < MIN_TEMPO || tempo > MAX_TEMPO) {
    throw new Error(`${name}: tempo ${tempo} is out of range`)
  }
  return { id, name, tempo, instrument, pattern }
}

// What the machine opens on, and what the first button loads, so the first
// thing you hear has drums and a melody. A short hook in two bars: G, D#, C,
// D# in the first, then A#, G, D#, C in the second.
const DEFAULT_PRESET = fromBeat("house", "House", 124, "keys", {
  kick: "x...x...x...x...|x...x...x...x...",
  clap: "....x.......x...|....x.......x...",
  "closed-hat": "..x...x...x...x.|..x...x...x...x.",
  G: "x...............|......x.........",
  "D#": "....x.......x...|..........x.....",
  C: "........x.......|.............x..",
  "A#": "................|..x.............",
})

const PRESETS: Preset[] = [
  DEFAULT_PRESET,
  // Two chords, one a bar: F minor seventh, then C minor.
  fromBeat("boom-bap", "Boom bap", 90, "keys", {
    kick: "x.....x...x.....|x.....x.x.......",
    snare: "....x.......x...|....x.......x...",
    "closed-hat": "x.x.x.x.x.x.x.x.|x.x.x.x.x.x.x.xx",
    C: "x.........x.....|x.........x.....",
    "D#": "x.........x.....|x.........x.....",
    F: "x.........x.....|................",
    "G#": "x.........x.....|................",
    G: "................|x.........x.....",
    "A#": "................|x.........x.....",
  }),
  fromBeat("trap", "Trap", 140, "bell", {
    kick: "x.......x.x.....|x.....x.....x...",
    snare: "........x.......|........x.......",
    "closed-hat": "x.x.x.x.x.x.xxxx|x.x.x.x.x.xxx.x.",
    C: "......x.........|......x.........",
    "D#": "...x....x.......|...x....x.......",
    G: "x...............|x......x........",
    "A#": "..............x.|................",
  }),
  fromBeat("breakbeat", "Breakbeat", 135, "lead", {
    kick: "x.x.......x.....|x.x.......xx....",
    snare: "....x..x.x..x...|....x..x.x..x.x.",
    "closed-hat": "x.x.x.x.x.x.x.x.|x.x.x.x.x.x.....",
    C: "x.x.....x.......|x.x.....x.......",
    "D#": "......x.........|......x.........",
    G: "..........x.x...|..........x.x...",
  }),
  fromBeat("dembow", "Dembow", 95, "pluck", {
    kick: "x...x...x...x...|x...x...x...x...",
    snare: "...x..x....x..x.|...x..x....x..x.",
    "closed-hat": "x.x.x.x.x.x.x.x.|x.x.x.x.x.x.x.x.",
    C: "x.....x.x.......|x.....x.x.......",
    G: "......x.....x...|......x.....x...",
    "A#": "..........x.....|..........x.....",
  }),
  fromBeat("funk", "Funk", 108, "bass", {
    kick: "x.....x.x..x....|x..x..x...x..x..",
    snare: "....x..x....x...|....x..x....x..x",
    "closed-hat": "xxxxxxxxxxxxxx.x|xxxxxxxxxxxxxx.x",
    C: "x..x..x...x.....|x..x..x.........",
    "D#": "..........x.....|................",
    G: "............x...|..........x.....",
    "A#": "................|..............x.",
  }),
]

export { DEFAULT_PRESET, PRESETS, type Preset }
