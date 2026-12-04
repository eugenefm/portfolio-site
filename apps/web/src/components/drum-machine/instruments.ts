// What the note rows sound like. `root` is the frequency of C in the register
// the instrument plays in, so the rows only need to say which note.
const INSTRUMENTS = [
  { id: "keys", label: "Keys", root: 261.63 },
  { id: "bass", label: "Bass", root: 65.41 },
  { id: "lead", label: "Lead", root: 523.25 },
  { id: "pluck", label: "Pluck", root: 261.63 },
  { id: "bell", label: "Bell", root: 523.25 },
] as const

type InstrumentId = (typeof INSTRUMENTS)[number]["id"]

const isInstrumentId = (value: unknown): value is InstrumentId =>
  INSTRUMENTS.some((instrument) => instrument.id === value)

// Twelve equal steps to the octave, counted up from C.
function noteFrequency(instrument: InstrumentId, semitone: number) {
  const { root } = INSTRUMENTS.find((candidate) => candidate.id === instrument)!
  return root * 2 ** (semitone / 12)
}

export { INSTRUMENTS, isInstrumentId, noteFrequency, type InstrumentId }
