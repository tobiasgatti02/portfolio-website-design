"use client"

import { useRef } from "react"
import { Detail } from "./detail"
import { FabricaLogo } from "./fabrica-logo"
import { SideProject } from "./side-project"
import { FirmawayLogo } from "./firmaway-logo"
import { goudy } from "./font"
import { GattiLogo } from "./gatti-logo"
import { Journey } from "./journey"
import { LanguageSwitcher } from "./language-switcher"
import { Letter } from "./letter"
import type { Locale } from "./locale"
import { Note } from "./note"
import { BrushFilter, SadFace, TileIcon } from "./tile-icon"
import { useLanguage } from "./use-language"
import styles from "./portfolio.module.css"

const social = (name: "linkedin" | "github" | "x", label: string, href: string, after: number) => (
  <a className={`${styles.social} ${styles[name]}`} href={href} title={label} target="_blank" rel="me noopener noreferrer"><span className={styles.heard}>{label}</span><TileIcon name={name} after={after} /></a>
)
const linkedin = social("linkedin", "LinkedIn", "https://www.linkedin.com/in/tobias-gatti-610a83170", 0)
const github = social("github", "GitHub", "https://github.com/tobiasgatti02", 0.4)
const twitter = social("x", "Twitter", "https://x.com/mtobiasg", 0.8)
const firmaway = <a href="https://firmaway.us" target="_blank" rel="noopener noreferrer"><span className={styles.heard}>Firmaway</span><FirmawayLogo initial="play" /></a>

const press = (name: string, href: string) => <a href={href} target="_blank" rel="noopener noreferrer">{name}</a>
const uns = press("UNS", "https://www.enfoqueu.uns.edu.ar/conectar-es-crecer-se-recibio-de-ingeniero-en-sistemas-con-una-app-de-economia-colaborativa/")
const bvc = press("BVC Noticias", "https://bvcnoticias.com.ar/2026/03/conectar-es-crecer-se-recibio-de-ingeniero-en-sistemas-con-una-app-de-economia-colaborativa/")
const ocho = press("8000", "https://8000.ar/el-audio-del-orgullobahiense-3-2026/")

const copy = {
  es: {
    nav: "Páginas",
    pages: [{ id: "inicio", name: "Inicio" }, { id: "producto", name: "Producto" }, { id: "nortes", name: "Nortes" }, { id: "trabajo", name: "Trabajo" }, { id: "contacto", name: "Contacto" }],
    at: "en",
    note: "Une producto e ingeniería: entiende el problema, diseña la solución y la lleva a producción.",
    studies: "Estudié Ingeniería en Sistemas en la UNS, en Argentina, y en 2026 estudié en la Universität Graz, en Austria. Construyo productos de punta a punta, del problema del cliente a producción.",
    beauty: <>Soy un obsesionado por el producto y por su belleza. Me gustan los <Detail word="detalles" />.</>,
    norths: "Además de mi veta técnica, trabajo con procesos creativos. Mis dos nortes son el arte, con todo lo que implica, y la ingeniería.",
    work: [
      { name: "Firmaway", href: "https://firmaway.us", dates: "nov 24’ – hoy", body: <>Creé la <Note term="célula de IA" note="Un equipo especializado en IA aplicada, que investiga todo el tiempo qué sumar a Firmaway." /> y un agente que resuelve tickets de soporte de punta a punta. Además, <Note term="Firmaway Capital" note="Firmaway como billetera virtual, para generar rendimientos." />, un <Note term="chatbot interno" note="Responde preguntas del negocio, da contexto y consulta información de clientes." /> y Balancito, contabilidad con IA.</> },
      { name: "F4brica", href: "https://f4brica.app", dates: "26’", body: "Un estudio virtual donde arquitectos comparten modelos 3D con sus clientes, organizan proyectos y presupuestos, y trabajan juntos en canvases en tiempo real." },
      { name: "Tolio", closed: "ya no existe", dates: "25’", body: <>Fue la primera app de economía colaborativa en Argentina, y también mi tesis. La discontinué por falta de tiempo. Salió en la {uns}, {bvc} y {ocho}.</> },
    ],
    more: "+ 6 webs y brandings para empresas",
    contact: <>Mi correo es <Letter locale="es" />. También estoy en {linkedin}, {github} y {twitter}, y acá está mi <a href="/TobiasGatti_Cv.pdf" download>CV</a>.</>,
  },
  en: {
    nav: "Pages",
    pages: [{ id: "home", name: "Home" }, { id: "product", name: "Product" }, { id: "compass", name: "Compass" }, { id: "work", name: "Work" }, { id: "contact", name: "Contact" }],
    at: "at",
    note: "Joins product and engineering: understands the problem, shapes the solution and ships it.",
    studies: "I studied Systems Engineering at UNS, in Argentina, and at Universität Graz, in Austria, in 2026. I build products end to end, from the customer’s problem to production.",
    beauty: <>I’m obsessed with product and its beauty. I love the <Detail word="details" />.</>,
    norths: "Alongside my technical side, I work through creative processes. I steer by two norths: art, with everything it implies, and engineering.",
    work: [
      { name: "Firmaway", href: "https://firmaway.us", dates: "Nov 24’ – now", body: <>I created the <Note term="AI cell" note="A team specialised in applied AI, always researching what to bring into Firmaway." /> and an agent that resolves support tickets end to end. Also <Note term="Firmaway Capital" note="Firmaway as a digital wallet, for earning returns." />, an <Note term="internal chatbot" note="Answers questions about the business, gives context and looks up customer information." /> and Balancito, AI-powered accounting.</> },
      { name: "F4brica", href: "https://f4brica.app", dates: "26’", body: "A virtual studio where architects share 3D models with their clients, organise projects and budgets, and work together on real-time canvases." },
      { name: "Tolio", closed: "no longer exists", dates: "25’", body: <>It was Argentina’s first sharing-economy app, and also my thesis. I discontinued it for lack of time. Featured by {uns}, {bvc} and {ocho}.</> },
    ],
    more: "+ 6 websites and brandings for companies",
    contact: <>My email is <Letter locale="en" />. I am also on {linkedin}, {github} and {twitter}, and here is my <a href="/TobiasGatti_Cv.pdf" download>CV</a>.</>,
  },
}

export default function Portfolio({ locale: initial, titles }: { locale: Locale; titles: Record<Locale, string> }) {
  const root = useRef<HTMLDivElement>(null)
  const [locale, changeLanguage] = useLanguage(initial, titles, root)
  const t = copy[locale]
  const [home, product, compass, work, contact] = t.pages
  return (
    <div ref={root} className={`${styles.page} ${goudy.className}`}>
      <BrushFilter />
      <Journey pages={t.pages} label={t.nav} />
      <LanguageSwitcher locale={locale} base="" className={styles.languages} onChange={(next) => {
        // The same page has a different anchor in each language.
        const page = copy[next].pages[t.pages.findIndex(({ id }) => `#${id}` === window.location.hash)]
        changeLanguage(next, page ? `#${page.id}` : "")
      }} />
      <main>
        <section id={home.id}>
          <h1>Tobias Gatti<GattiLogo /></h1>
          <div className={styles.intro}>
            <p className={styles.role}><Note term="Product Engineer" note={t.note} /> <span className={styles.at} data-text>{t.at}<span data-word={copy.es.at} aria-hidden="true" /><span data-word={copy.en.at} aria-hidden="true" /></span> {firmaway}</p>
            <p data-text>{t.studies}</p>
          </div>
        </section>
        <section id={product.id} aria-label={product.name}><h2 className={styles.heard}>{product.name}</h2><p className={styles.line} data-text>{t.beauty}</p></section>
        <section id={compass.id} aria-label={compass.name}><h2 className={styles.heard}>{compass.name}</h2><p className={styles.line} data-text>{t.norths}</p></section>
        <section id={work.id} aria-label={work.name}><h2 className={styles.heard}>{work.name}</h2>
          <ul>
            {t.work.map(({ name, href, closed, dates, body }) => (
              <li key={name}>
                {name === "Firmaway"
                  ? <a href={href} target="_blank" rel="noopener noreferrer"><span className={styles.heard}>Firmaway</span><FirmawayLogo /></a>
                  : <SideProject after={closed ? 2.3 : 1.9}>
                      {closed
                        ? <span className={styles.closed}><s>{name}</s><SadFace label={closed} /></span>
                        : <a href={href} target="_blank" rel="noopener noreferrer"><FabricaLogo /></a>}
                    </SideProject>}
                <span className={styles.dates} data-text>{dates}</span>
                <span data-text>{body}</span>
              </li>
            ))}
            <li className={styles.more} data-text>{t.more}</li>
          </ul>
        </section>
        <section id={contact.id} aria-label={contact.name}><h2 className={styles.heard}>{contact.name}</h2>
          <p className={styles.line} data-text>{t.contact}</p>
        </section>
      </main>
    </div>
  )
}
