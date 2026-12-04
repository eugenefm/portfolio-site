"use client"

import * as React from "react"
import { Link } from "@tanstack/react-router"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import {
  ArrowLeftIcon,
  MoonIcon,
  PlayIcon,
  SquareIcon,
  SunIcon,
  Trash2Icon,
} from "lucide-react"

import { Button } from "@workspace/ui/components/button"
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

import { useDarkMode } from "@/components/theme-toggle"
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
  const { dark, apply } = useDarkMode()

  return (
    <div className="flex flex-col gap-6 max-md:pb-20">
      <nav
        aria-label="Machine"
        className="fixed inset-x-0 top-0 z-50 bg-secondary pt-[env(safe-area-inset-top)] shadow-[0_6px_12px_-8px_rgb(27_26_26/0.16)] dark:shadow-[0_10px_18px_-8px_rgb(0_0_0/0.75)]"
      >
        <PortStrip className="rounded-none">
          <PortStripItem
            className="h-11 justify-start gap-3 px-4"
            render={<Link to="/" />}
          >
            <ArrowLeftIcon className="size-3.5" aria-hidden />
            Back
          </PortStripItem>
          <PortStripItem grow aria-hidden className="h-11" />
          <PortStripItem
            aria-label="Dark mode"
            aria-pressed={dark}
            className="size-11 shrink-0 px-0"
            render={<button type="button" onClick={() => apply(!dark)} />}
          >
            {dark ? (
              <SunIcon className="size-3.5" aria-hidden />
            ) : (
              <MoonIcon className="size-3.5" aria-hidden />
            )}
          </PortStripItem>
        </PortStrip>
      </nav>
      <header
        className={cn(
          "mb-2 flex flex-col gap-1",
          screen !== "controls" && "max-md:hidden"
        )}
      >
        <h1 className="type-display">Eugene.FM</h1>
        <p className="type-label text-primary-ink">Midi machine</p>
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
          "@container pb-2 max-md:px-6 md:overflow-x-auto",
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
        className="fixed inset-x-0 bottom-0 z-40 shadow-[0_-6px_12px_-8px_rgb(27_26_26/0.16)] md:hidden dark:shadow-[0_-10px_18px_-8px_rgb(0_0_0/0.75)]"
      >
        <PortStrip className="rounded-none">
          {SCREENS.map((candidate) => (
            <PortStripItem
              key={candidate.id}
              grow
              className="h-auto px-4 pt-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))]"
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
