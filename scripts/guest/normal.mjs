// Noor: opens the link on an iPhone, joins, takes all photos, looks around, comes back after a reload.
import * as L from "./lib.mjs";
const ok = L.checks("normal guest"), s = await L.serve(), code = "GNORM";
const [b] = await Promise.all([L.launch(process.env.CAM ? [`--use-file-for-fake-video-capture=${process.env.CAM}`] : []),
  L.convex("webJoinDev:seedFilm", { code, title: "Maya & Jonas", shotsPerPerson: 3, kind: "wedding", revealInMinutes: 600 })]);
const c = await b.newContext({ ...L.phone(), ...(L.ENGINE === "webkit" ? { isMobile: undefined } : { permissions: ["camera", "clipboard-read", "clipboard-write"] }) }), p = await c.newPage(); ok.watch(p);
if (L.ENGINE === "webkit") await L.denyCamera(c); // this build of WebKit has no fake camera
const url = `${s.base}/join/${code}`;
await p.goto(url); await L.h1(p, /Maya & Jonas/); await L.settle(p); await L.shot(p, "1-invited");
ok(/3 photos for you\. You all look (today|tomorrow), /.test(await L.text(p, ".end")), "invitation says how many and when");
ok(await p.locator(".cam img").first().getAttribute("src") === "/assets/join/cam-wedding.webp", "red camera for a wedding");
ok(await L.text(p, ".nm") === "Maya & Jonas", "party name on the camera");
ok(await p.locator('a[href="/terms.html"]').count() >= 2 && await p.locator('a[href="/privacy.html"]').count() >= 2, "terms and privacy linked");
ok(await p.locator("[data-app]", { hasText: "Open in the app" }).isVisible(), "iPhone: open in the app");
ok((await p.locator("#smartBanner").getAttribute("content")).includes(`/join/${code}`), "smart banner opens this party");
ok(!/\$|price|free/i.test(await p.locator("#app").innerText()), "no price for a guest");
await p.locator("[data-copycode]").click(); await p.locator("[data-copycode]", { hasText: "Copied" }).or(p.locator(".toast")).first().waitFor({ timeout: 5000 }); ok(L.ENGINE === "webkit" || await p.evaluate(() => navigator.clipboard.readText()) === code, "code copied");
await p.locator("#join .go").click(); ok(await L.text(p, "#jerr") === "Type your name first.", "empty name refused");
await p.getByLabel("Your name").fill("  Noor  "); await p.keyboard.press("Enter");
await L.h1(p, /This roll is yours/); await L.settle(p); await L.shot(p, "2-yours");
ok(/3 photos, no more\. They open .*not even you/.test(await L.text(p, ".end")), "your roll: how many, when, hidden");
await p.reload(); await L.h1(p, /This roll is yours/); ok(true, "reload before the camera: same step");
await p.locator("#opencam").click();
const file = L.ENGINE === "webkit" && await L.jpeg(p, "n.jpg", 1200, 1600);
const photo = async n => { if (file) await L.pick(p, file); else { await p.locator("#shutter").click(); if (n) await L.waitLeft(p, n); } };
if (!file) { await L.live(p); await p.waitForTimeout(3600); await L.shot(p, "3-camera"); ok(await L.left(p) === 3, "3 left"); } else await L.h1(p, /No camera here/);
await photo(2); await L.sent(p); ok(true, "first photo confirmed by the server");
if (!file) await L.shot(p, "4-camera-sent");
const st = (await L.web("status", { token: (await L.session(p)).token })).json;
ok(st.shotsUsed === 1 && st.name === "Noor" && st.film.kind === "wedding", "server: 1 photo, name, kind");
ok(await L.pending(p) === 0, "nothing left waiting on the phone");
await p.reload(); if (!file) { await L.live(p); ok(await L.left(p) === 2, "reload: straight to the camera, 2 left"); } else await L.h1(p, /No camera here/);
await p.locator("#info").click(); await L.h1(p, /Maya & Jonas/); await L.settle(p); await L.shot(p, "5-party");
ok(/2 of your 3 left/.test(await L.text(p, ".end")), "party page: photos left"); ok(!(await p.evaluate(() => document.getElementById("video"))), "camera is off on the party page");
const ics = decodeURIComponent((await p.locator("a.cal").first().getAttribute("href")).split(",").slice(1).join(","));
ok(/BEGIN:VEVENT/.test(ics) && ics.replace(/\r\n /g, "").includes(`URL:${s.base}/join/${code}`) && ics.split("\r\n").every(l => Buffer.byteLength(l) <= 75), "calendar entry with the link");
const inv = p.locator(".act [data-invite]"); await inv.focus(); await p.keyboard.press("Enter"); await p.locator(".panel .qr svg").waitFor();
let inside = true; await p.waitForTimeout(100); for (let i = 0; i < 5; i++) { await p.keyboard.press("Tab"); inside &&= await p.evaluate(() => !!document.activeElement.closest(".panel")); }
ok(inside, "Tab stays in the sheet"); await p.waitForTimeout(400); await L.shot(p, "5b-invite"); await p.keyboard.press("Escape"); await p.locator(".modal").waitFor({ state: "detached" });
ok(await p.evaluate(() => document.activeElement.hasAttribute("data-invite")), "Escape gives the focus back");
await inv.click(); await p.locator(".panel .qr svg").waitFor(); await p.goBack(); await p.locator(".modal").waitFor({ state: "detached" }); ok(await p.locator(".party").count() === 1, "the phone's Back closes the sheet, not the page");
await p.locator("#opencam").click(); if (!file) await L.live(p); else await p.locator("#shutter").waitFor();
await photo(1); await p.waitForTimeout(600); await photo(); await L.h1(p, /your last one/); await p.waitForFunction(() => /All 3 are on the roll/.test(document.getElementById("fulltext").textContent), null, { timeout: 20000 });
await p.waitForTimeout(1500); await L.shot(p, "6-full"); ok(await p.locator("#cal").isVisible() && await p.locator(".und [data-copylink]").isVisible(), "full: calendar and copy link");
await p.reload(); await L.h1(p, /your last one/); ok(true, "reload with a full roll: the full page");
ok(!(await p.evaluate(() => /https?:[^"]*(storage|media)/.test(JSON.stringify(localStorage)))), "no photo address on the phone before the opening");
await b.close(); s.close(); ok.end();
