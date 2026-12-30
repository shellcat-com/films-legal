// Mallory: somebody else's token and tickets, more photos than allowed, the album before the opening, code in names, a forged session.
import * as L from "./lib.mjs"; import { readFileSync } from "node:fs";
const ok = L.checks("hostile guest"), s = await L.serve(), code = "GEVIL", evil = '<img src=x onerror="window.pwned=1">';
const [b, , other] = await Promise.all([L.launch(), L.convex("webJoinDev:seedFilm", { code, title: evil, shotsPerPerson: 2, kind: "other", revealInMinutes: 300 }), L.convex("webJoinDev:seedFilm", { code: "GEVIL2", title: "Another party", shotsPerPerson: 2 })]);
const ph = L.phone(); if (L.ENGINE === "webkit") delete ph.isMobile; const c = await b.newContext(ph); await L.denyCamera(c); const p = await c.newPage(); ok.watch(p);
await L.join(p, `${s.base}/join.html?code=${code}`, evil.slice(0, 40)); await L.h1(p, /This roll/); ok(!(await p.evaluate(() => window.pwned)) && await L.text(p, ".can .na") === evil, "code in the party name and the guest name is only text");
const img = readFileSync(await L.jpeg(p, "e.jpg", 400, 600)), mal = (await L.session(p)).token, vic = (await L.web("join", { body: { code, name: "Vic" } })).json.token, far = (await L.web("join", { body: { code: "GEVIL2", name: "Far" } })).json.token;
const up = (u, t, body = img, type = "image/jpeg") => fetch(u, { method: "POST", headers: { Authorization: `Bearer ${t}`, "Content-Type": type }, body }).then(async r => ({ status: r.status, json: await r.json() }));
const tick = (t, id) => L.web("upload-url", { token: t, body: { photoClientId: id } }), commit = (t, id, u) => L.web("commit", { token: t, body: { photoClientId: id, imageTicket: u.image.ticket, thumbTicket: u.thumb.ticket } });
const id = crypto.randomUUID(), v = (await tick(vic, id)).json;
for (const [t, who] of [[mal, "same party"], [far, "other party"]]) { ok((await up(v.image.uploadUrl, t)).json.ok !== true, `foreign ticket refused at upload (${who})`); }
await Promise.all(["image", "thumb"].map(k => up(v[k].uploadUrl, vic))); ok((await commit(mal, id, v)).json.ok !== true, "foreign ticket refused at commit"); ok((await commit(vic, id, v)).json.ok === true, "its owner can still use it");
ok((await L.web("status", { token: "A".repeat(43) })).status === 401 && (await L.web("album", {})).status === 401, "made-up or missing token: 401");
for (const t of [mal, vic, far]) { const r = await L.web("album", { token: t }); ok(r.status === 403 && r.json.code === "not_revealed" && !/https?:/.test(JSON.stringify(r.json)), "album before the opening: refused, no address"); }
ok(!/https?:/.test(JSON.stringify((await L.web("status", { token: mal })).json).replace(/"coverUrl":"[^"]*"/, "")), "status holds no photo address");
const ids = Array.from({ length: 6 }, () => crypto.randomUUID()), all = await Promise.all(ids.map(async i => { const u = (await tick(mal, i)).json; if (!u.ok) return u.code; await Promise.all(["image", "thumb"].map(k => up(u[k].uploadUrl, mal))); const r = (await commit(mal, i, u)).json; return r.ok ? "in" : r.code; }));
const st = (await L.web("status", { token: mal })).json; ok(st.shotsUsed === 2 && st.shotsLeft === 0 && all.filter(x => x === "in").length === 2, `6 at once on a roll of 2: ${all.join(", ")}`);
ok((await tick(mal, crypto.randomUUID())).json.ok === false, "a seventh one: refused"); const w = (await tick(vic, crypto.randomUUID())).json; ok((await up(w.image.uploadUrl, vic, Buffer.from("<script>alert(1)</script>"))).status === 415, "a script instead of a photo: refused");
await p.reload(); await L.h1(p, /last one/); ok(true, "the page follows the server: roll full");
await p.evaluate(() => { const k = Object.keys(localStorage).find(k => /webjoin\.dev\.GEVIL$/.test(k)), v = JSON.parse(localStorage[k]); v.shotsLeft = 99; v.shotsUsed = 0; v.film.status = "revealed"; localStorage[k] = JSON.stringify(v); }); await p.reload(); await L.h1(p, /last one/); ok(await p.locator("#grid").count() === 0, "changed memory of the phone: the server decides");
ok((await fetch(L.SITE + "/web/status", { method: "POST", headers: { Origin: "https://evil.example", "Content-Type": "application/json", Authorization: `Bearer ${mal}` }, body: "{}" })).status === 403, "another website: refused");
await b.close(); s.close(); ok.end();
