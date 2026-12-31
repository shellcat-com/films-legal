// Every step on every kind of screen, with made-up server answers (nothing is sent anywhere).
//   ONLY=se1,large   just these screens      SHOTS=1   also save pictures (sizes-<screen>-<step>.png)
import * as L from "./lib.mjs";
// The opening is tomorrow evening: the longest wording, whatever the time of day the test runs.
const ok = L.checks("sizes"), s = await L.serve(), H = 3600e3, wk = L.ENGINE === "webkit";
const SCREENS = {
  se1: { viewport: { width: 320, height: 568 } }, short: { viewport: { width: 320, height: 480 } }, se2: { viewport: { width: 375, height: 667 } }, phone: { viewport: { width: 390, height: 844 } },
  android: { viewport: { width: 360, height: 640 }, userAgent: L.PIXEL }, max: { viewport: { width: 440, height: 956 } }, landscape: { viewport: { width: 844, height: 390 } }, landsmall: { viewport: { width: 568, height: 320 } },
  large: { viewport: { width: 375, height: 667 }, big: 2 }, large320: { viewport: { width: 320, height: 568 }, big: 1.5 }, calm: { viewport: { width: 390, height: 844 }, reducedMotion: "reduce" }, desktop: { viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false, userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/141 Safari/537.36" } };
const film = o => ({ title: "Maya & Jonas", hostName: "Maya Fernandes", kind: "wedding", status: "live", inviteCode: "SIZES", presetID: "original", revealAt: new Date(new Date().setHours(24 + 21, 55, 0, 0)).getTime(), eventDate: null, schedule: null, coverUrl: null, guestCap: 50, memberCount: 23, shotCount: 141, shotsPerPerson: 24, hostOnly: false, ended: false, full: false, ...o });
const st = (o = {}, f = {}) => ({ ok: true, name: "Noor", shotsUsed: 3, shotsLeft: 21, canShoot: true, film: film(f), ...o });
const long = "Alexandra-Konstantina and Maximilian's Wedding by the Lake";
const pics = ["wedding", "dinner", "birthday", "trip"].map(k => `${s.base}/assets/join/party-${k}.webp`);
const photos = Array.from({ length: 9 }, (_, i) => ({ clientId: "p" + i, imageUrl: pics[i % 4], thumbUrl: pics[i % 4], authorName: ["Noor", "Ada", "Sam"][i % 3], capturedAt: Date.now() - (30 - i) * H / 3, isVideo: false }));
// step: [lookup or status answer, what this phone remembers, what to do, headline]
const STEPS = {
  invited: [{ ok: true, film: film() }, null, null, /Maya/], longname: [{ ok: true, film: film({ title: long }) }, null, null, /Alex/], partyfull: [{ ok: true, film: film({ full: true }) }, null, null, /full/],
  todaysserver: [{ ok: true, film: film({ kind: undefined }) }, null, null, /Maya/],
  wrong: [{ ok: false, code: "not_found" }, null, null, /code/], yours: [st({ shotsUsed: 0, shotsLeft: 24 }), {}, null, /yours/],
  camera: [st(), { opened: true }, null, /Maya/], nocamera: [st(), { opened: true }, "deny", /No camera/], party: [st(), { opened: true }, "party", /Maya/], invite: [st(), { opened: true }, "invite", /Maya/],
  rollfull: [st({ shotsUsed: 24, shotsLeft: 0 }), {}, null, /last one/], ready: [st({}, { status: "revealed", revealAt: Date.now() - H }), {}, null, /time/], first: [st({}, { status: "revealed", revealAt: Date.now() - H }), {}, "first", /Noor|Ada|Sam/],
  album: [st({}, { status: "revealed", revealAt: Date.now() - H }), { seen: true }, null, /Maya/], photo: [st({}, { status: "revealed", revealAt: Date.now() - H }), { seen: true }, "photo", /Maya/] };
const measure = () => {
  const W = innerWidth, bad = [], top = document.querySelector(".modal,.lightbox"), root = top || document.querySelector("#app"), seen = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width && r.height && c.visibility !== "hidden" && c.opacity !== "0"; };
  const w = document.scrollingElement.scrollWidth; if (w > W + 1) bad.push(`page is ${w} wide on ${W}`);
  for (const e of root.querySelectorAll("a[href],button,input:not([type=hidden]):not([type=file])")) {
    if (!seen(e)) continue; const r = e.getBoundingClientRect(), what = (e.id || e.className || e.tagName) + ` "${(e.innerText || "").slice(0, 20)}"`;
    const inline = e.tagName === "A" && getComputedStyle(e).display === "inline"; if (!inline && (r.width < 43.5 || r.height < 43.5)) bad.push(`small target ${what} ${Math.round(r.width)}x${Math.round(r.height)}`);
    if (!(e.getAttribute("aria-label") || e.innerText?.trim() || e.labels?.length || e.querySelector("img[alt]:not([alt=''])"))) bad.push("no name: " + what);
    if ((r.left < -1 || r.right > W + 1) && !e.closest("#tabs,.tabs")) bad.push("sticks out: " + what);
  }
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); while (tw.nextNode()) { const e = tw.currentNode.parentElement; if (!tw.currentNode.data.trim() || e.closest("[aria-hidden=true],script,style") || !seen(e)) continue; const f = parseFloat(getComputedStyle(e).fontSize); if (f < 13) bad.push(`text ${f}px: ${tw.currentNode.data.trim().slice(0, 25)}`); }
  const h = root.querySelector("h1,h2"), go = root.querySelector(".go"), a = h?.getBoundingClientRect(), g = go && seen(go) && go.getBoundingClientRect(), t = [...root.querySelectorAll(".top>*")].filter(e => seen(e) && e.innerText + e.innerHTML).map(e => e.getBoundingClientRect());
  if (h && h.scrollWidth > h.clientWidth + 1) bad.push("headline is cut"); const hit = (x, y) => x && y && x.width && y.width && x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1 && y.top < x.bottom - 1;
  if (g && hit(a, g)) bad.push("headline under the button"); if (h && !h.closest(".top") && t.some(r => hit(a, r))) bad.push("headline under the top icons");
  const line = root.querySelector(".queue"); if (line?.innerText.trim() && [...root.querySelectorAll(".top button")].some(e => hit(line.getBoundingClientRect(), e.getBoundingClientRect()))) bad.push("line over a button");
  const act = root.querySelector(".end .act"), last = act && [...act.parentElement.children].filter(e => seen(e) && e !== act && e.compareDocumentPosition(act) & 4).pop();
  // What stands under the main button must be whole or not begun, and words keep their distance from it.
  const under = act?.nextElementSibling, u = under && seen(under) && under.getBoundingClientRect(); if (u && matchMedia("(orientation:portrait)").matches && innerHeight >= 560 && u.top < innerHeight && u.bottom > innerHeight + 1) bad.push(`cut by the edge, ${Math.round(u.bottom - innerHeight)}px: "${under.innerText.slice(0, 20)}"`);
  const gap = last && act.getBoundingClientRect().top - last.getBoundingClientRect().bottom; if (last?.matches("p") && gap < 14 && act.getBoundingClientRect().bottom < innerHeight - 20) bad.push(`words ${Math.round(gap)}px from the button`);
  for (const e of root.querySelectorAll(".dock .go")) if (innerWidth >= 320 && parseFloat(getComputedStyle(document.documentElement).fontSize) <= 16 && e.getBoundingClientRect().height > 60) bad.push("button text wraps");
  return { bad, go: g ? Math.round(g.bottom) : 0, H: innerHeight, fs: parseFloat(getComputedStyle(root.querySelector(".go") || root.querySelector(".und .name") || root.querySelector("p") || root).fontSize) };
};
const b = await L.launch(), only = process.env.ONLY?.split(","), jobs = [];
for (const [name, { big, ...o }] of Object.entries(SCREENS)) if (!only || only.includes(name)) jobs.push(async () => {
  const opt = { ...L.phone(o), deviceScaleFactor: 1, ...(wk ? {} : { permissions: ["camera"] }) }; if (wk) delete opt.isMobile; const lows = [];
  for (const [step, [answer, mem, act, head]] of Object.entries(STEPS)) {
    if (wk && ["camera", "party", "invite"].includes(step)) continue; // no fake camera in this WebKit
    const c = await b.newContext(opt); c.setDefaultTimeout(9000); const p = await c.newPage(); ok.watch(p); if (act === "deny") await L.denyCamera(c);
    if (big) await c.addInitScript(n => { const f = () => { const s = document.createElement("style"); s.textContent = `html{font-size:${n * 100}%!important}`; document.documentElement.append(s); }; document.documentElement ? f() : new MutationObserver((_, m) => { if (document.documentElement) { m.disconnect(); f(); } }).observe(document, { childList: true }); }, big);
    await c.route(/convex\.(site|cloud)/, r => { const u = r.request().url(), a = /album/.test(u) ? { ok: true, page: photos, isDone: true, continueCursor: null } : answer; return r.fulfill({ status: a.ok ? 200 : 404, contentType: "application/json", headers: { "Access-Control-Allow-Origin": s.base, "Access-Control-Allow-Headers": "*" }, body: JSON.stringify(a) }); });
    if (mem) await c.addInitScript(v => { try { localStorage.setItem("filmsera.webjoin.dev.SIZES", v); } catch (_) {} }, JSON.stringify({ token: "x".repeat(43), ...answer, ...mem }));
    try {
      await p.goto(`${s.base}/join.html?code=SIZES`); if (!["party", "photo", "first", "invite"].includes(act)) await L.h1(p, head, 9000);
      if (act === "party" || act === "invite") await p.locator(".camera .top button").first().click(); if (act === "invite") await p.locator("[data-invite]").first().click();
      if (act === "first") { await p.locator("#hold").focus(); await p.keyboard.press("Enter"); await p.locator("#next").waitFor({ timeout: 9000 }); } if (act === "photo") await p.locator("#grid button").first().click();
      await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
      const m = await p.evaluate(measure); for (const x of m.bad) ok(false, `${name}/${step}: ${x}`);
      if (m.go && !big && (m.H >= 560 || name === "landscape")) ok(m.go <= m.H, `${name}/${step}: main button at ${m.go} of ${m.H}`); else ok(true); if (m.go) lows.push(m.go);
      if (big) ok(m.fs >= 13 * big, `${name}/${step}: text grows (${m.fs}px)`);
      if (step === "todaysserver") ok(await p.locator(".cam img").first().evaluate(i => i.naturalWidth > 0 && /cam-other/.test(i.src)), "a server without the kind of party: neutral camera");
      if (process.env.SHOTS) await L.shot(p, `sizes-${name}-${step}`);
    } catch (e) { if (/closed/.test(e.message)) return; ok(false, `${name}/${step}: ${e.message.split("\n")[0]}`); await L.shot(p, `fail-${name}-${step}`).catch(() => 0); }
    await c.close();
  }
});
await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await jobs.shift()(); })); await b.close(); s.close(); ok.end();
