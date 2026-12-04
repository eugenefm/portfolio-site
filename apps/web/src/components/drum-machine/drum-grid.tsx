"use client"

import * as React from "react"
import type { ChangeDetails } from "@ui-sdk/core"

import { Led } from "@workspace/ui/components/led"
import { Legend, LegendRail } from "@workspace/ui/components/legend"
import { cn } from "@workspace/ui/lib/utils"

import { STEPS } from "./drums"
import {
  StepGrid,
  StepGridCell,
  StepGridHeader,
  StepGridRow,
  StepGridStep,
} from "./step-grid-react"
import { ROWS } from "./rows"
import { SCREENS, type ScreenId } from "./screens"
import { stepKey } from "./step-key"

const ROW_LABELS = ROWS.map((row) => row.label)

// Rows are named once, by section, instead of one by one.
const SECTIONS = [
  { label: "Drums", kind: "drum" },
  { label: "Notes", kind: "note" },
] as const

// A wider gap every four steps, so a bar reads as four beats. Wide screens run
// the steps across. A phone turns the grid so they run down, and the gap with
// it, to fit a tall screen.
const cellClass = (col: number) =>
  cn(
    "min-w-6 flex-1 max-md:size-(--cell) max-md:min-w-0 max-md:flex-none",
    col > 0 && col % 4 === 0 && "ml-2 max-md:mt-2 max-md:ml-0"
  )

type DrumGridProps = {
  value: string[]
  onValueChange: (
    value: string[],
    details: ChangeDetails<"item-press" | "imperative">
  ) => void
  playhead: number | null
  // Which screen a phone is on. Below the md breakpoint only that screen's
  // section shows. Leave it out to show everything.
  screen?: ScreenId
  // Whether the page is on that phone layout. The keyboard then skips rows that
  // are not showing, so focus can't land on one it can't see.
  compact?: boolean
}

const kindOf = (screen: ScreenId) =>
  SCREENS.find((candidate) => candidate.id === screen)?.kind

// Off: a light key, a shade darker on alternate beats. On: black. Playing: orange.
const STEP_CLASS =
  "block aspect-square w-full rounded-sm border border-foreground/20 bg-secondary outline-none select-none data-[pressed]:border-foreground data-[pressed]:bg-foreground data-[playing]:border-primary data-[playing]:bg-primary/25 data-[pressed]:data-[playing]:border-signal data-[pressed]:data-[playing]:bg-signal"

function DrumGrid({
  value,
  onValueChange,
  playhead,
  screen,
  compact = false,
}: DrumGridProps) {
  const showing = screen === undefined ? undefined : kindOf(screen)
  const hiddenRows = React.useMemo(
    () =>
      compact && screen !== undefined
        ? ROWS.filter((row) => row.kind !== showing).map((row) => row.label)
        : [],
    [compact, screen, showing]
  )
  // A phone's squares: as wide as the columns allow, so they fill the width.
  // A column is a drum or a note, so the four drums get big squares and the
  // twelve notes small ones. Measured against the box around the grid, less the
  // lights beside it and the gaps between columns.
  const columns = ROWS.filter((row) => row.kind === showing).length || 1
  const cell = `calc((100cqw - 1.25rem - ${(columns - 1) * 0.25}rem) / ${columns})`
  const sections = React.useMemo(
    () =>
      SECTIONS.map((section) => (
        <div
          key={section.label}
          role="rowgroup"
          aria-label={section.label}
          className={cn(
            "flex gap-2 max-md:flex-col",
            screen !== undefined && section.kind !== showing && "max-md:hidden"
          )}
        >
          <LegendRail label={section.label} className="max-md:hidden" />
          {/* On a phone the name goes over the columns instead of beside them. */}
          <div
            aria-hidden
            className="flex h-6 flex-col justify-end gap-1 md:hidden"
          >
            <Legend className="text-center">{section.label}</Legend>
            <span className="h-1.5 border-x border-t border-muted-foreground/60" />
          </div>
          <div className="flex flex-1 flex-col gap-1 max-md:flex-row max-md:justify-between">
            {ROWS.flatMap((rowData, row) =>
              rowData.kind !== section.kind
                ? []
                : [
                    <StepGridRow
                      key={rowData.id}
                      className="flex items-center gap-1 max-md:w-(--cell) max-md:flex-none max-md:flex-col max-md:items-stretch"
                    >
                      {/* Still named for assistive technology, just not drawn. */}
                      <StepGridHeader className="sr-only">
                        {rowData.label}
                      </StepGridHeader>
                      {Array.from({ length: STEPS }, (_, col) => (
                        <StepGridCell key={col} className={cellClass(col)}>
                          <StepGridStep
                            id={stepKey(row, col)}
                            row={row}
                            col={col}
                            aria-label={`${rowData.label}, step ${col + 1}`}
                            className={cn(
                              STEP_CLASS,
                              Math.floor(col / 4) % 2 === 1 && "bg-accent"
                            )}
                          />
                        </StepGridCell>
                      ))}
                    </StepGridRow>,
                  ]
            )}
          </div>
        </div>
      )),
    [screen, showing]
  )

  return (
    <div
      className="flex w-full flex-col gap-2 max-md:flex-row"
      style={{ "--cell": cell } as React.CSSProperties}
    >
      <div aria-hidden className="flex items-center gap-2 max-md:hidden">
        {/* The width of a rail, so the lights sit over their columns. */}
        <span className="w-6 shrink-0" />
        <div className="flex flex-1 items-center gap-1">
          {Array.from({ length: STEPS }, (_, col) => (
            <span
              key={col}
              className={cn("flex justify-center", cellClass(col))}
            >
              <Led on={playhead === col} size="sm" />
            </span>
          ))}
        </div>
      </div>
      {/* On a phone the lights run down the side, one beside each step. The
          spacer is as tall as the name over the columns. */}
      <div aria-hidden className="flex w-3 shrink-0 flex-col gap-2 md:hidden">
        <span className="h-6" />
        <div className="flex flex-col gap-1">
          {Array.from({ length: STEPS }, (_, col) => (
            <span
              key={col}
              className={cn(
                "flex h-(--cell) items-center justify-center",
                col > 0 && col % 4 === 0 && "mt-2"
              )}
            >
              <Led on={playhead === col} size="sm" />
            </span>
          ))}
        </div>
      </div>
      <StepGrid
        // Starts fresh on each screen, so its tab stop is on a row you can see.
        key={`${compact}:${screen}`}
        aria-label="Pattern"
        rows={ROW_LABELS}
        hiddenRows={hiddenRows}
        vertical={compact}
        cols={STEPS}
        value={value}
        onValueChange={onValueChange}
        playhead={playhead ?? undefined}
        className="flex w-full flex-col gap-3 max-md:min-w-0 max-md:flex-1"
      >
        {sections}
      </StepGrid>
    </div>
  )
}

export { DrumGrid }
