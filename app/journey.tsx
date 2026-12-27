"use client"

import { useEffect, useRef, useState } from "react"
import styles from "./portfolio.module.css"

// Where each page looks, as a fraction of the panorama's width. See scripts/panorama/paint.js.
const VIEWS = [1976, 3648, 5320, 6992, 8664].map((x) => x / 10640)

/** The painted coast fixed above the pages, and the navigation below them. Scrolling walks along the coast. */
export function Journey({ pages, label }: { pages: { id: string; name: string }[]; label: string }) {
  const stripRef = useRef<HTMLDivElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)

  // The address always names the page on screen, so a refresh opens that page and not the last one tapped in the menu.
  // Restoring the scroll is left to the address too.
  useEffect(() => {
    history.scrollRestoration = "manual"
    const [entry] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[]
    if (entry && entry.type !== "navigate") {
      const page = document.getElementById(window.location.hash.slice(1)) ?? document.querySelector("main section")
      page?.scrollIntoView({ behavior: "instant", block: "start" })
    }
    return () => { history.scrollRestoration = "auto" }
  }, [])

  useEffect(() => {
    const strip = stripRef.current
    if (!strip) return
    const sections = pages.map(({ id }) => document.getElementById(id)).filter((el) => el !== null)
    const links = [...(navRef.current?.querySelectorAll("a") ?? [])], boat = navRef.current?.querySelector<HTMLElement>("[data-boat]")
    let frame = 0, settled = 0, sailed = 0
    // The document scrolls, or on touch screens the frame around the pages does. The other one stays at 0.
    const frameOfPages = document.querySelector("main")
    const scrolled = () => window.scrollY + (frameOfPages?.scrollTop ?? 0)
    sailed = scrolled()
    const update = () => {
      frame = 0
      const y = scrolled(), last = sections.length - 1
      let i = 0
      while (i < last && sections[i + 1].offsetTop <= y + 1) i++
      const span = i < last ? sections[i + 1].offsetTop - sections[i].offsetTop : 1
      const t = i < last ? Math.min(1, Math.max(0, (y - sections[i].offsetTop) / span)) : 0
      const view = VIEWS[i] + ((VIEWS[i + 1] ?? VIEWS[i]) - VIEWS[i]) * t
      const width = strip.offsetWidth, screen = document.documentElement.clientWidth
      const x = Math.min(Math.max(0, view * width - screen / 2), Math.max(0, width - screen))
      strip.style.transform = `translate3d(${-x}px, 0, 0)`
      // The veils over the text only exist between pages, so nothing at rest is ever faded.
      strip.closest<HTMLElement>(`.${styles.page}`)?.style.setProperty("--veil", String(Math.min(1, Math.min(t, 1 - t) * 12)))
      // The boat sails between the names as the coast goes by, and turns to face where it is heading.
      const centre = (n: number) => links[n].offsetLeft + links[n].offsetWidth / 2
      if (boat) {
        boat.style.transform = `translateX(${centre(i) + (i < last ? (centre(i + 1) - centre(i)) * t : 0)}px)`
        if (Math.abs(y - sailed) > 2) boat.toggleAttribute("data-back", y < sailed)
      }
      sailed = y
      setActive(Math.round(i + t))
      clearTimeout(settled)
      settled = window.setTimeout(() => {
        const hash = i + t < .5 ? "" : `#${sections[Math.round(i + t)].id}`
        // Next's own state is kept, which changes the address without rendering the page again.
        if (hash !== window.location.hash) window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search + hash)
      }, 250)
    }
    const schedule = () => { frame ||= requestAnimationFrame(update) }
    update()
    document.fonts.ready.then(schedule)
    window.addEventListener("scroll", schedule, { passive: true, capture: true })
    window.addEventListener("resize", schedule)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(settled)
      window.removeEventListener("scroll", schedule, { capture: true })
      window.removeEventListener("resize", schedule)
    }
  }, [pages])

  return <>
    <div className={styles.window} aria-hidden="true">
      <div ref={stripRef} className={styles.strip}>
        {[0, 1, 2, 3, 4].map((n) => <img key={n} src={`/panorama/${n}.webp`} alt="" width={2128} height={760} fetchPriority={n < 2 ? "high" : "low"} />)}
      </div>
    </div>
    <nav ref={navRef} className={styles.nav} aria-label={label}>
      {pages.map(({ id, name }, i) => <a key={i} href={`#${id}`} aria-current={active === i ? "true" : undefined}><span data-text>{name}</span></a>)}
      <span className={styles.boat} data-boat aria-hidden="true"><img src="/panorama/boat.webp" alt="" width={360} height={330} /></span>
    </nav>
  </>
}
