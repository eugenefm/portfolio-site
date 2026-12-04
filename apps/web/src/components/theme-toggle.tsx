"use client"

import * as React from "react"
import { useRouterState } from "@tanstack/react-router"
import { Toggle } from "@ui-sdk/react/toggle"
import { MoonIcon, SunIcon } from "lucide-react"

import { buttonVariants } from "@workspace/ui/components/button"
import { PortStrip, PortStripItem } from "@workspace/ui/components/port-strip"

import { THEME_KEY } from "@/lib/theme"

// The `dark` class on <html> is the source of truth. The inline script in the
// document head sets it, and this reads it, so the two can't disagree.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  })
  return () => observer.disconnect()
}

const isDark = () => document.documentElement.classList.contains("dark")
const isDarkOnServer = () => false

function useDarkMode() {
  const dark = React.useSyncExternalStore(subscribe, isDark, isDarkOnServer)

  const apply = (next: boolean) => {
    const system = matchMedia("(prefers-color-scheme: dark)").matches
    try {
      // Choosing what the system already says goes back to following it.
      if (next === system) {
        localStorage.removeItem(THEME_KEY)
      } else {
        localStorage.setItem(THEME_KEY, next ? "dark" : "light")
      }
    } catch {
      // Storage can be blocked. The choice still applies for this visit.
    }
    document.documentElement.classList.toggle("dark", next)
  }

  return { dark, apply }
}

function ThemeToggle() {
  const { dark, apply } = useDarkMode()

  return (
    <Toggle
      pressed={dark}
      onPressedChange={apply}
      aria-label="Dark mode"
      className={buttonVariants({ variant: "secondary", size: "icon" })}
    >
      {dark ? <SunIcon /> : <MoonIcon />}
    </Toggle>
  )
}

// The drum machine has its own strip, so the floating toggle stays off that page.
function FloatingThemeToggle() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  const { dark, apply } = useDarkMode()

  if (pathname === "/fm") return null

  return (
    <div className="fixed top-0 right-0 z-50 bg-secondary pt-[env(safe-area-inset-top)] shadow-[0_6px_12px_-8px_rgb(27_26_26/0.16)] dark:shadow-[0_10px_18px_-8px_rgb(0_0_0/0.75)]">
      <PortStrip className="w-auto rounded-none">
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
    </div>
  )
}

export { FloatingThemeToggle, ThemeToggle, useDarkMode }
