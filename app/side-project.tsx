"use client"

import type { CSSProperties, ReactNode } from "react"
import styles from "./portfolio.module.css"
import { useAppear } from "./use-appear"

/** Marks a project as a side-project: "side" runs in from the left and shoves the name aside, and both settle with a small bounce. */
export function SideProject({ children, after }: { children: ReactNode; after: number }) {
  const [ref, state] = useAppear<HTMLSpanElement>()
  return (
    <span ref={ref} className={styles.side} data-state={state} style={{ "--after": `${after}s` } as CSSProperties}>
      <span className={styles.heard}>side-project: </span>
      <span className={styles.runs} aria-hidden="true">side</span><span className={styles.shoved}>{children}</span>
    </span>
  )
}
