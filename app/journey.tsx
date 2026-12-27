"use client"

import { useEffect, useRef, useState } from "react"
import styles from "./portfolio.module.css"

// Where each page looks, as a fraction of the panorama's width. See scripts/panorama/paint.js.
const VIEWS = [1976, 3648, 5320, 6992, 8664].map((x) => x / 10640)

/** The painted coast fixed above the pages, and the navigation below them. Scrolling walks along the coast. */
export function Journey({ pages, label }: { pages: { id: string; name: string }[]; label: string }) {
  const stripRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const strip = stripRef.current
    if (!strip) return
    const sections = pages.map(({ id }) => document.getElementById(id)).filter((el) => el !== null)
    let frame = 0
    const update = () => {
      frame = 0
      const y = window.scrollY, last = sections.length - 1
      let i = 0
      while (i < last && sections[i + 1].offsetTop <= y + 1) i++
      const span = i < last ? sections[i + 1].offsetTop - sections[i].offsetTop : 1
      const t = i < last ? Math.min(1, Math.max(0, (y - sections[i].offsetTop) / span)) : 0
      const view = VIEWS[i] + ((VIEWS[i + 1] ?? VIEWS[i]) - VIEWS[i]) * t
      const width = strip.offsetWidth, screen = document.documentElement.clientWidth
      const x = Math.min(Math.max(0, view * width - screen / 2), Math.max(0, width - screen))
      strip.style.transform = `translate3d(${-x}px, 0, 0)`
      setActive(Math.round(i + t))
    }
    const schedule = () => { frame ||= requestAnimationFrame(update) }
    update()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [pages])

  return <>
    <div className={styles.window} aria-hidden="true">
      <div ref={stripRef} className={styles.strip}>
        {[0, 1, 2, 3, 4].map((n) => <img key={n} src={`/panorama/${n}.webp`} alt="" width={2128} height={760} fetchPriority={n < 2 ? "high" : "low"} />)}
      </div>
    </div>
    <nav className={styles.nav} aria-label={label}>
      {pages.map(({ id, name }, i) => <a key={i} href={`#${id}`} aria-current={active === i ? "true" : undefined}><span data-text>{name}</span></a>)}
    </nav>
  </>
}
