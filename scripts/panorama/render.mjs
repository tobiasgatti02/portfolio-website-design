// Opens paint.js in headless Chrome and saves the panorama as WebP slices in public/panorama.
import { createServer } from "node:http"
import { readFileSync, mkdirSync, writeFileSync, rmSync, mkdtempSync } from "node:fs"
import { execFile, execFileSync } from "node:child_process"
import { tmpdir } from "node:os"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"

const here = dirname(fileURLToPath(import.meta.url)), out = join(here, "../../public/panorama"), SLICES = 5
const chrome = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const tmp = mkdtempSync(join(tmpdir(), "panorama-"))
mkdirSync(out, { recursive: true })
const page = `<!doctype html><script type="module">try{${readFileSync(join(here, "paint.js"), "utf8")}
const w=W/${SLICES};for(let i=0;i<${SLICES};i++){const s=document.createElement("canvas");s.width=w;s.height=H;s.getContext("2d").drawImage(cv,-i*w,0);await fetch("/"+i,{method:"POST",body:await new Promise(r=>s.toBlob(r,"image/png"))})}
await fetch("/done",{method:"POST"})}catch(e){await fetch("/error",{method:"POST",body:String(e.stack)})}</script>`
let child
const server = createServer((req, res) => {
  if (req.method === "GET") return res.setHeader("content-type", "text/html; charset=utf-8").end(page)
  const parts = []
  req.on("data", (d) => parts.push(d)).on("end", () => {
    const name = req.url.slice(1), body = Buffer.concat(parts); res.end()
    if (/^\d$/.test(name)) { const png = join(tmp, `${name}.png`); writeFileSync(png, body); execFileSync("cwebp", ["-quiet", "-q", "74", "-m", "6", "-sharp_yuv", png, "-o", join(out, `${name}.webp`)]) }
    else { if (name === "error") { console.error(body.toString()); process.exitCode = 1 } child.kill(); server.close(); setTimeout(() => rmSync(tmp, { recursive: true, force: true }), 500) }
  })
}).listen(0, "127.0.0.1", () => { child = execFile(chrome, ["--headless=new", `--user-data-dir=${join(tmp, "profile")}`, `http://127.0.0.1:${server.address().port}/`]) })
