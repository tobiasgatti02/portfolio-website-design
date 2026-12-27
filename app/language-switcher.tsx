"use client"

import Link from "next/link"
import type { Locale } from "./locale"

export function LanguageSwitcher({ locale, base, className, onChange }: { locale: Locale; base: string; className?: string; onChange?: (locale: Locale) => void }) {
  return <nav className={className} aria-label={locale === "es" ? "Seleccionar idioma" : "Select language"}>
    {(["ES", "EN"] as const).map((label) => {
      const value = label.toLowerCase() as Locale
      return <Link key={value} href={`${base}/${value}`} hrefLang={value} lang={value} aria-current={locale === value ? "page" : undefined}
        onClick={(event) => {
          document.cookie = `tg-lang=${value}; Path=/; Max-Age=31536000; SameSite=Lax`
          // With onChange the page swaps its own words; a click meant for a new tab still follows the link.
          if (!onChange || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          onChange(value)
        }}>
        {label}
      </Link>
    })}
  </nav>
}
