// On a phone the machine is three screens, one at a time. From the md
// breakpoint up, everything is on one page.
type ScreenId = "controls" | "notes" | "drums"

type Screen = {
  id: ScreenId
  label: string
  // The rows a grid screen shows. The controls screen has none.
  kind?: "drum" | "note"
}

const SCREENS: readonly Screen[] = [
  { id: "controls", label: "Controls" },
  { id: "notes", label: "Notes", kind: "note" },
  { id: "drums", label: "Drums", kind: "drum" },
]

// The same width Tailwind's `md:` starts at, less a hair so the two never both
// match.
const COMPACT_QUERY = "(max-width: 47.99rem)"

export { COMPACT_QUERY, SCREENS, type Screen, type ScreenId }
