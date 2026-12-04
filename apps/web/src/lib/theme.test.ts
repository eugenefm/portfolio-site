import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

import { THEME_KEY, THEME_SCRIPT } from "./theme"

// A media query list the test can flip, like the system setting changing.
function stubSystem(initiallyDark: boolean) {
  const listeners = new Set<() => void>()
  const query = {
    matches: initiallyDark,
    addEventListener: (_: string, listener: () => void) =>
      listeners.add(listener),
  }
  vi.stubGlobal("matchMedia", () => query)
  return {
    set(dark: boolean) {
      query.matches = dark
      listeners.forEach((listener) => listener())
    },
  }
}

const runScript = () => new Function(THEME_SCRIPT)()
const isDark = () => document.documentElement.classList.contains("dark")

beforeEach(() => {
  localStorage.clear()
  document.documentElement.className = ""
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("the theme script", () => {
  test("follows a dark system when nothing is stored", () => {
    stubSystem(true)
    runScript()
    expect(isDark()).toBe(true)
  })

  test("follows a light system when nothing is stored", () => {
    stubSystem(false)
    runScript()
    expect(isDark()).toBe(false)
  })

  test("a stored choice beats the system, both ways", () => {
    stubSystem(false)
    localStorage.setItem(THEME_KEY, "dark")
    runScript()
    expect(isDark()).toBe(true)

    document.documentElement.className = ""
    stubSystem(true)
    localStorage.setItem(THEME_KEY, "light")
    runScript()
    expect(isDark()).toBe(false)
  })

  test("keeps following the system live while nothing is stored", () => {
    const system = stubSystem(false)
    runScript()

    system.set(true)
    expect(isDark()).toBe(true)
    system.set(false)
    expect(isDark()).toBe(false)
  })

  test("ignores the system once a choice is stored", () => {
    const system = stubSystem(false)
    localStorage.setItem(THEME_KEY, "light")
    runScript()

    system.set(true)
    expect(isDark()).toBe(false)
  })

  test("does not throw when storage is blocked", () => {
    stubSystem(true)
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked")
    })
    expect(runScript).not.toThrow()
    expect(isDark()).toBe(true)
    vi.restoreAllMocks()
  })
})
