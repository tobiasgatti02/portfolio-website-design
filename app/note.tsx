"use client"

import { useEffect, useId, useRef, useState } from "react"
import styles from "./portfolio.module.css"

/** A term with a short painted note: hover, keyboard focus or tap opens it; Escape or tapping away closes it. */
export function Note({ term, note }: { term: string; note: string }) {
  const [open, setOpen] = useState(false)
  const [cover, setCover] = useState<number>()
  const ref = useRef<HTMLSpanElement>(null)
  const id = useId()

  // Inside a list the note lies over the next item, so it takes that item's height and hides it whole.
  const show = () => {
    const next = ref.current?.closest("li")?.nextElementSibling
    if (next instanceof HTMLElement) setCover(next.offsetHeight)
    setOpen(true)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false) }
    const onPointer = (event: PointerEvent) => { if (!ref.current?.contains(event.target as Node)) setOpen(false) }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onPointer)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onPointer)
    }
  }, [open])

  return (
    <span ref={ref}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") show() }}
      onPointerLeave={(event) => { if (event.pointerType === "mouse") setOpen(false) }}>
      <button type="button" className={styles.term} aria-describedby={id} onFocus={show} onBlur={() => setOpen(false)} onClick={show}>{term}</button>
      <span id={id} role="tooltip" className={styles.note} style={{ minHeight: cover }} data-open={open || undefined}><span>{note}</span></span>
    </span>
  )
}
