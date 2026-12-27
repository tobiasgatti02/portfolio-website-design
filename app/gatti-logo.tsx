"use client"

import styles from "./portfolio.module.css"
import { isSettled, useAppear } from "./use-appear"

const KITTEN = "M64.8 30.9C66 33 66.7 35.6 68.6 37.3C70.5 38.9 73.1 40 75.6 39.9C79.9 39.9 83.9 38 88 36.9C87.6 40.7 88 44.6 86.7 48C85.6 51 83.2 53.1 80.8 54.8C79 56.5 74.4 57.1 75 59.5C76.1 63.2 81.6 63.9 84 67C86.5 70.2 88.7 74 89.5 78C90.1 81.3 90.1 85.4 88 88C85.7 90.8 81.5 91.5 78 92C72.7 92.8 67.3 92.9 62 92C59.1 91.5 55.1 90.8 54 88C52.5 84.3 55 80 55.5 76C55.9 72.7 55.5 69.2 56.5 66C57.4 63.4 61.1 61.8 61 58.9C61.2 55.1 57.7 52.6 58 48.1C58.5 44 59.5 40.8 60.5 37.9C61.5 35.4 63.3 33.3 64.8 30.9Z"
const CAT = "M30.5 6.6C31.9 9.3 32.4 12.7 34.7 14.8C36.8 16.9 39.9 18.4 43 18.5C47 18.5 50.8 16.3 54.7 15.2C54.4 19 54.8 23 53.8 26.8C53 30.1 51.5 33.3 49.2 35.6C47.1 37.6 42.6 38.2 42.1 41.1C41.9 45 45.6 48.2 47 52C48.7 56.6 50.6 61.2 51.5 66C52.3 70.6 52.9 75.4 52 80C51.3 83.7 50.1 87.9 47 90C43.4 92.5 38.4 92.4 34 92.5C28.3 92.7 22.3 93.1 17 91C13.1 89.4 9.4 86 8 82C6.3 77.3 7.3 71.9 8.5 67C9.7 62 12.6 57.5 15 53C17.1 49.2 21.6 46.3 22 41.8C22.8 37.2 18.9 33.4 19.7 28.3C20.3 23.7 21.7 19.7 23.5 16.2C25.2 12.6 28.2 9.8 30.5 6.6Z"
const STRIPES = "M25.6 52.7C25.4 53 25.5 53.3 25.7 53.5C27.9 55.4 29.7 58.8 32.6 58.7C35.8 58.6 37.8 55 40.3 53C40.5 52.8 40.6 52.5 40.4 52.2C40.3 52 39.9 51.9 39.7 52C37.2 52.9 35.1 55.2 32.4 55.3C30.2 55.4 28.4 53.3 26.3 52.5C26.1 52.4 25.7 52.5 25.6 52.7ZM21.5 62.3C21.4 62.5 21.5 62.9 21.8 63C25.1 65.1 28.2 69.2 32.1 68.9C36.6 68.6 39.7 64.1 43.3 61.5C43.5 61.4 43.6 61 43.4 60.8C43.3 60.5 43 60.4 42.7 60.5C39 61.9 35.8 64.8 31.9 65.1C28.5 65.3 25.5 62.8 22.2 62C22 61.9 21.6 62.1 21.5 62.3Z"
const TAIL = "M35.6 83.2C35.2 84.5 36 86.2 37.1 86.9C41.5 89.4 46.4 91.7 51.5 92.5C56.9 93.3 62.6 92.7 67.9 91.4C72.8 90.2 77.7 88.2 81.4 84.9C84.3 82.3 85.7 78.2 86.8 74.4C87.2 73.3 86.7 71.7 85.7 71C84.7 70.4 83 70.8 82.2 71.6C79.8 73.6 79.1 77.2 76.6 79.1C73.5 81.4 69.8 82.8 66.1 83.6C61.6 84.6 57 84.9 52.5 84.5C47.8 84.1 43.6 81.5 38.9 81.1C37.6 81 36 82 35.6 83.2Z"
/** Dry strokes laid over each cat, following its back: light where the sun reaches, dark on the far side. */
const LIGHT = "M17.5 88C11 79 12.5 68 18.5 58M25 90C20 82 20 74 23 68M28 34C24.5 31 24 27 25.5 22"
const SHADE = "M46.5 86C49.5 77 48.5 67 44 57M38.5 90C42.5 84 43 77 41 71M44 33C46.5 29 47.5 26 47.5 22"
const KITTEN_LIGHT = "M61.5 88C58 81 58.5 74 62 67M64 52C61.5 49 61 46 62 42"
const KITTEN_SHADE = "M83.5 87C87 81 86 74 81.5 68M80 52C82 49 83 46 83 42"
/** The tail, a little larger, in the colour of the page: the gap that cut paper leaves around it. */
const GAP = "M34.4 82.8C33.8 84.7 35 87.2 36.6 88.3C41 91.3 46 93.6 51.3 94.5C56.9 95.4 62.9 94.8 68.4 93.3C73.5 92 78.7 89.9 82.6 86.3C85.6 83.5 87.1 79.2 88 75.2C88.4 73.4 87.8 71 86.3 70C84.8 69.1 82.5 69.8 81 70.8C78.6 72.5 77.8 76 75.4 77.7C72.5 79.7 69 80.9 65.6 81.7C61.4 82.6 57 82.9 52.7 82.5C48.2 82.2 43.9 79.6 39.4 79.7C37.4 79.7 35 81 34.4 82.8Z"

/** "Gatti" is Italian for "cats". They sit with their backs to us, heads turned to the landscape; the tail closes the hug; hovering only stirs the tail. */
export function GattiLogo() {
  const [ref, state] = useAppear<SVGSVGElement>("play")

  const stir = () => {
    if (!ref.current || !isSettled(ref.current)) return
    ref.current.querySelectorAll(`.${styles.root}`).forEach((tail) => tail.animate(
      { transform: ["rotate(0)", "rotate(-9deg)", "rotate(1deg)", "rotate(-5deg)", "rotate(0)"] },
      { duration: 1500, easing: "ease-in-out" },
    ))
  }

  return (
    <svg ref={ref} className={styles.gatti} data-state={state} viewBox="0 0 100 100" aria-hidden="true" onPointerEnter={stir}>
      <g className={styles.kitten}>
        <g filter="url(#brush)" fill="none" strokeLinecap="round" strokeWidth="3">
          <path fill="#e2a02f" d={KITTEN} />
          <path stroke="#f2c266" d={KITTEN_LIGHT} />
          <path stroke="#c5811f" d={KITTEN_SHADE} />
        </g>
      </g>
      {/* The gap goes under the big cat and the tail over it; both move as one. */}
      <g className={styles.tail}><path className={styles.root} fill="var(--ground)" d={GAP} /></g>
      <g className={styles.cat}>
        <g filter="url(#brush)" fill="none" strokeLinecap="round" strokeWidth="3.4">
          <path fill="#b5492a" d={CAT} />
          <path stroke="#d0704a" d={LIGHT} />
          <path stroke="#8f3519" d={SHADE} />
          <path fill="#fbeed2" d={STRIPES} />
        </g>
      </g>
      <g className={styles.tail}><path className={styles.root} fill="#b5492a" filter="url(#brush)" d={TAIL} /></g>
    </svg>
  )
}
