"use client"

import type { CSSProperties, PointerEvent } from "react"
import styles from "./portfolio.module.css"
import { isSettled, useAppear } from "./use-appear"

// The two leaning planes of the F4brica mark, on the 40-unit tile.
const WALL = "M7 17 14.4 13V28.6L7 32.4Z"
const SLAB = "M17.6 7.7 33.2 13.3V20.8L17.6 15.2Z"
// Pencil lines the planes are set out from: the corner, then the edges running off to their vanishing points.
const PENCIL = ["M16 41V-3", "M-3 22.5 21 9.5", "M9 5.3 44 17.9", "M9 12.5 44 24.9", "M-3 37.5 21 25.2"]

// Nothing disappears: the planes ease apart along their own perspective and slot back onto the pencil lines.
function refit({ currentTarget }: PointerEvent<HTMLSpanElement>) {
  if (!isSettled(currentTarget)) return
  const pencil = currentTarget.querySelector(`.${styles.pencil}`)
  pencil?.getAnimations({ subtree: true }).forEach((a) => { a.play(); a.currentTime = 700 })
  const ease = { duration: 1300, easing: "cubic-bezier(.4, 0, .2, 1)" }
  currentTarget.querySelectorAll(`.${styles.leftPlane}`).forEach((plane) => plane.animate({ translate: ["0 0", "-3px 1.6px", "-3px 1.6px", "0 0"], offset: [0, 0.35, 0.6, 1] }, ease))
  currentTarget.querySelectorAll(`.${styles.rightPlane}`).forEach((plane) => plane.animate({ translate: ["0 0", "2.5px -2px", "2.5px -2px", "0 0"], offset: [0, 0.35, 0.6, 1] }, ease))
}

/** F4brica as a drawing that gets built: the name rises, then setting-out lines, wall and slab. Hover sets the lines out again and refits the planes. */
export function FabricaLogo() {
  const [ref, state] = useAppear<HTMLSpanElement>()
  return (
    <span ref={ref} className={styles.fabrica} data-state={state} onPointerEnter={refit}>
      <span className={styles.heard}>F4brica</span>
      <span className={styles.site} aria-hidden="true">
        {[..."F4brica"].map((letter, i) => <span key={i} className={styles.lot}><span data-letter={letter} style={{ "--i": i } as CSSProperties} /></span>)}
      </span>
      <svg className={styles.plan} viewBox="0 0 40 40" aria-hidden="true">
        <g filter="url(#brush)">
          <rect x="1.5" y="1.5" width="37" height="37" rx="2" fill="#fdfaf1" stroke="#a9aecb" strokeWidth="1.2" />
          <g className={styles.leftPlane}>
            <path className={styles.wall} d={WALL} />
            <path className={styles.stroke} style={{ "--delay": "1.35s", "--time": ".6s" } as CSSProperties} d={WALL} pathLength={1} />
          </g>
          <g className={styles.rightPlane}>
            <path className={styles.slab} d={SLAB} />
            <path className={styles.stroke} style={{ "--delay": "1.6s", "--time": ".6s" } as CSSProperties} d={SLAB} pathLength={1} />
          </g>
        </g>
        <g className={styles.pencil}>
          {PENCIL.map((d, i) => <path key={d} className={styles.stroke} style={{ "--delay": `${0.75 + i * 0.12}s`, "--time": ".45s" } as CSSProperties} d={d} pathLength={1} />)}
        </g>
      </svg>
    </span>
  )
}
