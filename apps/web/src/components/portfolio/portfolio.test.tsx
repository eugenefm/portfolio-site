import type * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test, vi } from "vitest"

import { EDUCATION, EXPERIENCE, PROJECTS, TOOLKIT } from "./data"
import { Portfolio } from "./portfolio"

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    children,
    ...props
  }: React.ComponentProps<"a"> & { to: string }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}))

describe("the portfolio page", () => {
  test("renders the condensed hero/about section and main sections without a navbar", () => {
    render(<Portfolio />)

    expect(screen.queryByRole("navigation")).toBeNull()

    expect(
      screen.getByRole("heading", { level: 1, name: "Eugene Michasiw" })
    ).toBeTruthy()
    expect(screen.getByText(/Frontend isn't dead\./)).toBeTruthy()

    expect(
      screen.getByRole("heading", {
        name: "Here are some of my recent projects.",
      })
    ).toBeTruthy()
    expect(
      screen.getByRole("heading", {
        name: "What I've done and where I did it.",
      })
    ).toBeTruthy()
    expect(
      screen.getByRole("heading", { name: "Get in touch with me." })
    ).toBeTruthy()
  })

  test("lists the toolkit, 3 projects, experience, and education entries", () => {
    render(<Portfolio />)

    const toolkitList = screen.getByRole("list", { name: "My Toolkit" })
    expect(toolkitList.querySelectorAll("li")).toHaveLength(TOOLKIT.length)

    expect(PROJECTS.map((project) => project.title)).toEqual([
      "Frontend Modernization",
      "VTS",
      "TELUS Digital",
    ])

    for (const job of EXPERIENCE) {
      expect(
        screen.getByRole("heading", { level: 4, name: job.company })
      ).toBeTruthy()
    }

    for (const school of EDUCATION) {
      expect(screen.getByText(school.school)).toBeTruthy()
    }
  })

  test("expands and collapses project details on click", async () => {
    const user = userEvent.setup()
    render(<Portfolio />)

    const buttons = screen.getAllByRole("button", { name: "More Details" })
    expect(buttons).toHaveLength(PROJECTS.length)
    expect(buttons[0].getAttribute("aria-expanded")).toBe("false")
    expect(screen.queryByText(/generative UI/)).toBeNull()

    await user.click(buttons[0])
    expect(buttons[0].getAttribute("aria-expanded")).toBe("true")
    expect(screen.getByText(/generative UI/)).toBeTruthy()

    await user.click(buttons[1])
    expect(
      screen
        .getByRole("link", { name: "Documentation Website" })
        .getAttribute("href")
    ).toBe("https://terra.vts.com/")

    await user.click(screen.getAllByRole("button", { name: "Less Details" })[0])
    expect(screen.queryByText(/generative UI/)).toBeNull()
  })

  test("wires the contact form to Formspree with all fields", () => {
    render(<Portfolio />)

    const name = screen.getByLabelText("Your name")
    const email = screen.getByLabelText("Your email")
    const message = screen.getByLabelText("Your Message")
    const form = name.closest("form")

    expect(form?.getAttribute("action")).toBe(
      "https://formspree.io/eugene@michasiw.com"
    )
    expect(form?.getAttribute("method")).toBe("POST")
    expect(name.getAttribute("name")).toBe("name")
    expect(email.getAttribute("name")).toBe("_replyto")
    expect(message.getAttribute("name")).toBe("message")
    expect(screen.getByRole("button", { name: "Submit" })).toBeTruthy()
  })
})
