// Leo arrives when it is full. Also: private, over, removed, deleted, wrong code, no code, too many tries, busy, no internet, and today's server without `kind`.
import * as L from "./lib.mjs";
const ok = L.checks("full and other dead ends"), s = await L.serve(), seed = o => L.convex("webJoinDev:seedFilm", o);
const [b, , cap, , gone] = await Promise.all([L.launch(), seed({ code: "GFULL", title: "Small dinner", guestCap: 1, kind: "dinner" }), seed({ code: "GCAP2", title: "Two of us", guestCap: 2, kind: "trip", revealInMinutes: 90 }), seed({ code: "GPRIV", title: "Secret", hostOnly: true }), seed({ code: "GGONE", title: "Lisbon", shotsPerPerson: 5, kind: "trip" }), seed({ code: "GPOOR", title: "Weak signal", shotsPerPerson: 5, kind: "dinner", revealInMinutes: 300 })]);
const ph = L.phone(); if (L.ENGINE === "webkit") delete ph.isMobile; const c = await b.newContext(ph), p = await c.newPage(); ok.watch(p); const go = (q, pg = p) => pg.goto(`${s.base}/join.html${q}`), end = (pg = p) => L.text(pg, ".end");
await go("?code=GFULL"); await L.h1(p, /This party is full/); await L.settle(p); await L.shot(p, "9-partyfull"); ok(/Ask Dev Host to make room/.test(await end()) && !(await p.locator("#join").count()), "full: own page, no form");
await go("?code=GCAP2"); await p.getByLabel("Your name").fill("Leo"); await L.web("join", { body: { code: "GCAP2", name: "Faster" } }); await p.locator("#join .go").click(); await L.h1(p, /This party is full/); ok(true, "full while typing the name");
await go("?code=GPRIV"); await L.h1(p, /Join in the app/); ok(!(await p.locator("#join").count()), "private album: only the app");
await go("?code=QZ7WRONG"); await L.h1(p, /No party has this code/); await L.settle(p); await L.shot(p, "10-wrongcode"); ok(await p.locator("#codeForm .field").inputValue() === "QZ7WRONG", "the wrong code stands there to repair");
await p.locator("#codeForm .field").fill("gc ap2"); await p.keyboard.press("Enter"); await p.waitForURL(/code=GCAP2/); ok(true, "typed code with a space opens the party");
await go("?code=GCAP2?fbclid=IwAR0abc"); await L.h1(p, /This party is full/); ok(true, "a link with tracking text glued on opens the same party");
await go(""); await L.h1(p, /Type the code/); await L.settle(p); await L.shot(p, "11-typecode");
const mock = async (status, body, re) => { await c.route("**/web/lookup", r => status ? r.fulfill({ status, contentType: "application/json", headers: { "Access-Control-Allow-Origin": s.base }, body: JSON.stringify(body) }) : r.abort()); await go("?code=GCAP2"); await L.h1(p, re); await c.unroute("**/web/lookup"); };
await mock(429, { ok: false, code: "rate_limited" }, /Too many tries/); ok(!/internet/.test(await end()), "429 is not called a bad connection");
await mock(503, { ok: false, code: "busy" }, /Many guests at once/); await mock(0, 0, /No connection/); await p.locator("[data-again]").click(); await L.h1(p, /This party is full/); ok(true, "try again after no connection");
await mock(200, { ok: true, film: { title: "Old one", status: "revealed", revealAt: null, shotsPerPerson: 5, hostName: "Ann", coverUrl: null, memberCount: 4, shotCount: 0, guestCap: null, hostOnly: false, full: false, ended: true } }, /This party is over/);
ok(await p.locator(".cam img").first().getAttribute("src") === "/assets/join/cam-other.webp", "no kind from today's server: black camera");
await mock(200, { ok: true, film: { title: "Old server", status: "active", revealAt: null, shotsPerPerson: 0, hostName: null, coverUrl: null, memberCount: 1, shotCount: 0, guestCap: null, inviteCode: "GCAP2", hostOnly: false, full: false, ended: false, kind: "rave" } }, /Old server/); ok(/Take as many photos as you like\. You all look when the host opens them/.test(await end()), "unlimited photos, no time, no host name");
// the host removes a guest; the host deletes the party
const guest = async (code, name) => { const x = await b.newContext(ph); await L.denyCamera(x); const g = await x.newPage(); ok.watch(g); await L.join(g, `${s.base}/join.html?code=${code}`, name); await L.h1(g, /This roll/); return g; };
await seed({ code: "GCAP2", title: "Two of us", kind: "trip", revealInMinutes: 90 }).then(x => Object.assign(cap, x)); const [r, d] = await Promise.all([guest("GCAP2", "Rita"), guest("GGONE", "Dora")]);
const list = await L.convex("webJoin:listWebGuests", { filmClientId: cap.clientId }, cap.hostIdentity); await Promise.all([L.convex("webJoin:removeWebGuest", { filmClientId: cap.clientId, memberClientId: list[0].memberClientId, deletePhotos: true }, cap.hostIdentity), L.convex("webJoinDev:deleteFilm", { code: "GGONE" })]);
await Promise.all([r.reload(), d.reload()]); await L.h1(r, /not in this party any more/); ok(!(await r.locator("#join").count()), "removed guest: told, no way in"); await r.reload(); await L.h1(r, /not in this party any more/); ok(true, "and after a reload");
await L.h1(d, /This party is gone/); ok(true, "deleted party: said so");
// joined on the old page (nothing about the party stored), then a reload without internet: never the name form again
const o = await guest("GPOOR", "Olga"); await o.evaluate(() => { const k = Object.keys(localStorage).find(k => /^filmsera\.webjoin\.dev\.[A-Z0-9]+$/.test(k)), v = JSON.parse(localStorage.getItem(k)); delete v.film; localStorage.setItem(k, JSON.stringify(v)); });
const oc = o.context(); await oc.route("**/web/status", r => r.abort()); await o.reload(); await L.h1(o, /No connection/); ok(!(await o.locator("#join").count()), "old session without internet: try again, no form");
await oc.unroute("**/web/status"); await o.locator("[data-again]").click(); await L.h1(o, /This roll/); ok((await L.session(o)).name === "Olga", "back online: still Olga on the same roll");
// the photos were taken offline after the party
await oc.route("**/web/status", async r => { const a = await r.fetch(), j = await a.json(); j.film = { ...j.film, status: "revealed", ended: true }; await r.fulfill({ response: a, body: JSON.stringify(j) }); });
await o.reload(); await L.h1(o, /This party is over/); ok(true, "photos gone: the party is over");
await b.close(); s.close(); ok.end();
