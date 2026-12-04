import { describe, expect, test } from "vitest"

import { DRUMS, MAX_TEMPO, MIN_TEMPO, STEPS } from "./drums"
import { INSTRUMENTS } from "./instruments"
import { PRESETS } from "./presets"
import { ROWS } from "./rows"
import { rowOf, stepKey } from "./step-key"

const hits = (pattern: string[], rowId: string) => {
  const row = ROWS.findIndex((candidate) => candidate.id === rowId)
  return pattern
    .filter((key) => rowOf(key) === row)
    .map((key) => Number(key.split(":")[1]))
    .sort((a, b) => a - b)
}

describe("the presets", () => {
  test("there is a handful, each with its own name and id", () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(5)
    expect(new Set(PRESETS.map((preset) => preset.name)).size).toBe(
      PRESETS.length
    )
    expect(new Set(PRESETS.map((preset) => preset.id)).size).toBe(
      PRESETS.length
    )
  })

  test("every tempo is one the slider can show", () => {
    for (const preset of PRESETS) {
      expect(preset.tempo, preset.name).toBeGreaterThanOrEqual(MIN_TEMPO)
      expect(preset.tempo, preset.name).toBeLessThanOrEqual(MAX_TEMPO)
    }
  })

  test("every hit lands on a real square, once", () => {
    const squares = new Set(
      ROWS.flatMap((_row, row) =>
        Array.from({ length: STEPS }, (_step, col) => stepKey(row, col))
      )
    )
    for (const preset of PRESETS) {
      expect(preset.pattern.length, preset.name).toBeGreaterThan(0)
      expect(new Set(preset.pattern).size, preset.name).toBe(
        preset.pattern.length
      )
      for (const key of preset.pattern) {
        expect(squares.has(key), `${preset.name} ${key}`).toBe(true)
      }
    }
  })

  test("no two presets are the same beat", () => {
    const seen = PRESETS.map((preset) => [...preset.pattern].sort().join(","))
    expect(new Set(seen).size).toBe(PRESETS.length)
  })

  test("every one picks an instrument the selector offers", () => {
    const offered = INSTRUMENTS.map((instrument) => instrument.id)
    for (const preset of PRESETS) {
      expect(offered, preset.name).toContain(preset.instrument)
    }
  })

  test("every one has a note part as well as drums, only on real notes", () => {
    for (const preset of PRESETS) {
      const notes = preset.pattern.filter((key) => rowOf(key) >= DRUMS.length)
      const drums = preset.pattern.filter((key) => rowOf(key) < DRUMS.length)
      expect(notes.length, `${preset.name} notes`).toBeGreaterThan(0)
      expect(drums.length, `${preset.name} drums`).toBeGreaterThan(0)
    }
  })

  test("the presets show off different instruments", () => {
    expect(
      new Set(PRESETS.map((preset) => preset.instrument)).size
    ).toBeGreaterThanOrEqual(4)
  })

  test("every one has a kick, and a backbeat from a snare or clap", () => {
    for (const preset of PRESETS) {
      expect(hits(preset.pattern, "kick").length, preset.name).toBeGreaterThan(
        0
      )
      const backbeat =
        hits(preset.pattern, "snare").length +
        hits(preset.pattern, "clap").length
      expect(backbeat, preset.name).toBeGreaterThan(0)
    }
  })

  test("the beats are what their names say", () => {
    const byId = Object.fromEntries(PRESETS.map((p) => [p.id, p.pattern]))

    // House: a kick on every beat, in both bars.
    expect(hits(byId["house"], "kick")).toEqual(
      Array.from({ length: 8 }, (_, beat) => beat * 4)
    )
    // House: a melody hook, not a chord. Each note plays its own hits.
    expect(hits(byId["house"], "G")).toEqual([0, 22])
    expect(hits(byId["house"], "D#")).toEqual([4, 12, 26])
    expect(hits(byId["house"], "C")).toEqual([8, 29])
    expect(hits(byId["house"], "A#")).toEqual([18])
    // Boom bap: F minor in the first bar, C minor in the second.
    const boomBap = byId["boom-bap"]
    expect(hits(boomBap, "F")).toEqual([0, 10])
    expect(hits(boomBap, "G")).toEqual([16, 26])
    // Trap: snare only on the third beat of each bar, so it feels half as fast.
    expect(hits(byId["trap"], "snare")).toEqual([8, 24])
    // Dembow: the snare pattern is the same in both bars.
    const dembow = hits(byId["dembow"], "snare")
    expect(dembow.slice(0, 4)).toEqual([3, 6, 11, 14])
    expect(dembow.slice(4)).toEqual([19, 22, 27, 30])
  })
})
