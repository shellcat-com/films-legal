// First visit on a slow line: 1 MB per second, 150 ms delay, empty cache. Something to see and the invitation within 2 seconds.
import * as L from "./lib.mjs";
const ok = L.checks("slow line"), s = await L.serve(), b = await L.launch();
await L.convex("webJoinDev:seedFilm", { code: "GSLOW", title: "Maya & Jonas", shotsPerPerson: 24, kind: "wedding", revealInMinutes: 600 });
for (let i = 1; i <= 3; i++) {
  const c = await b.newContext(L.phone()), p = await c.newPage(); ok.watch(p); const cdp = await c.newCDPSession(p); await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1e6, uploadThroughput: 5e5 }); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 2 });
  let bytes = 0; const files = []; cdp.on("Network.loadingFinished", e => { bytes += e.encodedDataLength; }); p.on("request", r => files.push(r.url().split("/").pop()));
  await p.goto(`${s.base}/join/GSLOW`, { waitUntil: "commit" }); await L.h1(p, /Maya/); await p.getByLabel("Your name").waitFor();
  const inv = await p.evaluate(() => performance.now()); await p.waitForFunction(() => [...document.querySelectorAll(".cam img,.cover img")].every(i => i.complete && i.naturalWidth)); const pic = await p.evaluate(() => performance.now());
  const fcp = await p.evaluate(() => performance.getEntriesByName("first-contentful-paint")[0]?.startTime); await p.waitForTimeout(300);
  console.log(`  visit ${i}: first paint ${Math.round(fcp)} ms, invitation ${Math.round(inv)} ms, its pictures ${Math.round(pic)} ms, ${Math.round(bytes / 1000)} kB: ${files.join(" ")}`);
  ok(fcp < 2000, "something to see within 2 s"); ok(inv < 2000, "the invitation within 2 s"); ok(!files.some(f => /^(roll|macro)/.test(f)), "no picture of a later step"); await c.close();
}
await b.close(); s.close(); ok.end();
