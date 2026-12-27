// Paints what the word "detalles" is made of, bristle by bristle, large enough to hold up under its magnifying glass:
// materials.webp, one square of brushwork per letter, and tiles.webp, the course of tiles beneath it.
// Also boat.webp, the little boat that marks the current page in the navigation, and paper.webp, the sheet for writing a message.
import { writeFileSync, rmSync, mkdtempSync } from "node:fs"
import { execFileSync } from "node:child_process"
import { tmpdir } from "node:os"
import { join, dirname } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const out = join(dirname(fileURLToPath(import.meta.url)), "../../public/panorama")
const chrome = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const CELL = 336, TILE = 200, COURSE = 240, TILES = 10
// Dark to light, then an accent used sparingly, and the direction the brush follows.
const MATERIALS = [
  [["#16306f", "#2146a0", "#3563c4", "#5b86dc"], "#d99a35", 0.8], // glazed tile
  [["#7a2a11", "#a13f1c", "#c05628", "#d97c48"], "#e2a45c", 1.45], // roof
  [["#7a1546", "#a5235f", "#c93e80", "#e06fa5"], "#4f7a3e", 0.4], // bougainvillea
  [["#123f66", "#1b6088", "#3585a8", "#63aec6"], "#d8e6df", 0.05], // sea
  [["#142f23", "#24503a", "#3d7049", "#639259"], "#a8a24a", 1.4], // cypress
  [["#84390b", "#b0590f", "#cf7f20", "#e6a744"], "#b8405a", 0.1], // sunset
  [["#0f4640", "#19685d", "#34897a", "#62ad98"], "#d7a53c", 1.1], // dome
  [["#372b69", "#524190", "#7462b3", "#988ace"], "#cf7f8f", 0.5], // hills at dusk
]
const brush = `
c.lineCap = "round"
let s = 7; const R = () => (s = (s * 48271) % 2147483647) / 2147483647, pick = (a) => a[Math.floor(R() * a.length)]
const shade = (hex, by) => "rgb(" + [1, 3, 5].map((i) => Math.max(0, Math.min(255, parseInt(hex.slice(i, i + 2), 16) + by))).join() + ")"
// One loaded stroke: parallel bristles that start and lift at different moments, lit along one side.
const stroke = (x0, y0, x1, y1, w, color, bow = 0) => {
  const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l, bristles = Math.max(4, Math.round(w / 1.7)), tone = (R() - .5) * 18
  for (let b = 0; b < bristles; b++) {
    const across = (b + .5) / bristles - .5, o = across * w, from = R() * .12, to = 1 - R() * R() * .4 - Math.abs(across) * .12
    const at = (t) => [x0 + (x1 - x0) * t + nx * (o + bow * 4 * t * (1 - t)), y0 + (y1 - y0) * t + ny * (o + bow * 4 * t * (1 - t))]
    c.strokeStyle = shade(color, tone + (R() - .5) * 30 - across * 34); c.lineWidth = 2.3 + R() * 1.9; c.globalAlpha = .86 + R() * .14
    c.beginPath(); c.moveTo(...at(from)); c.quadraticCurveTo(...at((from + to) / 2), ...at(to)); c.stroke()
  }
}`
const leaf = `
// A petal: a flat underpainting, then bristles that open from the heart and close at the tip.
const leaf = (x0, y0, x1, y1, w, tones) => {
  const l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l, ny = (x1 - x0) / l
  const at = (t, o) => [x0 + (x1 - x0) * t + nx * o, y0 + (y1 - y0) * t + ny * o]
  c.globalAlpha = 1; c.fillStyle = tones[1]; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(...at(.55, w * .95), x1, y1); c.quadraticCurveTo(...at(.55, -w * .95), x0, y0); c.fill()
  for (let b = 0; b < 26; b++) {
    const o = (R() * 2 - 1) * w, from = R() * .3, to = .72 + R() * .3, bend = (t) => o * Math.sin(Math.PI * Math.min(1, t * .95 + .03)) * .52
    c.strokeStyle = shade(R() < .3 ? tones[0] : R() < .6 ? tones[2] : tones[1], (R() - .5) * 26 - o / w * 16); c.lineWidth = 2.4 + R() * 2.4; c.globalAlpha = .9
    c.beginPath(); c.moveTo(...at(from, bend(from)))
    for (let t = from + .1; t < to; t += .1) c.lineTo(...at(t, bend(t)))
    c.stroke()
  }
}`
const sheets = {
  materials: [CELL * MATERIALS.length, CELL, `
const S = ${CELL};
${JSON.stringify(MATERIALS)}.forEach(([tones, accent, angle], i) => {
  c.save(); c.beginPath(); c.rect(i * S, 0, S, S); c.clip(); c.globalAlpha = 1; c.fillStyle = tones[1]; c.fillRect(i * S, 0, S, S)
  for (let n = 0; n < 560; n++) {
    const x = (i + R()) * S, y = R() * S, a = angle + (R() - .5) * .7, l = 13 + R() * 20
    const color = n > 420 && R() < .06 ? accent : n < 200 ? pick(tones.slice(0, 3)) : pick(tones)
    stroke(x - Math.cos(a) * l, y - Math.sin(a) * l, x + Math.cos(a) * l, y + Math.sin(a) * l, 9 + R() * 8, color, (R() - .5) * 8)
  }
  c.restore()
})`],
  tiles: [TILE * TILES, COURSE, `
const T = ${TILE}, H = ${COURSE}, W = T * ${TILES}, M = H / 2, blue = ["#1d3c86", "#2850ab", "#3b67c4"], red = ["#9a3a1a", "#b84e27", "#cc6a3d"], green = ["#386b45", "#4c8455"], ochre = ["#d08f28", "#e6ad48"], glaze = ["#f4ecd8", "#faf4e4", "#ece3cf", "#f7efdc", "#e6e2da"]
c.fillStyle = glaze[0]; c.fillRect(0, 0, W, H)
for (let n = 0; n < 900; n++) { const x = R() * W, y = R() * H, a = (R() - .5) * 1.2; stroke(x, y, x + Math.cos(a) * 46, y + Math.sin(a) * 46, 16, pick(glaze)) }
for (let i = 0; i < ${TILES}; i++) {
  const x = (i + .5) * T, [petal, heart] = i % 2 ? [red, blue] : [blue, ochre], j = () => (R() - .5) * 7
  if (i) stroke(i * T + j() / 2, 26, i * T + j() / 2, H - 26, 4, "#b9b3a6")
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) stroke(x + dx * 80 + j(), M + dy * 76 + j(), x + dx * 50 + j(), M + dy * 47 + j(), 19, pick(i % 2 ? green : red))
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) leaf(x + dx * 8, M + dy * 8, x + dx * 82 + j(), M + dy * 79 + j(), 34, petal)
  for (let k = 0; k < 9; k++) { const a = R() * 6.3; stroke(x + Math.cos(a) * 9, M + Math.sin(a) * 9, x + Math.cos(a + 1.7) * 9, M + Math.sin(a + 1.7) * 9, 10, pick(heart), 4) }
}
for (const y of [11, H - 11]) for (let x = -20; x < W; x += 70 + R() * 40) stroke(x, y + (R() - .5) * 5, x + 135, y + (R() - .5) * 5, 15, pick(blue))`],
  paper: [1080, 960, `
const cream = ["#f3dcb2", "#eed5a8", "#f5e2bd", "#f1d8ab", "#ecd0a0"]
c.fillStyle = cream[0]; c.fillRect(34, 26, 1012, 908)
for (let row = 0; row < 3; row++) for (let y = 34; y < 940; y += 23) for (let x = 14 + R() * 20; x < 900; x += 210 + R() * 150) {
  const end = Math.min(1040 + R() * 26, x + 330 + R() * 260)
  stroke(x, y + (R() - .5) * 12, end, y + (R() - .5) * 14, 34, pick(cream), (R() - .5) * 8)
}
// A thin glaze over the strokes keeps the sheet quiet enough to read on.
c.globalCompositeOperation = "source-atop"; c.globalAlpha = .68; c.fillStyle = "#f4dfb8"; c.fillRect(0, 0, 1080, 960)`],
  boat: [360, 330, `
const shape = (d, tones, a, n, w) => {
  const path = new Path2D(d); c.save(); c.clip(path); c.globalAlpha = 1; c.fillStyle = tones[1]; c.fill(path)
  for (let i = 0; i < n; i++) { const x = R() * 360, y = R() * 330, b = a + (R() - .5) * .35; stroke(x - Math.cos(b) * 30, y - Math.sin(b) * 30, x + Math.cos(b) * 30, y + Math.sin(b) * 30, w, pick(tones), 3) }
  c.restore()
}
stroke(178, 14, 176, 238, 9, "#6d2a14")
shape("M188 22C236 82 276 146 296 214C262 222 224 222 188 216Z", ["#cf8a26", "#e6ac48", "#f1c876", "#dd9c38"], 1.35, 260, 17)
shape("M166 44C132 98 96 158 62 210C96 220 132 222 166 216Z", ["#c9791f", "#dc9a3a", "#ecbd66"], 1.95, 260, 17)
shape("M34 232C120 242 230 242 328 230C312 262 290 282 262 290H104C74 282 50 262 34 232Z", ["#8a3014", "#a9431f", "#c4602f"], .02, 220, 16)
stroke(40, 236, 322, 235, 9, "#e2a45c")
for (const [x, y, l] of [[14, 288, 120], [120, 296, 130], [232, 288, 112], [50, 308, 110], [178, 314, 120]]) stroke(x, y, x + l, y + (R() - .5) * 6, 15, pick(["#1b6088", "#3585a8", "#2850ab"]), 4)`],
}
await Promise.all(Object.entries(sheets).map(async ([name, [width, height, paint]]) => {
  const tmp = mkdtempSync(join(tmpdir(), `${name}-`)), html = join(tmp, "page.html"), png = join(tmp, "page.png")
  writeFileSync(html, `<!doctype html><style>*{margin:0}canvas{display:block}</style><canvas width="${width}" height="${height}"></canvas><script>
const c = document.querySelector("canvas").getContext("2d");${brush};${leaf};${paint}</script>`)
  execFileSync(chrome, ["--headless=new", `--user-data-dir=${join(tmp, "profile")}`, "--hide-scrollbars", "--default-background-color=00000000", `--window-size=${width},${height}`, `--screenshot=${png}`, pathToFileURL(html).href], { stdio: "ignore", timeout: 40000 })
  execFileSync("cwebp", ["-quiet", "-q", "78", "-m", "6", "-sharp_yuv", png, "-o", join(out, `${name}.webp`)])
  rmSync(tmp, { recursive: true, force: true })
}))
