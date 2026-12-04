import { describe, expect, test } from "vitest"

import { DRUMS } from "./drums"
import { NOTE_NAMES, ROWS } from "./rows"

describe("the rows", () => {
  test("are the drums, then an octave of notes", () => {
    expect(ROWS).toHaveLength(DRUMS.length + 12)
    expect(ROWS.slice(0, DRUMS.length).map((row) => row.id)).toEqual(
      DRUMS.map((drum) => drum.id)
    )
    expect(ROWS.slice(DRUMS.length).every((row) => row.kind === "note")).toBe(
      true
    )
  })

  test("there are four drums", () => {
    expect(DRUMS.map((drum) => drum.label)).toEqual([
      "Kick",
      "Snare",
      "Clap",
      "Closed hat",
    ])
  })

  test("list every note once, from the highest down", () => {
    const notes = ROWS.filter((row) => row.kind === "note")
    expect(notes.map((row) => row.label)).toEqual([...NOTE_NAMES].reverse())
    expect(notes.map((row) => row.semitone)).toEqual([
      11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0,
    ])
  })

  test("have names and ids nobody else has", () => {
    expect(new Set(ROWS.map((row) => row.label)).size).toBe(ROWS.length)
    expect(new Set(ROWS.map((row) => row.id)).size).toBe(ROWS.length)
    expect(new Set(ROWS.map((row) => row.label.toLowerCase())).size).toBe(
      ROWS.length
    )
  })
})
