// Shared parts of the guest tests. Everything runs against the DEV Convex deployment, never production.
//   CONVEX_DIR   checkout of the server repo (its Convex CLI must be signed in to the dev deployment)
//   PLAYWRIGHT   path of the playwright-core module
//   ENGINE       chromium (default) or webkit, with CHROMIUM / WEBKIT as executable
//   OUT          folder for the pictures (default /tmp/filmsera-guest)
import { createRequire } from "node:module";
import { execFile } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const H = os.homedir(), need = (v, d) => process.env[v] || d;
export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const OUT = need("OUT", "/tmp/filmsera-guest"); mkdirSync(OUT, { recursive: true });
export const SITE = "https://resilient-goat-339.convex.site";
const pw = createRequire(import.meta.url)(need("PLAYWRIGHT", H + "/.cache/recoup-pw/node_modules/playwright-core"));
export const ENGINE = need("ENGINE", "chromium");

/** Run a function on dev. The name of the deployment is fixed here on purpose. */
export const convex = (fn, args, identity) => new Promise((res, rej) =>
  execFile("npx", ["convex", "run", fn, JSON.stringify(args), ...(identity ? ["--identity", identity] : [])],
    { cwd: need("CONVEX_DIR", process.cwd()), env: { ...process.env, CONVEX_DEPLOYMENT: "dev:resilient-goat-339" } },
    (e, out, err) => { if (e) return rej(new Error(err || e.message)); try { res(JSON.parse(out)); } catch { res(null); } }));

const TYPES = { html: "text/html; charset=utf-8", js: "text/javascript", css: "text/css", png: "image/png", webp: "image/webp", svg: "image/svg+xml", woff2: "font/woff2", wav: "audio/wav", ico: "image/x-icon" };
/** This repo on a free localhost port (dev allows any localhost origin). `/join/CODE` works like on the real site. */
export function serve({ html } = {}) {
  return new Promise(res => {
    const s = createServer((q, r) => {
      const p = decodeURIComponent(new URL(q.url, "http://x").pathname);
      const f = path.join(ROOT, /^\/join\/\w+\/?$/.test(p) ? "join.html" : p === "/" ? "index.html" : p);
      if (!f.startsWith(ROOT) || !existsSync(f) || !statSync(f).isFile()) { r.writeHead(404); return r.end(); }
      let b = readFileSync(f); if (html && f.endsWith("join.html")) b = Buffer.from(html(b.toString()));
      r.writeHead(200, { "Content-Type": TYPES[f.split(".").pop()] || "application/octet-stream", "Cache-Control": "max-age=600" }); r.end(b);
    });
    s.listen(0, "127.0.0.1", () => res({ base: `http://localhost:${s.address().port}`, close: () => s.close() }));
  });
}

export async function launch(args = []) {
  if (ENGINE === "webkit") return pw.webkit.launch({ executablePath: need("WEBKIT", H + "/.cache/ios-product-studio/preview/webkit/run.sh") });
  return pw.chromium.launch({ executablePath: need("CHROMIUM", H + "/.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell"),
    args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", ...args] });
}
export const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1";
export const PIXEL = "Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36";
export const phone = (o = {}) => ({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, userAgent: IPHONE, locale: "en-US", ...o });
export const denyCamera = ctx => ctx.addInitScript(() => { if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("denied", "NotAllowedError")); });

/** Counts checks and prints only what went wrong, plus one line at the end. */
export function checks(name) {
  let n = 0; const bad = [];
  const ok = (c, what) => { n++; if (!c) { bad.push(what); console.log("  FAIL", what); } return !!c; };
  ok.watch = page => {
    page.on("pageerror", e => ok(false, "page error: " + e.message));
    page.on("console", m => { if (/Content Security Policy|Refused to/i.test(m.text())) ok(false, "CSP: " + m.text().slice(0, 200)); });
    page.on("request", r => { if (/googleapis|gstatic|elated-gopher/.test(r.url())) ok(false, "forbidden request: " + r.url()); });
  };
  ok.end = () => { console.log(`${bad.length ? "FAILED" : "ok    "} ${name} [${ENGINE}]: ${n - bad.length} of ${n} checks`); if (bad.length) process.exitCode = 1; return bad.length; };
  return ok;
}
export const text = (page, sel) => page.locator(sel).first().innerText().then(t => t.replace(/\s+/g, " ").trim());
export const h1 = (page, re, timeout = 20000) => page.locator("h1", { hasText: re }).first().waitFor({ timeout });
export const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`) });
export const settle = page => page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].filter(i => i.loading !== "lazy").map(i => i.decode().catch(() => 0))); }).then(() => page.waitForTimeout(1300));
export async function join(page, url, name) {
  await page.goto(url); await page.getByLabel("Your name").waitFor(); await page.getByLabel("Your name").fill(name);
  await page.locator("#join .go").click();
}
export const live = page => page.waitForFunction(() => { const v = document.getElementById("video"), m = document.getElementById("vfmsg"); return v && v.videoWidth > 0 && m.hidden; }, null, { timeout: 15000 });
export const left = page => page.evaluate(() => { const c = document.querySelector("#count .cur"); return c ? +c.textContent : null; });
export const waitLeft = (page, n) => page.waitForFunction(n => { const c = document.querySelector("#count .cur"); return c && +c.textContent === n; }, n, { timeout: 15000 });
export const session = page => page.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^filmsera\.webjoin\.dev\.[A-Z0-9]+$/.test(k))) || "null"));
export const pending = page => page.evaluate(() => new Promise(res => { const r = indexedDB.open("filmsera-webjoin", 1); r.onupgradeneeded = () => r.result.createObjectStore("pending", { keyPath: "id" }); r.onsuccess = () => { const q = r.result.transaction("pending").objectStore("pending").count(); q.onsuccess = () => { r.result.close(); res(q.result); }; }; }));
export const sent = page => page.waitForFunction(() => /All your photos are sent/.test(document.getElementById("queue")?.textContent || "") || document.querySelector(".rollfull #fulltext, .rollfull"), null, { timeout: 30000 });
export const web = async (route, { token, body } = {}) => { const r = await fetch(SITE + "/web/" + route, { method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body || {}) }); return { status: r.status, json: await r.json() }; };

/** A real JPEG made in the browser, for the file picker. */
export async function jpeg(page, name, w = 3000, h = 2000, hue = 30) {
  const b64 = await page.evaluate(({ w, h, hue }) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"), g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, `hsl(${hue} 70% 60%)`); g.addColorStop(1, `hsl(${hue + 160} 50% 25%)`); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = "#fff8"; x.beginPath(); x.arc(w * .6, h * .4, h * .2, 0, 7); x.fill(); return c.toDataURL("image/jpeg", .9).split(",")[1]; }, { w, h, hue });
  const f = path.join(OUT, name); writeFileSync(f, Buffer.from(b64, "base64")); return f;
}
export async function pick(page, file, button = "#shutter") { const [c] = await Promise.all([page.waitForEvent("filechooser"), page.locator(button).click()]); await c.setFiles(file); }
