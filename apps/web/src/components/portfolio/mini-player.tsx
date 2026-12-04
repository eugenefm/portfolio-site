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

  return (
    <aside
      aria-label="Eugene.FM player"
      data-playing={machine.playing ? "" : undefined}
      className={cn(
        "fixed right-4 bottom-4 z-40 flex animate-slide-in-bounce items-center gap-3 rounded-xl border border-border bg-card p-2 shadow-md transition-all duration-300 motion-reduce:animate-none",
        machine.playing
          ? "left-4 max-md:right-0 max-md:bottom-0 max-md:left-0 max-md:rounded-none max-md:border-x-0 max-md:border-b-0"
          : "pr-4"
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
