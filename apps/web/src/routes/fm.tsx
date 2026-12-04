import { createFileRoute } from "@tanstack/react-router"

import { DrumMachine } from "@/components/drum-machine/drum-machine"

export const Route = createFileRoute("/fm")({
  head: () => ({ meta: [{ title: "Eugene Michasiw | MIDI Machine" }] }),
  component: App,
})

function App() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 pt-[calc(4.25rem+env(safe-area-inset-top))] pb-4 sm:px-6 sm:pb-6">
      <DrumMachine />
    </main>
  )
}
