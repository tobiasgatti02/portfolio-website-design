"use client"

import type { CSSProperties, PointerEvent } from "react"
import styles from "./portfolio.module.css"
import { isSettled, useAppear } from "./use-appear"

// f i r m a w a y and the full stop, traced from the brand artwork.
const LETTERS = [
  "M83 281 c-26 -3 -46 -30 -49 -65 l0 -8 -12 0 -11 0 0 -10 0 -10 12 0 11 0 0 -50 c0 -38 0 -50 -1 -51 -2 -2 -10 -4 -17 -4 l-5 0 0 -8 0 -9 40 0 40 0 0 9 0 8 -5 0 c-8 0 -15 2 -17 4 -1 1 -1 11 -1 51 l0 50 24 0 23 0 0 10 0 10 -23 0 -24 0 0 12 c0 14 2 27 6 35 3 7 3 7 8 -1 11 -15 29 -15 35 0 4 8 2 15 -5 22 -7 6 -15 7 -29 5z",
  "M161 207 c-7 -1 -16 -1 -20 -2 l-6 0 0 -8 0 -9 6 0 c9 -1 14 -4 16 -8 2 -4 2 -8 2 -48 -1 -52 1 -47 -14 -48 l-9 -1 -1 -9 0 -8 40 0 41 0 0 8 0 9 -7 0 c-9 1 -14 3 -16 7 -1 2 -1 16 -1 59 0 53 0 56 -2 57 -2 2 -6 2 -29 1z M167 256 c-11 -7 -12 -21 -3 -28 8 -7 19 -6 25 2 12 15 -6 35 -22 26z",
  "M319 209 c-4 -1 -17 -7 -22 -11 l-4 -3 0 4 c0 10 -9 11 -52 6 l-6 0 0 -8 1 -8 5 -1 c19 -3 18 0 18 -55 0 -36 0 -45 -1 -46 -1 -2 -4 -2 -12 -3 l-10 -1 0 -9 0 -8 40 0 40 0 0 8 0 9 -9 1 c-15 2 -13 -2 -14 46 0 46 -1 43 10 51 8 5 9 5 9 -1 0 -15 23 -22 32 -10 4 5 5 12 5 18 -2 16 -14 24 -30 21z",
  "M449 209 c-7 -2 -16 -7 -22 -12 l-5 -4 0 5 c0 10 -1 11 -25 9 -31 -2 -28 -1 -28 -10 0 -9 0 -9 4 -9 6 -1 12 -4 14 -7 2 -4 2 -92 0 -94 -1 -2 -4 -3 -10 -3 l-8 -1 0 -9 0 -8 34 0 33 0 0 8 c0 8 0 8 -6 10 -8 4 -8 1 -8 46 l0 40 5 5 c11 12 28 14 36 5 6 -7 7 -8 7 -52 0 -46 0 -42 -10 -44 l-6 -2 -1 -8 0 -8 34 0 34 0 0 8 0 9 -5 0 c-6 1 -11 4 -12 7 0 1 -1 20 -1 41 0 43 0 42 11 49 15 10 29 7 35 -6 1 -4 2 -9 2 -44 0 -45 0 -44 -8 -46 -4 -2 -4 -2 -5 -10 l0 -8 34 0 34 0 0 6 c1 7 0 10 -1 10 -1 1 -5 1 -9 2 -12 2 -11 -1 -11 40 0 38 -1 52 -4 61 -11 29 -48 34 -76 10 l-5 -5 -6 6 c-9 10 -16 13 -30 14 -7 0 -13 -1 -15 -1z",
  "M672 209 c-31 -6 -48 -29 -37 -46 8 -11 30 -8 34 6 0 2 0 12 -2 17 0 4 5 6 15 6 13 0 19 -7 21 -26 0 -9 2 -8 -28 -19 -23 -7 -31 -11 -37 -17 -12 -11 -16 -32 -8 -48 11 -22 47 -26 71 -6 2 2 4 3 4 3 6 -9 9 -11 16 -14 6 -2 19 -1 29 2 l8 3 0 8 0 8 -9 0 c-14 1 -13 -3 -13 46 0 51 -1 56 -12 67 -11 10 -34 15 -52 10z m31 -91 c-1 -22 -1 -23 -12 -29 -15 -8 -29 -2 -30 12 -1 15 8 25 31 33 12 5 11 6 11 -16z",
  "M756 200 c0 -9 0 -9 4 -9 5 -1 12 -5 14 -8 1 -1 6 -15 11 -30 5 -16 14 -41 19 -57 l10 -28 9 0 8 1 16 43 c9 23 17 43 17 42 0 0 8 -19 17 -43 l16 -42 8 0 9 0 18 54 c10 29 19 55 20 57 3 5 9 9 16 11 4 0 4 0 4 9 l0 8 -29 0 -29 0 0 -8 0 -9 5 0 c8 -1 12 -4 12 -7 0 -5 -19 -64 -20 -62 0 0 -21 55 -30 82 -1 2 -18 3 -20 1 0 -1 -7 -20 -15 -43 -9 -23 -15 -42 -16 -42 0 1 -5 15 -10 33 -6 18 -10 33 -11 33 0 2 5 4 11 4 4 0 4 0 4 9 l0 9 -34 0 -34 0 0 -8z",
  "M1033 210 c-25 -5 -41 -19 -41 -35 0 -14 10 -22 24 -18 11 3 15 11 11 28 0 5 4 7 14 7 14 0 20 -7 21 -25 0 -10 0 -10 -3 -11 -2 -1 -12 -4 -23 -8 -41 -14 -50 -23 -50 -47 0 -37 42 -51 75 -25 l4 3 3 -5 c8 -10 24 -13 41 -7 l9 3 0 8 0 8 -9 0 c-15 1 -14 -3 -13 45 0 50 -1 58 -13 68 -10 9 -34 14 -50 11z m29 -92 l0 -19 -4 -4 c-12 -11 -30 -12 -35 -2 -3 5 -3 16 0 21 4 8 15 15 30 21 10 3 10 5 9 -17z",
  "M1117 208 c-1 0 -1 -4 -1 -8 l0 -8 7 -2 c11 -3 12 -4 24 -32 20 -48 34 -84 34 -86 0 -4 -18 -35 -22 -38 -1 0 -3 2 -6 5 -13 16 -34 10 -34 -10 0 -16 21 -26 38 -18 19 8 31 28 55 88 18 42 35 81 37 84 2 3 8 7 14 9 4 1 4 1 4 9 l0 8 -29 0 -28 0 -1 -9 0 -8 6 -1 c6 -1 12 -4 12 -7 0 -3 -25 -64 -27 -66 0 -1 -27 63 -29 68 0 3 5 5 11 5 3 0 3 0 3 9 l0 9 -34 0 c-18 0 -34 0 -34 -1z",
  "M1279 103 c-20 -11 -12 -40 10 -40 27 0 28 41 1 42 -6 0 -8 0 -11 -2z",
]

// The word never leaves: ink, then orange, pass through it from the full stop backwards.
function recolour({ currentTarget }: PointerEvent<SVGSVGElement>) {
  if (!isSettled(currentTarget)) return
  const letters = [...currentTarget.querySelectorAll("g")].reverse()
  letters[0].animate({ transform: ["scale(1)", "scale(.45)", "scale(1.12)", "scale(1)"] }, { duration: 600, easing: "ease-in-out" })
  letters.slice(1).forEach((letter, i) => letter.animate(
    [{ fill: "#f15a2d" }, { fill: "#262626", offset: 0.25 }, { fill: "#262626", offset: 0.65 }, { fill: "#f15a2d" }],
    { duration: 900, delay: 120 + i * 80 },
  ))
}

/** The Firmaway wordmark: letters rise in ink, the full stop beats, then its orange runs back through the word. Hover repeats only the colour. */
export function FirmawayLogo({ initial }: { initial?: "play" }) {
  const [ref, state] = useAppear<SVGSVGElement>(initial)
  const last = LETTERS.length - 1

  return (
    <svg ref={ref} className={styles.logo} viewBox="0 0 1320 290" role="img" aria-label="Firmaway" data-state={state} onPointerEnter={recolour}>
      <rect width="1320" height="290" fill="none" pointerEvents="all" />
      {LETTERS.map((d, i) => (
        <g key={i} className={i === last ? styles.stop : styles.letter} style={{ "--i": i } as CSSProperties}>
          <path d={d} transform="matrix(1 0 0 -1 0 290)" />
        </g>
      ))}
    </svg>
  )
}
