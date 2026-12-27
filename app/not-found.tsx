import type { Metadata } from "next"
import { headers } from "next/headers"
import Link from "next/link"
import { goudy } from "./font"
import { GattiLogo } from "./gatti-logo"
import { BrushFilter } from "./tile-icon"
import styles from "./portfolio.module.css"

export const metadata: Metadata = { title: "404 | Tobias Gatti", robots: { index: false } }

const copy = {
  es: { title: "Acá no hay nada, sólo mar.", body: "Los Gatti tampoco encontraron esta página.", home: "Volver al inicio" },
  en: { title: "Nothing here but the sea.", body: "Los Gatti couldn’t find this page either.", home: "Back to the start" },
}

/** The end of the coast: the setting sun is the zero of the 404. */
export default async function NotFound() {
  const locale = (await headers()).get("x-page-locale") === "es" ? "es" : "en"
  const t = copy[locale]
  return (
    <div className={`${styles.page} ${styles.lost} ${goudy.className}`}>
      <BrushFilter />
      <div className={styles.sea} aria-hidden="true">
        <div className={styles.sunset}>{[3, 4].map((n) => <img key={n} src={`/panorama/${n}.webp`} alt="" width={2128} height={760} />)}</div>
        <span className={styles.four} data-digit="4" /><span className={styles.four} data-digit="4" />
        <span className={styles.voyage}><img src="/panorama/boat.webp" alt="" width={360} height={330} /></span>
        <GattiLogo />
      </div>
      <main>
        <h1><span className={styles.heard}>404. </span>{t.title}</h1>
        <p>{t.body} <Link href={`/${locale}`}>{t.home}</Link>.</p>
      </main>
    </div>
  )
}
