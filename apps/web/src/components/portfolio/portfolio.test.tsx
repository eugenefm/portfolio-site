import type * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test, vi } from "vitest"

import { EXPERTISE, PROJECTS } from "./data"
import { LOGOS } from "./logo-wall"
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
        name: "Recent projects",
      })
    ).toBeTruthy()
    expect(screen.getByRole("heading", { name: "Get in touch" })).toBeTruthy()
  })

  test("lists the expertise and 3 projects", () => {
    render(<Portfolio />)

    const expertiseList = screen.getByRole("list", { name: "Expertise" })
    expect(expertiseList.querySelectorAll("li")).toHaveLength(EXPERTISE.length)

    expect(PROJECTS.map((project) => project.title)).toEqual([
      "DealMaker",
      "VTS",
      "TELUS Digital",
    ])

    const logoList = screen.getByRole("list", {
      name: "Client and employer logos",
    })
    expect(logoList.querySelectorAll("li")).toHaveLength(LOGOS.length)
    expect(logoList.querySelectorAll("svg")).toHaveLength(LOGOS.length)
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
