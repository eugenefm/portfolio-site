import type * as React from "react"

import { Kbd } from "@workspace/ui/components/kbd"
import { Led } from "@workspace/ui/components/led"
import { cn } from "@workspace/ui/lib/utils"

import { ColorPair } from "./color-pair"

function Section({
  title,
  lede,
  children,
}: {
  title: string
  lede?: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="type-title">{title}</h2>
        {lede ? (
          <p className="max-w-2xl text-sm text-muted-foreground">{lede}</p>
        ) : null}
      </div>
      {children}
    </section>
  )
}

const ROLES = [
  {
    name: "Page, plate and menus",
    bg: "background",
    fg: "foreground",
    note: "card and popover are the same color.",
  },
  { name: "Orange key", bg: "primary", fg: "primary-foreground" },
  { name: "Light key", bg: "secondary", fg: "secondary-foreground" },
  { name: "Quiet surface", bg: "muted", fg: "muted-foreground" },
  { name: "Hover and highlight", bg: "accent", fg: "accent-foreground" },
  { name: "Error text on page", bg: "background", fg: "destructive" },
  { name: "Black glass", bg: "display", fg: "display-foreground" },
  {
    name: "Black on pure orange",
    bg: "signal",
    fg: "display",
    note: "Pure orange carries black, never white.",
  },
] as const

const SWATCHES = [
  ["background", "bg-background"],
  ["secondary", "bg-secondary"],
  ["muted", "bg-muted"],
  ["accent", "bg-accent"],
  ["border", "bg-border"],
  ["input", "bg-input"],
  ["foreground", "bg-foreground"],
  ["primary", "bg-primary"],
  ["signal", "bg-signal"],
  ["display", "bg-display"],
  ["display-dim", "bg-display-dim"],
  ["chart-2", "bg-chart-2"],
  ["chart-3", "bg-chart-3"],
] as const

function Color() {
  return (
    <Section
      title="Color"
      lede="One off-white for the page and everything on it, near-black keys, one orange. Each role is a surface with its text; the number is the measured contrast."
    >
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {ROLES.map((role) => (
          <ColorPair
            key={role.name}
            name={role.name}
            background={role.bg}
            foreground={role.fg}
            note={"note" in role ? role.note : undefined}
          />
        ))}
      </div>
      <div className="grid grid-cols-4 gap-3 sm:grid-cols-7">
        {SWATCHES.map(([name, className]) => (
          <div key={name} className="flex flex-col gap-1.5">
            <div className={cn("h-10 rounded-lg border", className)} />
            <span className="type-micro text-muted-foreground">{name}</span>
          </div>
        ))}
      </div>
    </Section>
  )
}

const TYPE = [
  {
    token: "type-display",
    spec: "Wide 125 · 400 · 28–44px · −0.01em",
    use: "Page and panel titles",
    className: "type-display",
    sample: "Drum machine",
  },
  {
    token: "type-title",
    spec: "Wide 112 · 500 · 18px",
    use: "Section and card titles",
    className: "type-title",
    sample: "Pattern settings",
  },
  {
    token: "body",
    spec: "Normal 100 · 400 · 14–16px",
    use: "Running text",
    className: "text-sm",
    sample:
      "Press a square to turn it on. The loop picks it up on the next pass.",
  },
  {
    token: "type-label",
    spec: "106 · 500 · 11px · +0.08em · caps",
    use: "Field labels, row names, buttons",
    className: "type-label",
    sample: "Closed hat",
  },
  {
    token: "type-micro",
    spec: "100 · 500 · 10px · +0.1em · caps",
    use: "Captions under keys, badges",
    className: "type-micro",
    sample: "Level · Pitch · Time",
  },
  {
    token: "type-readout",
    spec: "110 · 500 · tabular figures",
    use: "Numbers that change",
    className: "type-readout text-lg",
    sample: "120.0 BPM",
  },
] as const

function Typography() {
  return (
    <Section
      title="Type"
      lede="One family, Archivo, used at two widths. Wide for titles, a little wide for the capitals that label things."
    >
      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full min-w-[40rem] text-left">
          <thead>
            <tr className="border-b">
              {["Token", "Spec", "Use", "Specimen"].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="p-3 type-micro font-medium text-muted-foreground"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TYPE.map((row) => (
              <tr key={row.token} className="border-b last:border-b-0">
                <th scope="row" className="p-3 align-middle type-label">
                  {row.token}
                </th>
                <td className="p-3 align-middle text-xs text-muted-foreground">
                  {row.spec}
                </td>
                <td className="p-3 align-middle text-xs text-muted-foreground">
                  {row.use}
                </td>
                <td className="max-w-80 truncate p-3 align-middle">
                  <span className={row.className}>{row.sample}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  )
}

const RADII = [
  { token: "sm", value: "2px", use: "Chips, steps", className: "rounded-sm" },
  {
    token: "md",
    value: "3px",
    use: "Badges, tab triggers",
    className: "rounded-md",
  },
  {
    token: "lg",
    value: "4px",
    use: "Buttons, inputs, tabs",
    className: "rounded-lg",
  },
  {
    token: "xl",
    value: "6px",
    use: "Plates, cards, popovers",
    className: "rounded-xl",
  },
  {
    token: "full",
    value: "50%",
    use: "LEDs and knobs only",
    className: "rounded-full",
  },
] as const

function Shape() {
  return (
    <Section
      title="Shape"
      lede="Corners stay small. Only things that are round on a real device are round here, and there is no shadow on a resting surface."
    >
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {RADII.map((radius) => (
          <div key={radius.token} className="flex flex-col gap-2">
            <div
              className={cn(
                "grid size-20 place-items-center border bg-card",
                radius.className
              )}
            >
              {radius.token === "full" ? <Led on size="lg" /> : null}
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="type-label">
                {radius.token} · {radius.value}
              </span>
              <span className="text-xs text-muted-foreground">
                {radius.use}
              </span>
            </div>
          </div>
        ))}
      </div>
      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        Hairlines separate; <Kbd>border</Kbd> is the only elevation a resting
        surface gets. Menus and dialogs add one soft shadow.
      </p>
    </Section>
  )
}

export { Color, Section, Shape, Typography }
