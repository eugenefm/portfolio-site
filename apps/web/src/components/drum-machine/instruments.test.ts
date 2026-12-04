import { describe, expect, test } from "vitest"

import { INSTRUMENTS, isInstrumentId, noteFrequency } from "./instruments"

describe("the instruments", () => {
  test("are named, each once", () => {
    expect(INSTRUMENTS.length).toBeGreaterThanOrEqual(4)
    expect(new Set(INSTRUMENTS.map((i) => i.id)).size).toBe(INSTRUMENTS.length)
    expect(new Set(INSTRUMENTS.map((i) => i.label)).size).toBe(
      INSTRUMENTS.length
    )
  })

  test("only real ones pass the check", () => {
    expect(isInstrumentId("bass")).toBe(true)
    for (const bad of ["Bass", "", "kick", null, undefined, 3]) {
      expect(isInstrumentId(bad), String(bad)).toBe(false)
    }
  })
})

describe("noteFrequency", () => {
  test("C is the instrument's root", () => {
    for (const instrument of INSTRUMENTS) {
      expect(noteFrequency(instrument.id, 0)).toBe(instrument.root)
    }
  })

  test("twelve semitones is an octave, which doubles the pitch", () => {
    for (const instrument of INSTRUMENTS) {
      expect(noteFrequency(instrument.id, 12)).toBeCloseTo(
        noteFrequency(instrument.id, 0) * 2
      )
    }
  })

  test("a fifth is seven semitones up, about one and a half times", () => {
    expect(noteFrequency("keys", 7) / noteFrequency("keys", 0)).toBeCloseTo(
      1.4983,
      3
    )
  })

  test("A in the keys register is concert pitch", () => {
    expect(noteFrequency("keys", 9)).toBeCloseTo(440, 1)
  })
})
