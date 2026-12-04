import { DRUMS, type DrumId } from "./drums"

// One octave, every note. Which octave you hear is up to the instrument.
const NOTE_NAMES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
] as const

type NoteName = (typeof NOTE_NAMES)[number]

type Row =
  | { kind: "drum"; id: DrumId; label: string }
  | { kind: "note"; id: NoteName; label: NoteName; semitone: number }

type RowId = Row["id"]

// The drums first, then the notes with the highest on top, like a piano roll.
// A square's key is its row's index in this list and its step.
const ROWS: readonly Row[] = [
  ...DRUMS.map((drum) => ({
    kind: "drum" as const,
    id: drum.id,
    label: drum.label,
  })),
  ...NOTE_NAMES.map((name, semitone) => ({
    kind: "note" as const,
    id: name,
    label: name,
    semitone,
  })).reverse(),
]

export { NOTE_NAMES, ROWS, type NoteName, type Row, type RowId }
