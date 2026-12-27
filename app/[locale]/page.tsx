import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { isLocale, type Locale } from "../locale"
import Portfolio from "../portfolio-page"

const SITE = "https://www.tobiasgatti.com"
const PERSON_ID = `${SITE}/#person`

const seo = {
  es: {
    title: "Tobias Gatti | Product Engineer en Firmaway",
    description:
      "Tobias Gatti, Product Engineer en Firmaway, donde creó la célula de IA. Ingeniería en Sistemas (UNS, Argentina) y Universität Graz. Producto, arte e ingeniería.",
    jobTitle: "Product Engineer",
    imageAlt: "Dos gatos pintados, sentados en el pasto, miran el atardecer sobre el mar. Tobias Gatti, Product Engineer en Firmaway.",
    personDescription:
      "Product Engineer en Firmaway, donde creó la célula de IA y un agente que resuelve tickets de soporte de punta a punta. Desarrollo full stack e IA aplicada con Next.js, React, TypeScript, Node.js y PostgreSQL.",
    fabrica: "Estudio virtual donde arquitectos comparten modelos 3D con sus clientes, organizan proyectos y presupuestos, y trabajan juntos en canvases en tiempo real.",
    tolio: "App de economía colaborativa para alquilar herramientas y contratar servicios entre vecinos. Fue la tesis de grado de Tobias Gatti en la UNS (2025). Discontinuada.",
  },
  en: {
    title: "Tobias Gatti | Product Engineer at Firmaway",
    description:
      "Tobias Gatti, Product Engineer at Firmaway and founder of its AI cell. Systems Engineering (UNS, Argentina) and Universität Graz. Product, art and engineering.",
    jobTitle: "Product Engineer",
    imageAlt: "Two painted cats sit on the grass watching the sun set over the sea. Tobias Gatti, Product Engineer at Firmaway.",
    personDescription:
      "Product Engineer at Firmaway, creator of its AI cell and of an agent that resolves support tickets end to end. Full-stack development and applied AI with Next.js, React, TypeScript, Node.js and PostgreSQL.",
    fabrica: "A virtual studio where architects share 3D models with their clients, organise projects and budgets, and work together on real-time canvases.",
    tolio: "Sharing-economy app for renting tools and hiring services between neighbours. It was Tobias Gatti's degree thesis at UNS (2025). Discontinued.",
  },
} as const

const press = [
  { publisher: "Universidad Nacional del Sur", type: "NewsArticle", name: "“Conectar es crecer”: Se recibió de Ingeniero en Sistemas de la Información con una app de economía colaborativa", url: "https://www.enfoqueu.uns.edu.ar/conectar-es-crecer-se-recibio-de-ingeniero-en-sistemas-con-una-app-de-economia-colaborativa/" },
  { publisher: "BVC Noticias", type: "NewsArticle", name: "“Conectar es crecer”: Se recibió de Ingeniero en Sistemas con una app de economía colaborativa", url: "https://bvcnoticias.com.ar/2026/03/conectar-es-crecer-se-recibio-de-ingeniero-en-sistemas-con-una-app-de-economia-colaborativa/" },
  { publisher: "8000", type: "WebPage", name: "El audio del #OrgulloBahiense, marzo de 2026", url: "https://8000.ar/el-audio-del-orgullobahiense-3-2026/" },
]

function structuredData(locale: Locale) {
  const t = seo[locale]
  const pageUrl = `${SITE}/${locale}`
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: "Tobias Gatti",
        alternateName: ["Tobías Gatti", "tobiasgatti02"],
        givenName: "Tobias",
        familyName: "Gatti",
        url: SITE,
        email: "mailto:tobiasgatti02@gmail.com",
        jobTitle: t.jobTitle,
        worksFor: { "@type": "Organization", name: "Firmaway", url: "https://firmaway.us" },
        description: t.personDescription,
        sameAs: ["https://github.com/tobiasgatti02", "https://www.linkedin.com/in/tobias-gatti-610a83170", "https://x.com/mtobiasg"],
        alumniOf: [
          { "@type": "CollegeOrUniversity", name: "Universidad Nacional del Sur", sameAs: "https://en.wikipedia.org/wiki/Universidad_Nacional_del_Sur" },
          { "@type": "CollegeOrUniversity", name: "University of Graz", alternateName: "Universität Graz", sameAs: "https://en.wikipedia.org/wiki/University_of_Graz" },
        ],
        knowsAbout: [
          "Full-stack web development", "Next.js", "React", "TypeScript", "Node.js", "PostgreSQL", "tRPC",
          "Stripe payments", "WebSockets", "Web design", "Product engineering", "AI agents", "LLM integration", "Retrieval-augmented generation", "LLM evaluation", "Three.js",
        ],
        knowsLanguage: ["es", "en", "de"],
        mainEntityOfPage: { "@id": `${pageUrl}#profile` },
        subjectOf: press.map(({ publisher, type, name, url }) => ({ "@type": type, "@id": url, name, url, inLanguage: "es", publisher: { "@type": "Organization", name: publisher } })),
      },
      {
        "@type": "ProfilePage",
        "@id": `${pageUrl}#profile`,
        url: pageUrl,
        name: t.title,
        description: t.description,
        inLanguage: locale,
        isPartOf: { "@id": `${SITE}/#website` },
        mainEntity: { "@id": PERSON_ID },
        primaryImageOfPage: { "@type": "ImageObject", url: `${SITE}/panorama/share-${locale}.jpg`, width: 1200, height: 630, caption: t.imageAlt },
        dateModified: "2026-12-27",
      },
      {
        "@type": "WebSite",
        "@id": `${SITE}/#website`,
        url: SITE,
        name: "Tobias Gatti",
        inLanguage: ["en", "es"],
        publisher: { "@id": PERSON_ID },
      },
      {
        "@type": "WebApplication",
        "@id": "https://f4brica.app/#app",
        name: "F4brica",
        url: "https://f4brica.app",
        applicationCategory: "BusinessApplication",
        description: t.fabrica,
        contributor: { "@id": PERSON_ID },
      },
      {
        "@type": "CreativeWork",
        "@id": `${SITE}/#tolio`,
        name: "Tolio",
        dateCreated: "2025",
        creativeWorkStatus: "Discontinued",
        description: t.tolio,
        creator: { "@id": PERSON_ID },
        subjectOf: press.map(({ url }) => ({ "@id": url })),
      },
    ],
  }
}

export function generateStaticParams() { return [{ locale: "es" }, { locale: "en" }] }

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const es = locale === "es"
  const { title, description, imageAlt } = seo[locale]
  const image = { url: `/panorama/share-${locale}.jpg`, width: 1200, height: 630, alt: imageAlt }
  return {
    title,
    description,
    authors: [{ name: "Tobias Gatti", url: SITE }],
    creator: "Tobias Gatti",
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large", "max-video-preview": -1 } },
    alternates: { canonical: `/${locale}`, languages: { es: "/es", en: "/en", "x-default": "/" } },
    openGraph: {
      title, description, url: `${SITE}/${locale}`, siteName: "Tobias Gatti", type: "profile",
      firstName: "Tobias", lastName: "Gatti", username: "tobiasgatti02",
      locale: es ? "es_AR" : "en_US", alternateLocale: es ? ["en_US"] : ["es_AR"], images: [image],
    },
    twitter: { card: "summary_large_image", title, description, site: "@mtobiasg", creator: "@mtobiasg", images: [{ url: image.url, alt: imageAlt }] },
  }
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(locale)).replace(/</g, "\\u003c") }} />
    <Portfolio locale={locale} titles={{ es: seo.es.title, en: seo.en.title }} />
  </>
}
