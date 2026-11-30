import { useCallback, useEffect, useState } from "react"

const STORAGE_KEY = "flurry.sidebar"
const DEFAULT_WIDTH = 360
export const MIN_WIDTH = 260
export const MAX_WIDTH = 720

interface Sidebar {
  width: number
  collapsed: boolean
}

const clamp = (width: number) =>
  Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, Math.round(width)))

const load = (): Sidebar => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null")
    if (typeof saved?.width === "number") {
      return { width: clamp(saved.width), collapsed: saved.collapsed === true }
    }
  } catch {
    // Unreadable or blocked storage: fall through to the defaults.
  }
  return { width: DEFAULT_WIDTH, collapsed: false }
}

// The side panel's width and whether it is shown, remembered per browser.
export const useSidebar = () => {
  const [sidebar, setSidebar] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sidebar))
    } catch {
      // The panel still works for this visit without storage.
    }
    // The game sizes itself to its container on window resize events.
    window.dispatchEvent(new Event("resize"))
  }, [sidebar])

  const toggle = useCallback(
    () =>
      setSidebar((current) => ({ ...current, collapsed: !current.collapsed })),
    [],
  )
  const resize = useCallback(
    (width: number) =>
      setSidebar((current) => ({ ...current, width: clamp(width) })),
    [],
  )

  // Follows the pointer from the panel's left edge until it is released.
  const startDrag = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      event.preventDefault()
      const handle = event.currentTarget
      handle.setPointerCapture(event.pointerId)
      const move = (moved: PointerEvent) =>
        resize(window.innerWidth - moved.clientX)
      const stop = () => {
        handle.removeEventListener("pointermove", move)
        handle.removeEventListener("pointerup", stop)
        handle.removeEventListener("pointercancel", stop)
      }
      handle.addEventListener("pointermove", move)
      handle.addEventListener("pointerup", stop)
      handle.addEventListener("pointercancel", stop)
    },
    [resize],
  )

  return { ...sidebar, toggle, resize, startDrag }
}
