// Paints the portfolio's panorama: one coast, morning to sunset, in fine brushstrokes.
// Croatia -> Sitges -> Valencia -> Alicante -> open sea. Run with: node scripts/panorama/render.mjs
const H = 760, W = 10640, GROUND = "#eef1ea"
const cv = document.createElement("canvas"); cv.width = W; cv.height = H
const c = cv.getContext("2d"); c.lineCap = "round"; c.fillStyle = GROUND; c.fillRect(0, 0, W, H)
let s0 = 20261227
const R = () => { s0 = (s0 + 0x6d2b79f5) | 0; let t = Math.imul(s0 ^ (s0 >>> 15), 1 | s0); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const rr = (a, b) => a + (b - a) * R()
const pick = (a) => a[Math.floor(R() * a.length)]
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const P = (...a) => a.map(hex)
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ss = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t) }
const ramp = (stops, v) => { for (let i = 1; i < stops.length; i++) if (v <= stops[i][0]) return mix(stops[i - 1][1], stops[i][1], cl((v - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]))); return stops[stops.length - 1][1] }
const curve = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * ss(pts[i - 1][0], pts[i][0], x); return pts[pts.length - 1][1] }
const wob = (x, y = 0) => Math.sin(x * .013 + y * .021) + .6 * Math.sin(x * .031 - y * .017 + 2) + .4 * Math.sin(x * .071 + y * .05 + 5)
const css = (k, a = 1) => `rgba(${k.map((v) => Math.round(cl(v, 0, 255))).join(",")},${a})`

function dab(x, y, ang, len, w, col, jitter = 12, alpha = .92) {
  const j = (R() - .5) * 2 * jitter, t = (R() - .5) * jitter
  const k = [col[0] + j + t, col[1] + j, col[2] + j - t]
  const dx = Math.cos(ang) * len / 2, dy = Math.sin(ang) * len / 2, b = (R() - .5) * Math.min(5, len * .22)
  c.strokeStyle = css(k, alpha); c.lineWidth = w
  c.beginPath(); c.moveTo(x - dx, y - dy); c.quadraticCurveTo(x - dy / len * b * 2, y + dx / len * b * 2, x + dx, y + dy); c.stroke()
}
// Fill a shape, then cover it with strokes that follow its form.
function area(path, [x0, y0, x1, y1], col, ang, { len = 13, w = 2.6, cover = 1.9, jitter = 12, base = true, keep } = {}) {
  if (base) { c.fillStyle = css(col((x0 + x1) / 2, (y0 + y1) / 2)); c.fill(path) }
  const n = (x1 - x0) * (y1 - y0) / (len * w) * cover
  for (let i = 0; i < n; i++) {
    const x = rr(x0, x1), y = rr(y0, y1)
    if (!c.isPointInPath(path, x, y) || (keep && R() > keep(x, y))) continue
    dab(x, y, ang(x, y), len * rr(.6, 1.25), w * rr(.75, 1.25), col(x, y), jitter)
  }
}
const poly = (...p) => { const q = new Path2D(); p.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.closePath(); return q }
const box = (x, y, w, h) => poly([x, y], [x + w, y], [x + w, y + h], [x, y + h])
const V = () => Math.PI / 2 + (R() - .5) * .16, HZ = () => (R() - .5) * .14

// The line where the land in front begins.
const front = [[-20, 486], [900, 492], [1500, 540], [1980, 516], [2500, 500], [2850, 540], [3150, 610], [4300, 612], [4640, 546], [5000, 545], [5700, 545], [6300, 545], [7640, 545], [7900, 585], [8250, 690], [9250, 700], [9650, 610], [10100, 560], [W + 20, 540]]
const fy = (x) => curve(front, x) + wob(x * 1.6) * 4

// ---------- light through the day ----------
const day = (x) => cl((x - 1200) / (W - 3200))
const skyTop = [[0, hex("#a9cbd0")], [.45, hex("#86b4dc")], [.75, hex("#8fb0dd")], [1, hex("#a7a4cf")]]
const skyMid = [[0, hex("#cfe0d8")], [.45, hex("#b9d6e6")], [.78, hex("#ecd3c4")], [1, hex("#f1b48f")]]
const skyLow = [[0, hex("#f2e6cd")], [.45, hex("#f1ead6")], [.78, hex("#f6dcae")], [1, hex("#f8cf7e")]]
const HZN = 400, SUN = [8664, 318]
const sky = (x, y) => {
  const d = day(x), v = y / HZN
  let k = v < .55 ? mix(ramp(skyTop, d), ramp(skyMid, d), v / .55) : mix(ramp(skyMid, d), ramp(skyLow, d), (v - .55) / .45)
  const g = Math.exp(-Math.hypot((x - SUN[0]) / 520, (y - SUN[1]) / 210) * 1.5)
  return mix(k, hex("#fbd977"), g * .85)
}
for (let x = 0; x < W; x += 20) for (let y = 0; y < HZN + 10; y += 20) { c.fillStyle = css(sky(x + 10, y + 10)); c.fillRect(x, y, 21, 21) }
area(box(0, -10, W, HZN + 20), [0, -10, W, HZN + 12], sky, (x, y) => {
  const a = Math.atan2(y - SUN[1], x - SUN[0]) + Math.PI / 2, near = Math.exp(-Math.hypot(x - SUN[0], (y - SUN[1]) * 1.6) / 260)
  return near > .3 ? a + (R() - .5) * .3 : wob(x * .55, y * 1.6) * .2 + (R() - .5) * .2
}, { len: 24, w: 3.6, cover: 2.6, jitter: 9, base: false })

// clouds
for (const [cx, cy, s] of [[500, 130, 1], [1350, 90, .8], [2700, 150, 1.25], [3250, 70, .7], [4350, 120, 1.1], [5950, 95, 1], [6350, 190, .7], [7700, 110, 1.2], [9500, 150, 1.4], [10200, 80, 1]]) {
  const puffs = []
  for (let i = 0; i < 13; i++) { const u = (i / 12) * 2 - 1, r = (16 + 34 * Math.pow(1 - u * u, .8) * rr(.55, 1.15)) * s; puffs.push([cx + u * 205 * s, cy - r * .55, r * 1.35, r]) }
  for (const [px, py, pw, ph] of puffs.sort(() => R() - .5)) for (let i = 0; i < 150 * s + 40; i++) {
    const a = rr(0, 6.28), r = Math.sqrt(R()), x = px + Math.cos(a) * r * pw, y = Math.min(py + Math.sin(a) * r * ph, cy + rr(2, 9) * s)
    const under = cl(.5 + Math.sin(a) * r * .6 + ss(cy - 26 * s, cy + 6 * s, y) * .4 - .28)
    dab(x, y, a + 1.57 + rr(-.3, .3), rr(9, 17), rr(2.2, 3.6), mix(mix(hex("#fffaf0"), hex("#ffe3bd"), day(cx)), mix(hex("#b3bfdc"), hex("#d99aa0"), day(cx)), under * .8), 6, .85)
  }
}
// sun
{ const q = new Path2D(); q.arc(SUN[0], SUN[1], 58, 0, 7); area(q, [SUN[0] - 60, SUN[1] - 60, SUN[0] + 60, SUN[1] + 60], (x, y) => mix(hex("#fff3c4"), hex("#f7b84a"), ss(-50, 60, y - SUN[1])), (x, y) => Math.atan2(y - SUN[1], x - SUN[0]) + 1.57, { len: 14, w: 3, jitter: 6 }) }

// ---------- far coast ----------
function ridge(pts, base, tint, light, opt = {}) {
  const x0 = pts[0][0], x1 = pts[pts.length - 1][0], q = new Path2D(); q.moveTo(x0, HZN + 6)
  const top = (x) => curve(pts, x) + wob(x * 2.2) * 3
  for (let x = x0; x <= x1; x += 6) q.lineTo(x, top(x))
  q.lineTo(x1, HZN + 6)
  area(q, [x0, Math.min(...pts.map((p) => p[1])) - 8, x1, HZN + 6], (x, y) => {
    const sl = curve(pts, x + 12) - curve(pts, x - 12)
    return mix(mix(base, light, cl(.45 - sl * .035 + wob(x * 3, y * 3) * .18)), tint, ss(HZN - 60, HZN, y) * .5)
  }, (x) => Math.atan2(curve(pts, x + 12) - curve(pts, x - 12), 24) + (R() < .5 ? .5 : -.1), { len: 14, w: 2.8, jitter: 9, ...opt })
}
ridge([[-20, 300], [260, 262], [620, 318], [900, 280], [1300, 330], [1700, 296], [2200, 345], [2700, 372], [3150, 398]], hex("#7f97bd"), hex("#c3cfd2"), hex("#b9c4d6"))
ridge([[-20, 352], [420, 330], [900, 366], [1500, 346], [2050, 378], [2500, 398]], hex("#5d7f96"), hex("#9db7ab"), hex("#9cb89a"))
ridge([[4150, 398], [4500, 352], [4900, 330], [5400, 356], [5900, 318], [6300, 345], [6700, 398]], hex("#8b9cc4"), hex("#d8cfc9"), hex("#c5c3d3"))
ridge([[9400, 398], [9750, 350], [10100, 322], [10660, 300]], hex("#8f7fae"), hex("#e0a58f"), hex("#d7a2a2"))

// ---------- sea ----------
const seaCol = (x, y) => {
  const d = day(x), v = cl((y - HZN) / 250)
  const near = mix(hex("#6fb9b6"), hex("#86aebb"), d), far = mix(hex("#4c84ae"), hex("#3f63a8"), ss(.1, .6, d))
  let k = mix(far, near, Math.pow(v, .8))
  if (R() < .24) k = mix(k, hex("#dcebe4"), .5)
  if (R() < .16) k = mix(k, hex("#24478f"), .55)
  const spread = 34 + (y - HZN) * .62, g = Math.exp(-(((x - SUN[0]) / spread) ** 2))
  if (R() < g * .85) k = mix(hex("#ffe9a6"), hex("#f3a24f"), R())
  else if (d > .7 && R() < .2) k = mix(k, hex("#eeb596"), .6)
  return k
}
const fadeSea = (x, y) => 1 - ss(600 + wob(x) * 16, 742, y)
for (let y = HZN; y < 750; y += 1.5) {
  const z = ss(HZN, 720, y), n = W / (15 + z * 22) * .95
  for (let i = 0; i < n; i++) { const x = rr(0, W); if (y < fy(x) + 12 && R() < fadeSea(x, y)) dab(x, y + rr(-1, 1), wob(x, y) * .05 * z, rr(12, 20) + z * 22, 2 + z * 1.9, seaCol(x, y), 8) }
}
function boat(x, y, s, sail = "#fffaf0", hull = "#9c4023") {
  area(poly([x, y - 74 * s], [x + 40 * s, y - 10 * s], [x, y - 8 * s]), [x, y - 76 * s, x + 42 * s, y], (a) => mix(hex(sail), hex("#c9c6dc"), cl((a - x) / 60 / s)), () => 1.05, { len: 9, w: 2, jitter: 6 })
  area(poly([x - 5 * s, y - 62 * s], [x - 5 * s, y - 10 * s], [x - 27 * s, y - 10 * s]), [x - 28 * s, y - 64 * s, x, y], () => hex("#e3dbe2"), () => 2, { len: 8, w: 2, jitter: 6 })
  area(poly([x - 32 * s, y - 6 * s], [x + 42 * s, y - 6 * s], [x + 28 * s, y + 6 * s], [x - 22 * s, y + 6 * s]), [x - 33 * s, y - 8 * s, x + 43 * s, y + 8 * s], () => hex(hull), HZ, { len: 10, w: 2 })
  for (let i = 0; i < 46 * s; i++) dab(x + rr(-22, 30) * s, y + rr(8, 44) * s, HZ(), rr(8, 16), 2, mix(hex(sail), hex("#7fb2bd"), R() * .7), 8, .75)
}
boat(3010, 452, .7); boat(2790, 430, .42, "#fff3dc", "#24478f"); boat(8290, 462, .85, "#fff1d0", "#24478f"); boat(9080, 436, .55, "#ffe9c4", "#7a3a2a"); boat(9330, 424, .34, "#fff1d0", "#26324f"); boat(4330, 438, .5)

// ---------- buildings ----------
const LIT = hex("#fbf5e8"), SHADE = hex("#b6bcdb"), OCHRE = hex("#ecc98f"), ROSE = hex("#e7b08d"), TERRA = hex("#c0603a"), COB = hex("#2a4fa3")
function wall(x, y, w, h, col = LIT, shade = SHADE, side = .28) {
  area(box(x, y, w, h), [x, y, x + w, y + h], (a, b) => mix(col, shade, a > x + w * (1 - side) ? .8 : .06 + ss(y + h * .5, y + h, b) * .22), V, { len: 11, w: 2.4, jitter: 7 })
}
function roof(x, y, w, h, over = 5, col = TERRA) {
  area(poly([x - over, y], [x + w * .14, y - h], [x + w * .86, y - h], [x + w + over, y]), [x - over, y - h, x + w + over, y], (a, b) => mix(mix(col, hex("#e89a62"), .45 * R()), hex("#7c3b3f"), a > x + w * .74 ? .4 : 0), () => 1.45 + R() * .2, { len: 8, w: 2.3 })
  for (let a = x - over; a < x + w + over; a += 6) dab(a, y + 1, 0, 6, 2.4, hex("#8a4237"), 10)
}
function win(x, y, w, h, col = hex("#3c4c74"), arch = false) {
  const q = new Path2D(); if (arch) { q.moveTo(x, y + h); q.lineTo(x, y + w / 2); q.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); q.lineTo(x + w, y + h); q.closePath() } else q.rect(x, y, w, h)
  area(q, [x, y, x + w, y + h], () => col, V, { len: 7, w: 1.8, jitter: 10 })
  dab(x + w / 2, y + h + 1.5, 0, w + 3, 2, hex("#fff8ea"), 5)
}
function dome(cx, base, rx, ry, cols, ribs = 9) {
  const q = new Path2D(); q.ellipse(cx, base, rx, ry, 0, Math.PI, 0); q.closePath()
  area(q, [cx - rx, base - ry, cx + rx, base], (x, y) => {
    const u = (x - cx) / Math.max(4, rx * Math.sqrt(Math.max(.02, 1 - ((base - y) / ry) ** 2)))
    const k = Math.floor((Math.asin(cl(u, -1, 1)) / Math.PI + .5) * ribs)
    return mix(mix(cols[((k % cols.length) + cols.length) % cols.length], hex("#fff3d2"), cl(.45 - Math.abs(u + .38)) * 1.1), hex("#34406f"), ss(.35, 1.05, u) * .6)
  }, (x, y) => Math.PI / 2 + ((x - cx) / rx) * (.2 + (base - y) / ry), { len: 9, w: 2.1, cover: 2.6, jitter: 9 })
}
function leaves(cx, cy, rx, ry, cols, n, { len = 9, w = 3, light = hex("#e6d96a"), dark = hex("#2f4a4a") } = {}) {
  // A crown is many small tufts, each lit from the upper left, with sky between them.
  const small = rx < 40, tufts = small ? 1 : Math.round(9 + rx * ry / 420), list = []
  for (let i = 0; i < tufts; i++) {
    const a = rr(0, 6.28), r = Math.sqrt(R()) * .92, size = small ? 1 : rr(.2, .36)
    list.push(small ? [cx, cy, rx, ry] : [cx + Math.cos(a) * r * rx, cy + Math.sin(a) * r * ry * (Math.sin(a) > 0 ? .75 : 1.1), size * rx * .9, size * (rx * .35 + ry * .6)])
  }
  list.sort((a, b) => a[1] - b[1]).reverse()
  for (const [tx, ty, tw, th] of list) for (let i = 0; i < n / tufts; i++) {
    const a = rr(0, 6.28), r = Math.pow(R(), .6) * rr(.85, 1.12), u = Math.cos(a) * r, v = Math.sin(a) * r
    const l = cl(.5 - v * .42 - u * .22 - (ty - cy) / ry * .16 + (R() - .5) * .45), k = pick(cols)
    dab(tx + u * tw, ty + v * th, u * .9 + rr(-.7, .7) + (R() < .4 ? 1.3 : 0), len * rr(.5, 1.1), w * rr(.7, 1.2), l > .5 ? mix(k, light, (l - .5) * 1.1) : mix(k, dark, (.5 - l) * 1.35), 12)
  }
}
const GREEN = P("#6f8f3f", "#8aa545", "#4f7a4a", "#a3ae4e"), OLIVE = P("#8a9a62", "#6f8558", "#a7b07a"), BOUG = P("#d9447f", "#e86a9a", "#c12f6b", "#f08fae")
function cypress(x, y, h) { const w = h * .13; for (let i = 0; i < h * 5; i++) { const t = Math.pow(R(), .75), hw = w * Math.sin(Math.PI * Math.pow(t, .62)) * .95 + 1, u = rr(-1, 1); dab(x + u * hw, y - h * (1 - t), 1.57 + u * .22, rr(7, 13), 2.4, u < -.2 ? pick(P("#6b8a4c", "#54784a")) : pick(P("#2f5348", "#28453f", "#3c6248")), 9) } }
function palm(x, y, h, lean = 0) {
  for (let i = 0; i < h * 1.5; i++) { const t = R(); dab(x + lean * t * t + rr(-3.4, 3.4), y - h * t, rr(-.4, .4), 6, 2.2, pick(P("#8a6a4c", "#a98561", "#6a4f45")), 8) }
  const fronds = Array.from({ length: 19 }, (_, f) => -Math.PI * (-.08 + f / 18 * 1.16) + rr(-.07, .07)).sort(() => R() - .5)
  for (const a of fronds) {
    const L = h * rr(.3, .4), g = pick(P("#5d8a45", "#86a64a", "#35614c", "#a7b457", "#47724a")), at = (t) => [x + lean + Math.cos(a) * L * t, y - h + Math.sin(a) * L * t * .95 + t * t * L * .55]
    for (let i = 0; i < 26; i++) { const t = .08 + i / 26 * .92, [px, py] = at(t), [qx, qy] = at(t + .03), an = Math.atan2(qy - py, qx - px); dab(px, py, an, L * .06, 1.8, mix(g, hex("#e6d98a"), .3), 6); for (const sd of [-1, 1]) { const l = L * .27 * Math.sin(Math.PI * Math.pow(t, .7) * .9 + .2), b = an + sd * .75; dab(px + Math.cos(b) * l / 2, py + Math.sin(b) * l / 2, b, l, 1.7, sd * Math.cos(an) < 0 ? mix(g, hex("#dfe07a"), .3) : mix(g, hex("#27474a"), .3), 9) } }
  }
}
// ---------- Sitges: church on its headland ----------
{ const x = 3648
  const q = new Path2D(); q.moveTo(x - 400, 560); q.lineTo(x - 372, 505); q.lineTo(x - 300, 468); q.lineTo(x - 262, 420); q.lineTo(x + 420, 412); q.lineTo(x + 700, 430); q.lineTo(x + 860, 560); q.closePath()
  area(q, [x - 402, 408, x + 862, 562], (a, b) => mix(mix(hex("#dcb98c"), hex("#a78474"), cl(.4 + wob(a * 3, b * 4) * .35)), hex("#6e6f94"), ss(470, 560, b) * .55), (a, b) => 1.2 + wob(a, b) * .3, { len: 14, w: 3 })
  for (const [a, y, w, h, k] of [[220, 330, 86, 92, LIT], [300, 312, 74, 110, OCHRE], [368, 338, 92, 84, LIT], [454, 322, 70, 100, ROSE], [520, 346, 96, 80, LIT], [612, 366, 80, 64, OCHRE]]) { wall(x + a, y, w, h, k); roof(x + a, y, w, 18); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) win(x + a + 14 + i * w * .38, y + 18 + j * 34, 11, 18, i ^ j ? hex("#3c4c74") : COB) }
  // nave + facade
  wall(x - 90, 262, 250, 158, hex("#efc79a"), hex("#b48a92"), .2); roof(x - 90, 262, 250, 34)
  wall(x - 168, 268, 104, 154, hex("#f6d9ae"), hex("#c49a90"), .16)
  area(poly([x - 172, 270], [x - 116, 232], [x - 60, 270]), [x - 172, 230, x - 60, 270], () => hex("#eec596"), () => .5, { len: 9, w: 2.3 })
  { const r = new Path2D(); r.arc(x - 116, 300, 13, 0, 7); area(r, [x - 130, 286, x - 102, 314], () => hex("#475482"), () => rr(0, 3), { len: 6, w: 1.8 }) }
  win(x - 130, 356, 28, 64, hex("#5a4152"), true); for (let i = 0; i < 4; i++) win(x - 40 + i * 48, 300, 13, 42, hex("#475482"), true)
  // octagonal bell tower and its smaller companion
  wall(x - 232, 176, 66, 246, hex("#f3cfa0"), hex("#a9828f"), .34); wall(x - 224, 132, 50, 46, hex("#f8dcb2"), hex("#b18a92"), .34)
  win(x - 212, 194, 12, 32, hex("#3e4a78"), true); win(x - 192, 194, 12, 32, hex("#3e4a78"), true); win(x - 205, 142, 11, 24, hex("#3e4a78"), true)
  for (const y of [178, 240, 132]) for (let a = -238; a < -160; a += 5) dab(x + a, y, 0, 8, 2.6, hex("#fff0d2"), 6)
  dome(x - 199, 133, 24, 26, P("#c56a42", "#a94f38")); dab(x - 199, 96, 1.57, 24, 2.2, hex("#4a3b46"), 3); dab(x - 199, 93, 0, 11, 2, hex("#4a3b46"), 3)
  wall(x + 168, 226, 44, 192, hex("#f1cb9c"), hex("#ae8791"), .36); win(x + 180, 242, 11, 26, hex("#3e4a78"), true); dome(x + 190, 227, 22, 24, P("#c56a42", "#a94f38"))
  // stairs to the water
  for (let i = 0; i < 17; i++) { const y = 424 + i * 7.6, l = x - 250 - i * 5.2; dab((l + x - 150) / 2, y, 0, x - 150 - l, 3.4, hex("#fdf3df"), 5); dab((l + x - 150) / 2, y + 3.6, 0, x - 150 - l, 2.6, hex("#9d95b8"), 6) }
  palm(x + 40, 424, 96, 6); palm(x + 96, 424, 78, -6); leaves(x + 420, 424, 170, 14, GREEN, 900)
  for (let i = 0; i < 420; i++) dab(x + rr(-430, 860), 560 + rr(-7, 9), HZ(), rr(10, 24), 3, hex("#f7fbf4"), 5, .85)
}

// ---------- Valencia: the Central Market ----------
{ const x = 5320, g = 520
  for (const [a, y, w, k] of [[-900, 400, 120, OCHRE], [-790, 372, 96, LIT], [-700, 392, 130, ROSE], [-575, 366, 100, LIT], [560, 372, 110, ROSE], [664, 390, 120, LIT], [780, 366, 90, OCHRE], [864, 396, 120, LIT]]) { wall(x + a, y, w, g - y, k); roof(x + a, y, w, 20); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) win(x + a + 13 + i * (w - 22) / 3, y + 22 + j * 46, 12, 24, pick(P("#3c4c74", "#2a4fa3", "#5f7f58"))) }
  const br = hex("#eac58d"), bs = hex("#a98192")
  wall(x - 470, 368, 940, g - 368, br, bs, .1)
  // iron-and-glass gables
  for (const a of [-360, 360]) {
    area(poly([x + a - 118, 372], [x + a, 292], [x + a + 118, 372]), [x + a - 118, 290, x + a + 118, 372], () => hex("#f5dfb6"), () => .3, { len: 10, w: 2.4 })
    const f = new Path2D(); f.ellipse(x + a, 372, 68, 50, 0, Math.PI, 0); f.closePath(); area(f, [x + a - 68, 322, x + a + 68, 372], (q) => pick(P("#6fb0c4", "#9cd0cf", "#f0c64d", "#d9523e", "#4a78b8")), (q, r) => Math.atan2(r - 372, q - x - a), { len: 9, w: 2.4 })
    for (let k = 0; k <= 8; k++) { const t = Math.PI * (1 + k / 8); dab(x + a + Math.cos(t) * 34, 372 + Math.sin(t) * 25, Math.atan2(Math.sin(t) * 50, Math.cos(t) * 68), 58, 1.8, hex("#fdf6e4"), 3) }
    for (const s of [-1, 1]) for (let i = 0; i < 40; i++) { const t = R(); dab(x + a + s * 122 * t, 288 + 84 * t, s * .61, 12, 3.2, pick(P("#c0603a", "#9c4023", "#2f6d6a")), 9) }
  }
  for (let i = 0; i < 15; i++) { const a = -440 + i * 61; if (Math.abs(a + 15) < 90) continue; win(x + a, 400, 28, 66, pick(P("#46598c", "#5b8fae")), true) }
  for (let a = -474; a < 474; a += 5) { dab(x + a, 386, 0, 8, 3, pick(P("#2a4fa3", "#e9b23f", "#fdf6e4", "#c0603a")), 8); dab(x + a, 369, 0, 8, 3, hex("#fff3d8"), 5) }
  // drum and great tiled dome
  wall(x - 128, 262, 256, 112, hex("#f1d09a"), bs, .26); for (let i = 0; i < 8; i++) win(x - 114 + i * 30, 282, 16, 56, pick(P("#5b8fae", "#46598c", "#86bccb")), true)
  for (let a = -134; a < 134; a += 5) { dab(x + a, 262, 0, 8, 4, hex("#fff3d8"), 5); dab(x + a, 352, 0, 7, 3, pick(P("#2a4fa3", "#c0603a", "#fdf6e4")), 8) }
  dome(x, 262, 124, 122, P("#3f74ad", "#e8c469", "#4f9a94", "#e8c469"), 15)
  wall(x - 21, 104, 42, 42, hex("#f8e2b6"), bs, .35); for (let i = 0; i < 3; i++) win(x - 16 + i * 12, 112, 7, 26, hex("#46598c"), true)
  dome(x, 105, 23, 28, P("#3f74ad", "#e8c469"), 6); dab(x, 62, 1.57, 36, 2.4, hex("#3d4260"), 3)
  dab(x - 4, 42, .5, 18, 5, hex("#4f8a58"), 6); dab(x + 7, 38, -.3, 9, 4, hex("#e0a33a"), 5) // the parrot weathervane
  for (const a of [-206, 206]) { wall(x + a - 26, 306, 52, 66, hex("#f1d09a"), bs, .35); dome(x + a, 307, 32, 36, P("#4f9a94", "#e8c469"), 7); win(x + a - 7, 322, 14, 34, hex("#46598c"), true); dab(x + a, 262, 1.57, 20, 2, hex("#3d4260"), 3) }
  // portal and awnings
  win(x - 40, 408, 80, 112, hex("#54405a"), true); for (let i = 0; i < 9; i++) { const t = Math.PI * (1 + i / 8); dab(x + Math.cos(t) * 48, 448 + Math.sin(t) * 48, t + 1.57, 20, 5, hex("#fff0d0"), 5) }
  for (let i = 0; i < 12; i++) { const a = -462 + i * 78; if (Math.abs(a + 34) < 80) continue; area(poly([x + a, 480], [x + a + 66, 480], [x + a + 74, 500], [x + a - 8, 500]), [x + a - 8, 480, x + a + 74, 500], (q) => Math.floor((q - x - a + 8) / 10) % 2 ? hex("#fff6e4") : [COB, TERRA, hex("#4f8a58")][i % 3], () => 1.4, { len: 8, w: 2.6 }); leaves(x + a + 33, 511, 34, 8, P("#ef9a2f", "#e5c23f", "#d9523e", "#8aa545"), 70, { len: 5, w: 4 }) }
  for (const a of [-560, -250, 250, 590]) { for (let i = 0; i < 70; i++) dab(x + a + rr(-4, 4), rr(478, 528), 1.57, 9, 2.6, hex("#6a4f45"), 9); leaves(x + a, 452, 44, 36, P("#3f7048", "#5d8a45", "#4b7d44"), 620); for (let i = 0; i < 26; i++) dab(x + a + rr(-36, 36), 452 + rr(-26, 28), 0, 2.5, 7.5, pick(P("#f29a2e", "#f6b545")), 8) }
  palm(x - 640, 530, 190, -12); palm(x + 700, 530, 210, 16)
}

// ---------- Alicante: white steps, blue pots ----------
{ const x = 6992
  // Santa Barbara castle hill
  const hp = [[x - 700, 470], [x - 420, 330], [x - 180, 232], [x + 60, 190], [x + 250, 186], [x + 430, 262], [x + 700, 400], [x + 900, 480]]
  const q = new Path2D(); q.moveTo(x - 700, 540); for (let a = x - 700; a <= x + 900; a += 8) q.lineTo(a, curve(hp, a) + wob(a * 2) * 4); q.lineTo(x + 900, 540); q.closePath()
  area(q, [x - 700, 180, x + 900, 540], (a, b) => { const k = mix(hex("#dcae7c"), hex("#a98a8f"), cl(.45 + wob(a * 2.4, b * 2) * .3 + (a - x) / 1800)); return R() < .3 ? mix(k, hex("#7d8f55"), .7) : k }, (a, b) => 1.1 + wob(a, b) * .35 + (a > x + 200 ? .7 : 0), { len: 15, w: 3 })
  wall(x + 30, 160, 220, 36, hex("#e8c594"), hex("#a98592"), .2); wall(x + 90, 128, 60, 40, hex("#f0d0a0"), hex("#a98592"), .3); wall(x + 196, 138, 40, 30, hex("#e8c594"), hex("#a98592"), .3); for (let a = 32; a < 250; a += 12) dab(x + a, 157, 0, 5, 5, hex("#f3d8aa"), 5)
  const houses = [[-560, 380, 120, 160], [-450, 340, 130, 200], [-330, 372, 110, 170], [-240, 306, 140, 230], [190, 296, 140, 240], [320, 344, 130, 190], [440, 318, 120, 220], [552, 368, 140, 170], [684, 392, 110, 150]]
  houses.forEach(([a, y, w, h], i) => { wall(x + a, y, w, h, i % 4 === 2 ? hex("#f6dcb2") : LIT, SHADE, .24); roof(x + a, y, w, 17); area(box(x + a, y + h - 34, w, 34), [x + a, y + h - 34, x + a + w, y + h], () => hex("#3d66b8"), HZ, { len: 10, w: 2.6 })
    for (let r = 0; r < 2; r++) for (let k = 0; k < 2; k++) { const wx = x + a + w * (.16 + k * .4), wy = y + 26 + r * 66; if (wy + 40 > y + h - 40) continue; win(wx, wy, 19, 34, COB); pot(wx + 9, wy + 42, .5) } })
  function pot(px, py, s = 1, fl) { area(poly([px - 13 * s, py - 14 * s], [px + 13 * s, py - 14 * s], [px + 9 * s, py + 12 * s], [px - 9 * s, py + 12 * s]), [px - 13 * s, py - 14 * s, px + 13 * s, py + 12 * s], (a) => mix(hex("#2f5fd0"), hex("#1f367f"), cl((a - px) / 20 / s + .2)), V, { len: 7 * s + 2, w: 2.2, cover: 2.5 }); dab(px, py - 15 * s, 0, 25 * s, 3.4 * s + .8, hex("#5d8bea"), 5); leaves(px, py - 26 * s, 17 * s, 13 * s, GREEN, 60 * s + 14, { len: 6, w: 2.4 }); const f = fl || pick([BOUG, P("#fff6ec", "#f6d9e4"), P("#d9442f", "#ee6b4a"), P("#f0b63c", "#f7d768")]); for (let i = 0; i < 26 * s + 6; i++) dab(px + rr(-17, 17) * s, py - rr(20, 42) * s, rr(0, 3), 2.5, 4.4 * s + 1.2, pick(f), 9) }
  // the stairway
  for (let i = 0; i < 22; i++) { const y = 318 + i * 10.4, hw = 38 + i * 5.2; dab(x + 45 - i * 1.4, y, 0, hw * 2, 6.4, mix(hex("#fff8ea"), hex("#f3e2cc"), i / 30), 5); dab(x + 45 - i * 1.4, y + 4.8, 0, hw * 2, 3.6, mix(hex("#a7aad0"), hex("#8f8fc0"), i / 22), 7) }
  for (let i = 0; i < 9; i++) { const t = i / 8, y = 336 + t * 200; for (const s of [-1, 1]) pot(x + 45 - t * 30 + s * (40 + t * 112), y, .5 + t * .62) }
  for (const [a, y] of [[-212, 350], [-150, 392], [-196, 440], [-140, 350], [214, 350], [270, 396], [222, 440], [286, 346], [352, 400], [-420, 420], [-370, 384]]) pot(x + a, y, .62)
  // bougainvillea
  for (const [a, y, rx, ry, n] of [[-300, 352, 74, 50, 1300], [-262, 408, 40, 62, 700], [214, 296, 88, 34, 1200], [330, 330, 70, 42, 900], [610, 372, 72, 40, 850], [-520, 384, 60, 34, 650]]) { leaves(x + a, y + 6, rx, ry, GREEN, n * .35); leaves(x + a, y, rx, ry, BOUG, n, { len: 5, w: 4, light: hex("#ffd0d8"), dark: hex("#7a2258") }) }
  for (let k = 0; k < 5; k++) for (let i = 0; i < 80; i++) { const t = i / 79, px = x - 104 + t * 296, py = 318 + k * 17 + Math.sin(t * Math.PI) * 13 - t * 8; dab(px, py + 3, 1.5 + rr(-.3, .3), 7, 2.6, pick(P("#f2a3c0", "#ea7fa8", "#f9cbd8")), 7) }
  cypress(x - 640, 545, 190); cypress(x - 596, 548, 140); cypress(x + 800, 545, 170); palm(x + 850, 560, 200, 14)
}

// ---------- a low wall of painted tiles, the thread between both towns ----------
for (const [a, b] of [[4394, 5244], [5396, 6862], [7152, 7900]]) {
  const S = 34, n = Math.round((b - a) / S), y = 512
  wall(a, y, n * S, S, hex("#fbf8ee"), SHADE, 0)
  for (let i = 0; i < n; i++) {
    const x = a + i * S + S / 2, m = y + S / 2, alt = i % 2
    for (let q = 0; q < 28; q++) { const t = q / 28 * 6.283, r = 9 + 3.4 * Math.cos(4 * t); dab(x + Math.cos(t) * r, m + Math.sin(t) * r, t + 1.57, 4, 2.6, alt ? COB : hex("#4a72c4"), 8) }
    for (let q = 0; q < 4; q++) { const t = q * 1.571 + .785; dab(x + Math.cos(t) * 17, m + Math.sin(t) * 17, t, 7, 4, alt ? hex("#5f8a4c") : TERRA, 8); dab(x + Math.cos(t - .785) * 4, m + Math.sin(t - .785) * 4, t - .785, 5, 3, alt ? hex("#e9b23f") : TERRA, 6) }
    dab(x - S / 2, m, 1.57, S, 1, hex("#c9c5cf"), 4)
  }
  for (let x = a - 6; x < b + 6; x += 9) { dab(x, y - 3, 0, 13, 5, hex("#fff7e6"), 4); dab(x, y + 2, 0, 12, 1.6, hex("#a7a4c8"), 6); dab(x, y + S + 2, 0, 12, 3.4, hex("#8d86a8"), 8) }
}
for (const [a, b, y] of [[5236, 5404, 516], [6852, 7162, 536]]) area(box(a, y, b - a, 560 - y), [a, y, b, 560], () => pick(P("#f3e3c4", "#e8d0a8", "#d9bd9c")), HZ, { len: 15, w: 3 })

// ---------- Croatia: park, lake, leaning tree ----------
{ const x = 1976
  for (const [a, h] of [[-1500, 170], [-1440, 210], [-1370, 150], [-880, 190], [-830, 150], [620, 160], [672, 205], [724, 150]]) cypress(x + a, 520, h)
  for (const [a, y, rx, ry, n] of [[-1700, 462, 170, 50, 2600], [-1180, 474, 150, 44, 2200], [-600, 500, 130, 42, 1700], [560, 484, 110, 38, 1300], [820, 500, 130, 36, 1500]]) leaves(x + a, y, rx, ry, [...GREEN, ...OLIVE], n)
}

// ---------- foreground: one long meadow that thins into the page ----------
const flowers = (x) => x < 3300 ? P("#fffaf2", "#fffaf2", "#e9dcf4", "#a67fd0", "#8660bd") : x < 6100 ? P("#f2b13c", "#fff6e2", "#e5633f") : x < 8200 ? P("#e86a9a", "#fff6ec", "#3f6bd0", "#f0b63c") : P("#f6c667", "#e98a6a", "#b98cc4")
const FN = 230000
for (let i = 0; i < FN; i++) {
  const x = rr(0, W), top = fy(x), t = i / FN, y = top + Math.pow(cl(t * .8 + R() * .35), 1.05) * (752 - top)
  if (y < top || y > 752 || R() > 1 - ss(588 + wob(x) * 20, 738, y)) continue
  const shade = ss(.35, 1.3, wob(x * .8, y * 2.6)), dusk = day(x)
  let k = mix(pick(P("#93ab45", "#b3bd4d", "#7a9a48", "#cfca5e", "#5f8a4c")), hex("#37605a"), shade * .62)
  k = mix(k, hex("#e0a860"), dusk * .32)
  if (x > 4700 && x < 7700) k = mix(k, pick(P("#ecd3a4", "#dfbd8d", "#c9a98f")), .62 * ss(4700, 4950, x) * (1 - ss(7450, 7700, x)))
  dab(x, y, -1.45 + wob(x, y) * .28 + rr(-.35, .35), rr(7, 13), rr(1.8, 2.8), k, 10)
}
for (let i = 0; i < 15000; i++) {
  const x = rr(0, W), top = fy(x), y = top + 8 + Math.pow(R(), .8) * (748 - top)
  if (y > 748 || R() > 1 - ss(640 + wob(x) * 20, 750, y) || wob(x * 1.3, y * 2) < -.5) continue
  const s = .7 + (y - top) / 190, k = pick(flowers(x))
  dab(x - 1.6 * s, y, -1.95, 5 * s, 2.3 * s, k, 6); dab(x + 1.6 * s, y, -1.2, 5 * s, 2.3 * s, mix(k, hex("#b9a8d8"), .22), 6)
}

// the leaning tree, over the lake and the crocuses
const grass = (x, y, w) => { for (let i = 0; i < w * 6; i++) dab(x + (R() + R() + R() - 1.5) * w * 1.3, y + rr(-9, 14), -1.5 + rr(-.45, .45), rr(8, 17), 2.3, mix(pick(P("#93ab45", "#a5b04b", "#7a9a48", "#5f8a4c")), hex("#6f6a45"), day(x) * .45), 10) }
const limb = (pts, w0, w1, dens = 1) => {
    const at = (t) => { const n = pts.length - 1, f = cl(t, 0, .9999) * n, i = Math.floor(f), u = f - i, g = (j) => pts[cl(j, 0, n)]; return [0, 1].map((d) => .5 * (2 * g(i)[d] + (g(i + 1)[d] - g(i - 1)[d]) * u + (2 * g(i - 1)[d] - 5 * g(i)[d] + 4 * g(i + 1)[d] - g(i + 2)[d]) * u * u + (3 * g(i)[d] - g(i - 1)[d] - 3 * g(i + 1)[d] + g(i + 2)[d]) * u ** 3)) }
    let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
    for (let i = 0; i < L * (w0 + w1) * .11 * dens + 30; i++) { const t = R(), [a, b] = at(t), [a2, b2] = at(t + .01), an = Math.atan2(b2 - b, a2 - a), u = rr(-1, 1), w = w0 + (w1 - w0) * t, up = -Math.cos(an) * u
      const lit = Math.cos(an) < 0 ? -up : up; dab(a - Math.sin(an) * u * w / 2, b + Math.cos(an) * u * w / 2, an + rr(-.1, .1), rr(9, 20), Math.min(3, .9 + w * .16), (Math.cos(an) * u < -.15) ? pick(P("#c9a27a", "#e2c39a", "#a98469")) : pick(P("#5a4650", "#6f5148", "#46425e")), 9) } }
{ const x = 1976
  limb([[x + 470, 560], [x + 360, 520], [x + 190, 430], [x + 20, 345], [x - 170, 285], [x - 380, 262]], 54, 9, 1.4)
  limb([[x + 500, 552], [x + 450, 420], [x + 340, 290], [x + 190, 190], [x + 10, 128]], 46, 7, 1.4)
  limb([[x + 520, 560], [x + 560, 400], [x + 640, 260], [x + 760, 160]], 36, 6, 1.3)
  for (const l of [[[20, 345], [-40, 270], [-120, 225]], [[-170, 285], [-230, 330], [-300, 345]], [[190, 190], [230, 120], [220, 60]], [[340, 290], [260, 270], [170, 275]], [[640, 260], [600, 190], [610, 120]], [[190, 430], [120, 440], [60, 420]], [[-60, 320], [-110, 370], [-190, 392]], [[450, 420], [390, 370], [380, 330]]]) limb(l.map(([a, b]) => [x + a, b]), 11, 3, 1.6)
  const T = [...GREEN, ...P("#c3c653", "#9fbf57")]
  for (const [a, y, rx, ry, n] of [[-400, 238, 120, 48, 1500], [-250, 200, 120, 50, 1500], [-120, 178, 120, 52, 1500], [10, 100, 140, 56, 2000], [180, 70, 150, 56, 2200], [230, 170, 90, 38, 800], [380, 92, 130, 58, 1900], [600, 110, 150, 62, 2300], [760, 140, 130, 58, 1700], [-300, 352, 62, 24, 380], [-200, 398, 46, 18, 240], [60, 268, 80, 26, 420]]) leaves(x + a, y, rx, ry, T, n, { len: 8, w: 3.1, light: hex("#f0e27a"), dark: hex("#2c5350") })
}
// umbrella pines framing the sunset
function pine(x, y, k, lean) {
  const top = y - 330 * k, X = x + lean
  limb([[x, y], [x + lean * .25, y - 120 * k], [x + lean * .7, y - 230 * k], [X, top], [X + 4, top - 50 * k]], 30 * k, 6 * k, 1.5)
  for (const [u, v] of [[-105, -28], [-50, -52], [48, -50], [112, -24]]) limb([[x + lean * .7, y - 230 * k], [X + u * .5 * k, top + (v * .3 + 18) * k], [X + u * k, top + v * k]], 11 * k, 5 * k, 1.6)
  for (const [u, v, a, b, n] of [[-128, -34, 92, 28, 1500], [128, -32, 96, 28, 1500], [0, -54, 130, 36, 2300], [-60, -82, 90, 26, 1200], [66, -78, 88, 26, 1200]]) leaves(X + u * k, top + v * k, a * k, b * k, P("#5f8a45", "#47724a", "#84994a"), n * k, { light: hex("#f0cf66"), dark: hex("#27424a"), len: 8, w: 2.8 })
}
pine(9290, 690, 1.12, -70)
pine(9930, 615, .72, 40)
grass(9290, 700, 46); grass(9930, 622, 30); grass(1976 + 490, 566, 84)
