const DRUMS = [
  { id: "kick", label: "Kick" },
  { id: "snare", label: "Snare" },
  { id: "clap", label: "Clap" },
  { id: "closed-hat", label: "Closed hat" },
] as const

type DrumId = (typeof DRUMS)[number]["id"]

const STEPS = 32
const MIN_TEMPO = 60
const MAX_TEMPO = 200

export { DRUMS, MAX_TEMPO, MIN_TEMPO, STEPS, type DrumId }
