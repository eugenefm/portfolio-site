import * as React from "react"

// Whether a media query matches, and updates when it changes. Before the page
// has loaded in a browser it says no, the same on the server and the client's
// first render, so they agree.
function useMediaQuery(query: string) {
  return React.useSyncExternalStore(
    (onChange) => {
      if (typeof matchMedia === "undefined") {
        return () => {}
      }
      const list = matchMedia(query)
      list.addEventListener("change", onChange)
      return () => list.removeEventListener("change", onChange)
    },
    () =>
      typeof matchMedia === "undefined" ? false : matchMedia(query).matches,
    () => false
  )
}

export { useMediaQuery }
