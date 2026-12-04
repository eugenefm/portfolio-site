import { HeadContent, Scripts, createRootRoute } from "@tanstack/react-router"

import appCss from "@workspace/ui/globals.css?url"

import { DrumMachineProvider } from "@/components/drum-machine/use-drum-machine"
import { ThemeToggle } from "@/components/theme-toggle"
import { THEME_SCRIPT } from "@/lib/theme"

const SITE_URL = "https://michasiw.com"
const OG_TITLE = "Eugene Michasiw | Software Developer"
const OG_DESCRIPTION =
  "Frontend isn't dead. It just moved up the stack. Full stack software developer building scalable architecture, design systems, and agentic UI."
const OG_IMAGE = `${SITE_URL}/og-image.png`

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: "Portfolio",
      },
      {
        name: "description",
        content: OG_DESCRIPTION,
      },
      {
        property: "og:type",
        content: "website",
      },
      {
        property: "og:site_name",
        content: "Eugene Michasiw",
      },
      {
        property: "og:url",
        content: `${SITE_URL}/`,
      },
      {
        property: "og:title",
        content: OG_TITLE,
      },
      {
        property: "og:description",
        content: OG_DESCRIPTION,
      },
      {
        property: "og:image",
        content: OG_IMAGE,
      },
      {
        property: "og:image:width",
        content: "1200",
      },
      {
        property: "og:image:height",
        content: "630",
      },
      {
        property: "og:image:alt",
        content:
          "Eugene Michasiw — Software Developer. Frontend isn't dead. It just moved up the stack.",
      },
      {
        name: "twitter:card",
        content: "summary_large_image",
      },
      {
        name: "twitter:site",
        content: "@eugene_fm",
      },
      {
        name: "twitter:title",
        content: OG_TITLE,
      },
      {
        name: "twitter:description",
        content: OG_DESCRIPTION,
      },
      {
        name: "twitter:image",
        content: OG_IMAGE,
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      // An orange play button. BASE_URL keeps the paths right under a sub-path.
      {
        rel: "icon",
        type: "image/svg+xml",
        href: `${import.meta.env.BASE_URL}favicon.svg`,
      },
      {
        rel: "icon",
        sizes: "48x48",
        href: `${import.meta.env.BASE_URL}favicon.ico`,
      },
    ],
    // Sets the theme before the first paint, so there is no flash.
    scripts: [{ children: THEME_SCRIPT }],
  }),
  notFoundComponent: () => (
    <main className="mx-auto max-w-6xl p-6 pt-16">
      <h1 className="type-display">404</h1>
      <p className="mt-2 type-label text-muted-foreground">
        The requested page could not be found.
      </p>
    </main>
  ),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <div className="fixed top-3 right-3 z-50">
          <ThemeToggle />
        </div>
        <DrumMachineProvider>{children}</DrumMachineProvider>
        <Scripts />
      </body>
    </html>
  )
}
