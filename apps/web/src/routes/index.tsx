import { createFileRoute } from "@tanstack/react-router"

import { Portfolio } from "@/components/portfolio/portfolio"

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Eugene Michasiw | Software Developer" }] }),
  component: Home,
})

function Home() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 pt-16 pb-4 sm:px-6 sm:pb-6">
      <Portfolio />
    </main>
  )
}
