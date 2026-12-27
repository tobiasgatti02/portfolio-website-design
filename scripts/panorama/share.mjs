// Composes the 1200x630 share images: Los Gatti on the grass, watching the panorama's sunset.
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs"
import { execFileSync } from "node:child_process"
import { tmpdir } from "node:os"
import { join, dirname } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const here = dirname(fileURLToPath(import.meta.url)), out = join(here, "../../public/panorama")
const chrome = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const logo = readFileSync(join(here, "../../app/gatti-logo.tsx"), "utf8")
const path = (name) => logo.match(new RegExp(`const ${name} = "([^"]+)"`))[1]
const slice = (i) => pathToFileURL(join(out, `${i}.webp`)).href
// Blades in front of the paws, placed by a fixed sequence so every run paints the same grass.
const blades = Array.from({ length: 70 }, (_, i) => {
  const r = (n) => Math.abs(Math.sin((i + 1) * n) * 43758.5453) % 1
  const x = 2 + r(12.9) * 92, y = 97 + r(78.2) * 5, h = 5 + r(37.7) * 7
  return `<path stroke="${["#8f9a45", "#b3a95a", "#6f8a3c", "#c9bd78", "#a7ad57"][i % 5]}" d="M${x.toFixed(1)} ${y.toFixed(1)}q${(r(5.3) * 2 - 1).toFixed(1)} ${(-h * .6).toFixed(1)} ${(r(9.1) * 5 - 2.5).toFixed(1)} ${(-h).toFixed(1)}"/>`
}).join("")
const roles = { es: "Product Engineer en Firmaway", en: "Product Engineer at Firmaway" }

const page = (role) => `<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sorts+Mill+Goudy:ital@0;1&display=block">
<style>
  * { margin: 0 } body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #eef1ea; font-family: "Sorts Mill Goudy"; color: #24478f }
  .sky { position: absolute; top: 0; left: -1312px; display: flex; height: 650px } .sky img { display: block; height: 650px }
  .cats { position: absolute; left: 372px; bottom: 14px; width: 270px; height: 270px; overflow: visible }
  .name { position: absolute; left: 72px; top: 58px }
  h1 { font-size: 82px; font-weight: 400; line-height: 1; letter-spacing: .14em; text-transform: uppercase; white-space: nowrap }
  p { margin-top: 16px; font-size: 38px; font-style: italic; letter-spacing: .02em; color: #2b3653 }
</style>
<svg width="0" height="0" style="position:absolute"><filter id="brush" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="1.6"/></filter></svg>
<div class="sky"><img src="${slice(3)}"><img src="${slice(4)}"></div>
<svg class="cats" viewBox="0 0 100 100" fill="none" stroke-linecap="round">
  <g filter="url(#brush)" stroke-width="3"><path fill="#e2a02f" d="${path("KITTEN")}"/><path stroke="#f2c266" d="${path("KITTEN_LIGHT")}"/><path stroke="#c5811f" d="${path("KITTEN_SHADE")}"/></g>
  <path fill="#8f3519" opacity=".55" d="${path("GAP")}"/>
  <g filter="url(#brush)" stroke-width="3.4"><path fill="#b5492a" d="${path("CAT")}"/><path stroke="#d0704a" d="${path("LIGHT")}"/><path stroke="#8f3519" d="${path("SHADE")}"/><path fill="#fbeed2" d="${path("STRIPES")}"/></g>
  <path fill="#b5492a" filter="url(#brush)" d="${path("TAIL")}"/>
  <g stroke-width=".9">${blades}</g>
</svg>
<div class="name"><h1>Tobias Gatti</h1><p>${role}</p></div>`

const tmp = mkdtempSync(join(tmpdir(), "share-"))
for (const [locale, role] of Object.entries(roles)) {
  const html = join(tmp, `${locale}.html`), png = join(tmp, `${locale}.png`)
  writeFileSync(html, page(role))
  execFileSync(chrome, ["--headless=new", `--user-data-dir=${join(tmp, locale)}`, "--allow-file-access-from-files", "--hide-scrollbars", "--window-size=1200,630", "--virtual-time-budget=8000", `--screenshot=${png}`, pathToFileURL(html).href], { stdio: "ignore", timeout: 40000 })
  execFileSync("magick", [png, "-strip", "-quality", "86", join(out, `share-${locale}.jpg`)])
}
rmSync(tmp, { recursive: true, force: true })
