"use client"

import { type RefObject, useEffect, useLayoutEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { isLocale, type Locale } from "./locale"

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect
const texts = (root: RefObject<HTMLElement | null>) => [...(root.current?.querySelectorAll<HTMLElement>("[data-text]") ?? [])]
const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches

/**
 * Changes language without leaving the page. Only the address changes, so everything painted stays mounted:
 * elements marked data-text fade, take their new words, and are brushed back in from the left.
 */
export function useLanguage(initial: Locale, titles: Record<Locale, string>, root: RefObject<HTMLElement | null>) {
  const segment = usePathname().split("/")[1]
  const locale = isLocale(segment) ? segment : initial
  const shown = useRef(locale)
  const leaving = useRef(false)

  useIsomorphicLayoutEffect(() => {
    if (shown.current === locale) return
    shown.current = locale
    leaving.current = false
    document.documentElement.lang = locale
    document.title = titles[locale]
    const maskImage = "linear-gradient(100deg, #000 44%, transparent 56%)"
    texts(root).forEach((element) => {
      element.getAnimations().forEach((animation) => animation.cancel())
      if (isStill()) return
      element.animate(
        [{ maskImage, maskSize: "250% 100%", maskPosition: "100% 0" }, { maskImage, maskSize: "250% 100%", maskPosition: "0 0" }],
        { duration: 800, easing: "cubic-bezier(.35, .1, .3, 1)" },
      )
    })
  }, [locale, titles, root])

  const change = async (next: Locale, hash: string) => {
    if (next === locale || leaving.current) return
    leaving.current = true
    if (!isStill()) {
      const fades = texts(root).map((element) => element.animate({ opacity: [1, 0] }, { duration: 200, easing: "ease-in", fill: "forwards" }))
      await Promise.allSettled(fades.map((fade) => fade.finished))
    }
    window.history.replaceState(null, "", `/${next}${hash}`)
  }

  return [locale, change] as const
}
