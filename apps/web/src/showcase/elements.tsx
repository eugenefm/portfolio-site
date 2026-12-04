import type * as React from "react"

import { Button } from "@workspace/ui/components/button"
import { Equalizer } from "@workspace/ui/components/equalizer"
import { Grille } from "@workspace/ui/components/grille"
import { Kbd } from "@workspace/ui/components/kbd"
import { Led } from "@workspace/ui/components/led"
import {
  Legend,
  LegendBracket,
  LegendRail,
} from "@workspace/ui/components/legend"
import { Panel, PanelHeader, PanelTitle } from "@workspace/ui/components/panel"
import { PortStrip, PortStripItem } from "@workspace/ui/components/port-strip"
import {
  Display,
  SegmentDisplay,
} from "@workspace/ui/components/segment-display"

import { Section } from "./foundations"

function Specimen({
  name,
  use,
  className,
  children,
}: {
  name: string
  use: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-4">
      <div className="flex flex-col gap-0.5">
        <h3 className="type-label">{name}</h3>
        <p className="text-xs text-muted-foreground">{use}</p>
      </div>
      <div className={className ?? "flex flex-wrap items-center gap-4"}>
        {children}
      </div>
    </div>
  )
}

function Elements() {
  return (
    <Section
      title="Elements"
      lede="Small pieces of detail taken from the front of the device, rebuilt as flat web parts. Use them sparingly; one or two per screen is enough."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Specimen
          name="Panel"
          use="A region edged by a hairline, the same color as the page. Titles are wide and light."
          className="flex"
        >
          <Panel className="w-full p-6">
            <PanelHeader>
              <PanelTitle>Pattern</PanelTitle>
            </PanelHeader>
          </Panel>
        </Specimen>

        <Specimen
          name="Segment display"
          use="Seven bars per digit behind black glass. Light or orange. Put the value in text too."
        >
          <Display>
            <SegmentDisplay value={120} digits={3} />
          </Display>
          <Display>
            <SegmentDisplay value={7} digits={3} tone="signal" />
          </Display>
          <Display>
            <SegmentDisplay value={-12} digits={4} />
          </Display>
        </Specimen>

        <Specimen
          name="LED"
          use="A status light. Flat, no glow. Off is a faint dot."
        >
          <div className="flex items-center gap-1.5">
            {Array.from({ length: 12 }, (_, index) => (
              <Led key={index} on={index === 4} />
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Led on size="sm" />
            <Led on />
            <Led on size="lg" />
            <Led on tone="ink" size="lg" />
          </div>
        </Specimen>

        <Specimen
          name="Equalizer"
          use="Bars of lamps on the black glass, for a sound or any level that moves."
        >
          <Display className="h-28 w-72 items-stretch">
            <Equalizer
              levels={[
                0.9, 0.75, 0.6, 0.7, 0.45, 0.55, 0.35, 0.4, 0.25, 0.3, 0.15,
                0.2, 0.1, 0.05,
              ]}
            />
          </Display>
        </Specimen>

        <Specimen
          name="Legend and bracket"
          use="Tiny capitals under a key. A bracket, or a rail beside a stack, gives a group of keys one name."
        >
          <div className="flex items-start gap-6">
            <LegendBracket label="Time">
              <div className="flex gap-1.5">
                <Button variant="dark" size="icon">
                  <span className="type-label">7</span>
                </Button>
                <Button variant="dark" size="icon">
                  <span className="type-label">8</span>
                </Button>
              </div>
            </LegendBracket>
            <div className="flex flex-col items-center gap-1">
              <Button variant="secondary" size="icon">
                <span className="type-label">A</span>
              </Button>
              <Legend>Pitch</Legend>
            </div>
            <div className="flex gap-1">
              <LegendRail label="Notes" />
              <div className="flex flex-col gap-1.5">
                <Button variant="secondary" size="icon-sm" />
                <Button variant="secondary" size="icon-sm" />
                <Button variant="secondary" size="icon-sm" />
              </div>
            </div>
          </div>
        </Specimen>

        <Specimen
          name="Port strip"
          use="A segmented bar of labels. Also works as navigation."
          className="flex flex-col gap-2"
        >
          <PortStrip>
            <PortStripItem>Output</PortStripItem>
            <PortStripItem tone="signal">Input</PortStripItem>
            <PortStripItem tone="dark">Sync</PortStripItem>
            <PortStripItem tone="dark">MIDI</PortStripItem>
            <PortStripItem>USB</PortStripItem>
            <PortStripItem tone="dark" grow />
          </PortStrip>
        </Specimen>

        <Specimen
          name="Grille and chips"
          use="A plain dot pattern, and the small X / Y tags."
          className="flex items-center gap-4"
        >
          <Grille className="h-16 flex-1" />
          <div className="flex gap-1.5">
            <Kbd variant="signal">X</Kbd>
            <Kbd variant="dark">Y</Kbd>
            <Kbd>Z</Kbd>
          </div>
        </Specimen>
      </div>
    </Section>
  )
}

export { Elements }
