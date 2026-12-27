"use client"

import type { CSSProperties } from "react"
import styles from "./portfolio.module.css"
import { useAppear } from "./use-appear"

// Each mark as the strokes a hand would make, in order: path, brush width, and seconds spent on it.
const MARKS = {
  linkedin: [
    ["M10.6 17.2c.2 4 .1 7.6-.1 11.4", 3.6, 0.3],
    ["M10.5 11.7v.1", 4.4, 0.1],
    ["M17 17.2c.1 3.7.2 7.5 0 11.4", 3.6, 0.3],
    ["M17.2 21.5c1.5-3.4 4-4.7 6.5-4.2 2.7.5 3.5 2.6 3.5 5.2 0 2.1-.1 4.1-.2 6.1", 3.6, 0.5],
  ],
  github: [
    ["M23.15 30.3v-4.2a5.04 5.04 0 0 0-1.05-3.675c3.15 0 6.3-2.1 6.3-5.775.084-1.313-.284-2.604-1.05-3.675.294-1.208.294-2.468 0-3.675 0 0-1.05 0-3.15 1.575-2.772-.525-5.628-.525-8.4 0C13.7 9.3 12.65 9.3 12.65 9.3c-.315 1.208-.315 2.468 0 3.675A5.673 5.673 0 0 0 11.6 16.65c0 3.675 3.15 5.775 6.3 5.775-.41.515-.714 1.103-.893 1.733-.179.63-.231 1.292-.158 1.943v4.2", 1.6, 1.1],
    ["M16.85 26.1c-4.736 2.1-5.25-2.1-7.35-2.1", 2.1, 0.3],
  ],
  x: [
    ["M11.2 11c4.5 5.6 9.2 11.7 13.8 18", 4.2, 0.4],
    ["M28.4 10.8C23 17 17 23.2 11.2 29.2", 2.4, 0.4],
  ],
} satisfies Record<string, [string, number, number][]>

/** A social mark on a plain glazed tile. Its strokes are brushed in cobalt when it comes into view; `after` staggers a row of them. */
export function TileIcon({ name, after = 0 }: { name: keyof typeof MARKS; after?: number }) {
  const [ref, state] = useAppear<SVGSVGElement>()
  let clock = after
  return (
    <svg ref={ref} className={styles.tile} viewBox="0 0 40 40" aria-hidden="true" data-state={state}>
      <g filter="url(#brush)">
        <rect className={styles.glaze} x="1.5" y="1.5" width="37" height="37" rx="2" strokeWidth="1.2" />
        {name === "github" && <path className={styles.fill} style={{ "--delay": `${after + 1.2}s` } as CSSProperties} d={MARKS.github[0][0] as string} fill="currentColor" />}
        <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          {MARKS[name].map(([d, width, seconds]) => {
            const style = { "--delay": `${clock.toFixed(2)}s`, "--time": `${seconds}s` } as CSSProperties
            clock += Number(seconds) + 0.08
            return <path key={d} className={styles.stroke} style={style} d={d as string} strokeWidth={width} pathLength={1} />
          })}
        </g>
      </g>
    </svg>
  )
}

/** A small sad face in the same brush, for a project that is gone. */
export function SadFace({ label }: { label: string }) {
  return (
    <svg className={styles.face} viewBox="0 0 40 40" role="img" aria-label={label}>
      <g filter="url(#brush)" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        <path d="M20.5 4.5C11 4 4.3 11 4.5 20.3 4.7 29.5 11.5 35.8 20.3 35.5 29.3 35.2 35.7 28.5 35.5 19.7 35.3 11 29 5 19 4.8" />
        <path d="M14.3 15.5v1.5M25.7 15.5v1.5" strokeWidth="4.2" />
        <path d="M12.8 28.2c3.6-5 10.8-5 14.4 0" />
      </g>
    </svg>
  )
}

/** Shared filters that roughen edges the way a dry brush does. Render once per page. */
export function BrushFilter() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <filter id="brush" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale="1.6" /></filter>
      <filter id="wash" x="-3%" y="-12%" width="106%" height="124%"><feTurbulence type="fractalNoise" baseFrequency=".012 .22" numOctaves="3" seed="9" /><feDisplacementMap in="SourceGraphic" scale="16" xChannelSelector="R" yChannelSelector="G" /></filter>
    </svg>
  )
}
