"use client"

import { useEffect, useRef, useState } from "react"

/** "play" while the element is on screen, "wait" while it is not, so its entrance runs again on every visit. */
export function useAppear<T extends Element>(initial?: "play") {
  const ref = useRef<T>(null)
  const [state, setState] = useState<"play" | "wait" | undefined>(initial)

  useEffect(() => {
    if (!ref.current) return
    // The lower edge is pulled in so the entrance starts once the page has almost settled.
    const observer = new IntersectionObserver(([entry]) => setState(entry.isIntersecting ? "play" : "wait"), { rootMargin: "0px 0px -20% 0px", threshold: 0.9 })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return [ref, state] as const
}

/** True when hover may play something: the entrance is over, no earlier hover is running, and motion is welcome. */
export function isSettled(element: Element) {
  return !matchMedia("(prefers-reduced-motion: reduce)").matches
    && element.getAnimations({ subtree: true }).every((a) => a.playState === "finished" || "transitionProperty" in a)
}
