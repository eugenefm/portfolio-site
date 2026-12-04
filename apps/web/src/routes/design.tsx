import { createFileRoute } from "@tanstack/react-router"

import { Button } from "@workspace/ui/components/button"
import { Kbd } from "@workspace/ui/components/kbd"
import { Panel, PanelHeader, PanelTitle } from "@workspace/ui/components/panel"

import { Components } from "@/showcase/components"
import { Elements } from "@/showcase/elements"
import { Color, Shape, Typography } from "@/showcase/foundations"

export const Route = createFileRoute("/design")({
  head: () => ({ meta: [{ title: "Design system" }] }),
  component: Design,
})

function Design() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-12 px-4 pt-16 pb-4 sm:px-6 sm:pb-6">
      <Panel className="p-8 sm:p-10">
        <PanelHeader>
          <PanelTitle render={<h1 />}>Design system</PanelTitle>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Colors, type and corners taken from a hardware sampler, then made
            flat. Nothing here tries to look like plastic.
          </p>
        </PanelHeader>
      </Panel>
      <Color />
      <Typography />
      <Shape />
      <Elements />
      <Components />
      <section className="flex flex-col gap-4">
        <h2 className="type-title">Dark</h2>
        <p className="max-w-2xl text-sm text-muted-foreground">
          The whole page follows your system and has its own toggle fixed in the
          top right corner. A single section can also be forced dark with a{" "}
          <Kbd>dark</Kbd> class, as below. Dark is derived from the black
          display glass, not taken from the reference.
        </p>
        <div className="dark rounded-xl bg-background p-6 text-foreground">
          <Panel className="flex flex-col gap-4 p-8">
            <PanelHeader>
              <PanelTitle>Drum machine</PanelTitle>
            </PanelHeader>
            <div className="flex gap-2">
              <Button>Play</Button>
              <Button variant="dark">Record</Button>
              <Button variant="secondary">Clear</Button>
            </div>
          </Panel>
        </div>
      </section>
    </main>
  )
}
