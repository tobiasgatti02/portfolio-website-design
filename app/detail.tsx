"use client"

import { type CSSProperties, type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import styles from "./portfolio.module.css"
import { useAppear } from "./use-appear"

const ZOOM = 2.5
/** Loose strokes along the brass rim: colour, width and arc. */
const RIM: [string, number, string][] = [
  ["#8f5a14", 1.6, "M100.7 57.1A51.2 51.2 0 0 1 44.6 100.9"],
  ["#d99b38", 1.8, "M95.3 66.5A48.2 48.2 0 0 1 63.3 96.3"],
  ["#9c6518", 1.4, "M3.3 41.8A47.4 47.4 0 0 1 43.4 3.1"],
  ["#e9b85a", 1.9, "M0.9 60.4A50.2 50.2 0 0 1 21.9 8.4"],
  ["#f6d692", 1.3, "M3.8 28.4A51 51 0 0 1 48.2 -1.0"],
  ["#dca243", 1.7, "M60.3 1.5A49.6 49.6 0 0 1 99.1 43.1"],
  ["#94601a", 1.5, "M41.2 100.0A50.8 50.8 0 0 1 2.9 69.0"],
  ["#e2ac4c", 1.4, "M31.9 94.9A48.4 48.4 0 0 1 2.1 56.7"],
  ["#f2c97a", 1.2, "M75.3 6.2A50.6 50.6 0 0 1 93.8 24.7"],
]

/**
 * A word whose letters are repainted, one by one, with the materials of the coast, over a course of its tiles.
 * Over it the mouse becomes a magnifying glass: it holds a copy of the whole paragraph, enlarged around the pointer.
 */
export function Detail({ word }: { word: string }) {
  const [ref, state] = useAppear<HTMLSpanElement>()
  const [open, setOpen] = useState(false)
  const [page, setPage] = useState<Element | null>(null)
  const glass = useRef<HTMLDivElement>(null)
  const lens = useRef<HTMLDivElement>(null)

  useEffect(() => setPage(ref.current?.closest(`.${styles.page}`) ?? null), [ref])

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => { if (!ref.current?.contains(event.target as Node)) setOpen(false) }
    const onScroll = () => setOpen(false)
    document.addEventListener("pointerdown", onPointer)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      document.removeEventListener("pointerdown", onPointer)
      window.removeEventListener("scroll", onScroll)
    }
  }, [open, ref])

  // The enlarged word paints itself along with the real one.
  useEffect(() => { lens.current?.querySelector(`.${styles.detail}`)?.toggleAttribute("data-open", open) }, [open])

  const follow = ({ clientX, clientY }: ReactPointerEvent) => {
    const line = ref.current?.closest("p"), copy = lens.current?.firstElementChild
    if (!line || !glass.current || !(copy instanceof HTMLElement)) return
    const box = line.getBoundingClientRect(), centre = glass.current.offsetWidth / 2
    glass.current.style.transform = `translate(${clientX}px, ${clientY}px)`
    copy.style.transform = `translate(${centre - (clientX - box.left) * ZOOM}px, ${centre - (clientY - box.top) * ZOOM}px) scale(${ZOOM})`
  }

  const enter = (event: ReactPointerEvent) => {
    if (event.pointerType !== "mouse") return
    const line = ref.current?.closest("p")
    if (line && lens.current) {
      const copy = line.cloneNode(true) as HTMLElement
      copy.style.width = `${line.getBoundingClientRect().width}px`
      copy.querySelector(`.${styles.detail}`)?.removeAttribute("data-open")
      lens.current.replaceChildren(copy)
      copy.getBoundingClientRect() // settles the ink first, so the paint has something to start from
    }
    follow(event)
    setOpen(true)
  }

  return <>
    <span ref={ref} className={styles.detail} data-state={state} data-open={open || undefined}
      onPointerEnter={enter} onPointerMove={follow}
      onPointerLeave={(event) => { if (event.pointerType === "mouse") setOpen(false) }}
      onClick={() => setOpen(true)}>
      <span className={styles.heard}>{word}</span>
      <span aria-hidden="true">{[...word].map((letter, i) => <span key={i} className={styles.painted} data-letter={letter} style={{ "--i": i } as CSSProperties} />)}</span>
    </span>
    {page && createPortal(
      <div ref={glass} className={styles.glass} data-open={open || undefined} aria-hidden="true">
        <div ref={lens} className={styles.lens} />
        <svg viewBox="0 0 100 100" fill="none" strokeLinecap="round">
          <g filter="url(#brush)">
            <path stroke="#6d2a14" strokeWidth="10" d="M92 92L118 118" /><path stroke="#a5421f" strokeWidth="6.5" d="M91.5 91L117 116" />
            <path stroke="#c9663a" strokeWidth="1.7" d="M93 90.5L107 104.5M100 95.5L117 112.5" /><path stroke="#82341a" strokeWidth="1.5" d="M91 93.5L104 106.5M103 103L116 116.5" />
            <path stroke="#b87a22" strokeWidth="7" d="M85 85L91 91" /><path stroke="#e6b356" strokeWidth="1.8" d="M86.5 84L91.5 89" />
            <circle cx="50" cy="50" r="49" stroke="#bd8026" strokeWidth="6" />
            {RIM.map(([color, width, d]) => <path key={d} stroke={color} strokeWidth={width} d={d} />)}
          </g>
        </svg>
      </div>, page)}
  </>
}
