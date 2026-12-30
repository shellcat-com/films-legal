// Ada loses the internet in the middle of a photo, reloads, and gets it back. Then lost answers, a hanging upload and a browser that can't store.
import * as L from "./lib.mjs"; import { createHash } from "node:crypto";
// The same page with a 3 instead of a 30 second limit for a hanging upload, so this part stays short.
const quick = h => { const j = h.replace("timeout: 30000 +", "timeout: 3000 +"); return j.replace(/'sha256-[^']+'/, `'sha256-${createHash("sha256").update(j.match(/<script>([\s\S]*?)<\/script>/)[1]).digest("base64")}'`); };
const ok = L.checks("internet lost"), s = await L.serve({ html: quick }), code = "GOFFL", api = /resilient-goat-339/;
const [b] = await Promise.all([L.launch(process.env.CAM ? [`--use-file-for-fake-video-capture=${process.env.CAM}`] : []), L.convex("webJoinDev:seedFilm", { code, title: "Friday dinner", shotsPerPerson: 6, kind: "dinner", revealInMinutes: 300 })]);
const wk = L.ENGINE === "webkit", ph = L.phone(); if (wk) delete ph.isMobile; const c = await b.newContext({ ...ph, ...(wk ? {} : { permissions: ["camera"] }) }); if (wk) await L.denyCamera(c); const p = await c.newPage(); ok.watch(p);
const url = `${s.base}/join.html?code=${code}`; await L.join(p, url, "Ada"); await L.h1(p, /This roll/); await p.locator("#opencam").click();
const file = wk && await L.jpeg(p, "ada.jpg", 1200, 1600), ready = () => wk ? L.h1(p, /No camera/) : L.live(p), photo = () => wk ? L.pick(p, file) : p.locator("#shutter").click(), q = re => p.waitForFunction(r => new RegExp(r).test(document.getElementById("queue")?.textContent || ""), re, { timeout: 25000 });
const used = async () => (await L.web("status", { token: (await L.session(p)).token })).json.shotsUsed;
const arrived = async n => { for (let i = 0; i < 50 && (await used() !== n || await L.pending(p)); i++) await p.waitForTimeout(400); return await used() === n && await L.pending(p) === 0; };
await ready();
// the line breaks while the picture is going up
let cut = 0; await c.route(api, r => { if (r.request().url().includes("/web/upload?")) cut++; if (cut) return r.abort("internetdisconnected"); return r.continue(); });
await photo(); await q("1 waiting"); ok(cut > 0, "cut during the upload"); ok(await L.pending(p) === 1, "the photo is kept on the phone");
await p.reload(); await ready(); await q("Offline · 1 waiting"); ok(true, "reload without internet: camera and roll are still there"); await p.waitForTimeout(400); await L.shot(p, "8-offline");
const boxes = await p.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(); return { q: r("#queue"), i: r("#info") }; }); ok(boxes.q.top >= boxes.i.bottom - 1, "the line stands under the buttons");
await photo(); await q("2 waiting"); ok(await L.pending(p) === 2, "a second photo without internet"); ok(await used() === 0, "nothing arrived yet, and the page doesn't say so");
await c.unroute(api); await p.evaluate(() => window.dispatchEvent(new Event("online"))); await q("All your photos are sent"); ok(await L.pending(p) === 0 && await used() === 2, "back online: both arrive, once each");
// the answer to a commit gets lost, and one upload never answers
let lost = 0, hung = 0; await c.route("**/web/commit", async r => { if (lost++) return r.continue(); await r.fetch(); await r.abort("connectionreset"); }); await c.route("**/web/upload?*", r => { if (++hung === 3) return; r.continue(); });
await photo(); const three = await arrived(3); ok(three && lost >= 1, `lost answer: counted once (${lost} commits, ${await used()} photos, ${await L.pending(p)} waiting)`); await p.waitForTimeout(300);
await photo(); const four = await arrived(4); ok(hung >= 5 && four, `hanging upload: tried again (${hung} uploads, ${await used()} photos)`);
ok(!(await p.locator(".toast").count()), "no false alarm");
// a browser that can't keep photos says so
const d = await b.newContext(ph); await L.denyCamera(d); await d.addInitScript(() => { IDBObjectStore.prototype.put = function () { throw new DOMException("no", "DataError"); }; }); const e = await d.newPage(); ok.watch(e);
await L.join(e, url, "Dana"); await L.h1(e, /This roll/); await e.locator("#opencam").click(); await L.h1(e, /No camera/); const f2 = await L.jpeg(e, "dana.jpg", 800, 1000);
await d.route(api, r => r.abort()); await L.pick(e, f2); await e.waitForFunction(() => /keep this page open, 1 photo is only here/.test(document.getElementById("queue").textContent), null, { timeout: 9000 }); ok(true, "memory only: keep this page open");
await d.unroute(api); await e.evaluate(() => window.dispatchEvent(new Event("online"))); await L.sent(e); ok(true, "and it arrives");
await b.close(); s.close(); ok.end();
