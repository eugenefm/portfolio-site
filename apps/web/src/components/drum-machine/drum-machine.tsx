"use client"

import * as React from "react"
import { Link } from "@tanstack/react-router"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { HouseIcon, PlayIcon, SquareIcon, Trash2Icon } from "lucide-react"

import { Button, buttonVariants } from "@workspace/ui/components/button"
import {
  Display,
  SegmentDisplay,
} from "@workspace/ui/components/segment-display"
import { LegendBracket } from "@workspace/ui/components/legend"
import { PortStrip, PortStripItem } from "@workspace/ui/components/port-strip"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { Slider } from "@workspace/ui/components/slider"
import { cn } from "@workspace/ui/lib/utils"

import { useMediaQuery } from "@/lib/use-media-query"

import { DrumGrid } from "./drum-grid"
import { MAX_TEMPO, MIN_TEMPO } from "./drums"
import { INSTRUMENTS, isInstrumentId } from "./instruments"
import { PRESETS } from "./presets"
import { Spectrum } from "./spectrum"
import { COMPACT_QUERY, SCREENS, type ScreenId } from "./screens"
import { rowOf } from "./step-key"
import { useDrumMachine } from "./use-drum-machine"

function DrumMachine() {
  const machine = useDrumMachine()
  const [loaded, setLoaded] = React.useState("")
  const [screen, setScreen] = React.useState<ScreenId>("controls")
  const compact = useMediaQuery(COMPACT_QUERY)

  return (
    <div className="flex flex-col gap-6 max-md:pb-20">
      <header
        className={cn(
          "mb-2 flex flex-col gap-1",
          screen !== "controls" && "max-md:hidden"
        )}
      >
        <Link
          to="/"
          className={cn(
            buttonVariants({ variant: "secondary", size: "sm" }),
            "mb-3 self-start"
          )}
        >
          <HouseIcon aria-hidden />
          Home
        </Link>
        <h1 className="type-display">Eugene.FM</h1>
        <p className="type-label text-primary">Midi machine</p>
      </header>
      <div
        className={cn(
          "flex flex-col gap-4 md:flex-row md:flex-wrap md:items-stretch md:gap-x-8",
          screen !== "controls" && "max-md:hidden"
        )}
      >
        <div className="flex flex-col gap-4">
          <Field className="mb-2 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <FieldLabel className="type-label text-muted-foreground">
                Tempo
              </FieldLabel>
              <div className="flex items-center gap-2">
                <span className="sr-only">{machine.tempo} BPM</span>
                <Display className="h-9">
                  <SegmentDisplay value={machine.tempo} digits={3} />
                </Display>
              </div>
            </div>
            <Slider
              min={MIN_TEMPO}
              max={MAX_TEMPO}
              step={1}
              value={[machine.tempo]}
              onValueChange={(value) =>
                machine.setTempo(Array.isArray(value) ? value[0] : value)
              }
            />
          </Field>
          <div className="flex items-start gap-x-4 md:gap-x-8">
            <LegendBracket label="Controls">
              <div className="flex gap-2">
                <Button
                  size="icon-lg"
                  aria-label={machine.playing ? "Stop" : "Play"}
                  onClick={() =>
                    machine.playing ? machine.stop() : machine.play()
                  }
                >
                  {machine.playing ? <SquareIcon /> : <PlayIcon />}
                </Button>
                <Button
                  size="icon-lg"
                  variant="secondary"
                  aria-label="Clear"
                  onClick={machine.clear}
                >
                  <Trash2Icon />
                </Button>
              </div>
            </LegendBracket>
            <LegendBracket
              label="Instrument"
              className="min-w-0 flex-1 md:w-44 md:flex-none"
            >
              <Field>
                <FieldLabel className="sr-only">Instrument</FieldLabel>
                <Select
                  items={INSTRUMENTS.map(({ id, label }) => ({
                    value: id,
                    label,
                  }))}
                  value={machine.instrument}
                  onValueChange={(value) => {
                    if (isInstrumentId(value)) {
                      machine.setInstrument(value)
                    }
                  }}
                >
                  <SelectTrigger size="lg" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {INSTRUMENTS.map(({ id, label }) => (
                        <SelectItem key={id} value={id}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </LegendBracket>
          </div>
          <LegendBracket label="Presets">
            <div
              role="group"
              aria-label="Presets"
              className="flex justify-between gap-1"
            >
              {PRESETS.map((preset, index) => (
                <Button
                  key={preset.id}
                  size="icon-lg"
                  variant="outline"
                  aria-label={preset.name}
                  title={preset.name}
                  onClick={() => {
                    machine.loadPreset(preset)
                    setLoaded(`${preset.name} loaded, ${preset.tempo} BPM`)
                  }}
                >
                  {index + 1}
                </Button>
              ))}
              <span role="status" className="sr-only">
                {loaded}
              </span>
            </div>
          </LegendBracket>
        </div>
        <LegendBracket label="Equalizer" className="md:min-w-48 md:flex-1">
          <Display className="h-28 items-stretch md:h-auto md:min-h-24 md:flex-1">
            <Spectrum getLevels={machine.levels} />
          </Display>
        </LegendBracket>
      </div>
      <div
        className={cn(
          "@container overflow-x-auto pb-2",
          screen === "controls" && "max-md:hidden"
        )}
      >
        <DrumGrid
          screen={screen}
          compact={compact}
          value={machine.pattern}
          playhead={machine.playhead}
          onValueChange={(value, details) => {
            const added = value.find((key) => !machine.pattern.includes(key))
            machine.setPattern(value)
            if (added !== undefined && details.reason === "item-press") {
              machine.audition(rowOf(added))
            }
          }}
        />
      </div>
      <nav
        aria-label="Screens"
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-background p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
      >
        <PortStrip>
          {SCREENS.map((candidate) => (
            <PortStripItem
              key={candidate.id}
              grow
              className="h-11"
              aria-current={candidate.id === screen ? "page" : undefined}
              render={
                <button type="button" onClick={() => setScreen(candidate.id)} />
              }
            >
              {candidate.label}
            </PortStripItem>
          ))}
        </PortStrip>
      </nav>
    </div>
  )
}

export { DrumMachine }
