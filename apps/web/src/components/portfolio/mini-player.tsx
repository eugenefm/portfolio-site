import * as React from "react"
import { Link } from "@tanstack/react-router"
import { ArrowUpRight, Play, Square } from "lucide-react"

import { Button, buttonVariants } from "@workspace/ui/components/button"
import { Led } from "@workspace/ui/components/led"
import { Display } from "@workspace/ui/components/segment-display"
import { cn } from "@workspace/ui/lib/utils"

import { Spectrum } from "@/components/drum-machine/spectrum"
import { useDrumMachine } from "@/components/drum-machine/use-drum-machine"

function MiniPlayer() {
  const machine = useDrumMachine()
  // Up from the bottom only when the bar appears while a beat is already
  // playing. Pressing play on the page widens it in place.
  const slideUp = React.useRef(machine.playing)
  const fromBelow = machine.playing && slideUp.current
  if (!machine.playing) slideUp.current = false
  // The first arrival waits so the page can draw. Later stops do not.
  const opened = React.useRef(machine.playing)
  if (machine.playing) opened.current = true

  return (
    <aside
      aria-label="Eugene.FM player"
      data-playing={machine.playing ? "" : undefined}
      className={cn(
        "fixed right-4 bottom-4 z-40 flex items-center gap-3 rounded-xl border border-border bg-card p-2 shadow-md transition-all duration-300 motion-reduce:animate-none",
        machine.playing
          ? "left-4 max-md:right-0 max-md:bottom-0 max-md:left-0 max-md:rounded-none max-md:border-x-0 max-md:border-b-0 max-md:pr-[calc(0.5rem+env(safe-area-inset-right))] max-md:pb-[calc(0.5rem+env(safe-area-inset-bottom))] max-md:pl-[calc(0.5rem+env(safe-area-inset-left))]"
          : "animate-slide-in-bounce pr-4 max-md:right-[calc(1rem+env(safe-area-inset-right))] max-md:bottom-[calc(1rem+env(safe-area-inset-bottom))]",
        fromBelow && "animate-slide-in-up",
        !machine.playing && !opened.current && "[animation-delay:0.5s]"
      )}
    >
      <Button
        type="button"
        size="icon"
        aria-label={machine.playing ? "Stop Eugene.FM" : "Play Eugene.FM"}
        onClick={() => {
          if (machine.playing) {
            machine.stop()
          } else {
            void machine.play()
          }
        }}
      >
        {machine.playing ? (
          <Square className="size-4" aria-hidden />
        ) : (
          <Play className="size-4" aria-hidden />
        )}
      </Button>

      <div className="flex shrink-0 items-center gap-2">
        <Led on={machine.playing} />
        <span
          className={cn(
            "type-label text-foreground",
            machine.playing && "max-md:hidden"
          )}
        >
          Eugene.FM
        </span>
      </div>

      {machine.playing && (
        <>
          <Display className="h-9 min-w-16 flex-1 items-stretch py-1.5">
            <Spectrum getLevels={machine.levels} bands={12} segments={5} />
          </Display>

          <Link
            to="/fm"
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            Make a beat
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
        </>
      )}
    </aside>
  )
}

export { MiniPlayer }
