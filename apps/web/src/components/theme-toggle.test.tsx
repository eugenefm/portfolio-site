import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

import { THEME_KEY } from "@/lib/theme"

import { FloatingThemeToggle, ThemeToggle } from "./theme-toggle"

const pathname = vi.hoisted(() => ({ current: "/" }))

vi.mock("@tanstack/react-router", () => ({
  useRouterState: ({
    select,
  }: {
    select: (state: { location: { pathname: string } }) => string
  }) => select({ location: { pathname: pathname.current } }),
}))

const html = document.documentElement
const toggle = () => screen.getByRole("button", { name: "Dark mode" })

// The inline script in the document head sets the starting class. Do the same.
function start({ system, stored }: { system: boolean; stored?: string }) {
  vi.stubGlobal("matchMedia", () => ({ matches: system }))
  if (stored) {
    localStorage.setItem(THEME_KEY, stored)
  }
  html.classList.toggle("dark", stored ? stored === "dark" : system)
}

beforeEach(() => {
  localStorage.clear()
  html.className = ""
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("the dark mode toggle", () => {
  test("is a toggle button that reports whether dark is on", () => {
    start({ system: false })
    render(<ThemeToggle />)
    expect(toggle().getAttribute("aria-pressed")).toBe("false")
  })

  test("starts on when the page starts dark", () => {
    start({ system: true })
    render(<ThemeToggle />)
    expect(toggle().getAttribute("aria-pressed")).toBe("true")
  })

  test("turns dark on against a light system and remembers it", async () => {
    const user = userEvent.setup()
    start({ system: false })
    render(<ThemeToggle />)

    await user.click(toggle())
    expect(html.classList.contains("dark")).toBe(true)
    expect(localStorage.getItem(THEME_KEY)).toBe("dark")
    expect(toggle().getAttribute("aria-pressed")).toBe("true")
  })

  test("turns dark off against a dark system and remembers it", async () => {
    const user = userEvent.setup()
    start({ system: true })
    render(<ThemeToggle />)

    await user.click(toggle())
    expect(html.classList.contains("dark")).toBe(false)
    expect(localStorage.getItem(THEME_KEY)).toBe("light")
    expect(toggle().getAttribute("aria-pressed")).toBe("false")
  })

  test("choosing what the system says goes back to following the system", async () => {
    const user = userEvent.setup()
    start({ system: false })
    render(<ThemeToggle />)

    await user.click(toggle())
    expect(localStorage.getItem(THEME_KEY)).toBe("dark")
    await user.click(toggle())
    expect(html.classList.contains("dark")).toBe(false)
    expect(localStorage.getItem(THEME_KEY)).toBeNull()
  })

  test("follows the theme when something else changes it", async () => {
    start({ system: false })
    render(<ThemeToggle />)

    // The system flipping runs the head script, which only changes the class.
    await act(async () => html.classList.add("dark"))
    expect(toggle().getAttribute("aria-pressed")).toBe("true")
    await act(async () => html.classList.remove("dark"))
    expect(toggle().getAttribute("aria-pressed")).toBe("false")
  })

  test("still works for this visit when storage is blocked", async () => {
    const user = userEvent.setup()
    start({ system: false })
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked")
    })
    render(<ThemeToggle />)

    await user.click(toggle())
    expect(html.classList.contains("dark")).toBe(true)
    vi.restoreAllMocks()
  })

  test("works from the keyboard", async () => {
    const user = userEvent.setup()
    start({ system: false })
    render(<ThemeToggle />)

    await user.tab()
    expect(document.activeElement).toBe(toggle())
    await user.keyboard("{Enter}")
    expect(html.classList.contains("dark")).toBe(true)
    await user.keyboard(" ")
    expect(html.classList.contains("dark")).toBe(false)
  })
})

describe("the floating dark mode toggle", () => {
  beforeEach(() => {
    pathname.current = "/"
  })

  test("sits flush in the corner, the same square as the drum machine strip", () => {
    start({ system: false })
    render(<FloatingThemeToggle />)

    const button = toggle()
    expect(button.className).toContain("size-11")
    expect(button.className).toContain("px-0")
    const corner = button.parentElement!.parentElement!
    expect(corner.className).toContain("fixed")
    expect(corner.className).toContain("top-0")
    expect(corner.className).toContain("right-0")
    expect(corner.className).not.toContain("top-3")
    expect(corner.className).not.toContain("right-3")
  })

  test("stays off the drum machine, which has its own strip", () => {
    pathname.current = "/fm"
    start({ system: false })
    render(<FloatingThemeToggle />)
    expect(screen.queryByRole("button", { name: "Dark mode" })).toBeNull()
  })
})

describe("an agent", () => {
  test("can find the toggle by name and press it", async () => {
    const agent = createAgent()
    start({ system: false })
    render(<ThemeToggle />)

    const labels = agent.snapshot().map((entry) => entry.label)
    expect(labels).toContain("Dark mode")

    const on = await agent.act({
      steps: [{ ref: "Dark mode", action: "setPressed", args: [true] }],
    })
    expect(on.ok, on.error?.message).toBe(true)
    expect(html.classList.contains("dark")).toBe(true)
    expect(localStorage.getItem(THEME_KEY)).toBe("dark")

    const off = await agent.act({
      steps: [{ ref: "Dark mode", action: "setPressed", args: [false] }],
    })
    expect(off.ok, off.error?.message).toBe(true)
    expect(html.classList.contains("dark")).toBe(false)
  })
})
