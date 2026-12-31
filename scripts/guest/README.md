# Made-up guests for `join.html`

Each script plays one guest in a real browser against the **dev** backend (never production) and ends with a count of checks.
They replace `webjoin-e2e.mjs` and `webjoin-ui-shots.mjs`, which knew the old page.

```sh
export CONVEX_DIR=/path/to/app-repo   # its Convex CLI must be signed in to dev
node scripts/guest/normal.mjs         # ENGINE=webkit for Safari's engine
```

| Script | Who |
|---|---|
| `normal` | joins, takes every photo, calendar, invite sheet, reload |
| `android` | refuses the camera; HEIC; second guest with the same name; WhatsApp's browser |
| `offline` | internet lost during a photo, reload, lost answers, hanging upload, no storage |
| `stops` | party full, private, over, deleted, removed guest, wrong code, busy server, server without `kind`, tracking text in the link, no signal for an old guest |
| `morning` | hold to open, first photos, album with two pages, save, late guest |
| `hostile` | someone else's token, too many photos, album before the opening, code in names |
| `controls` | flash, zoom, front camera (made-up phone camera), the Worker's invitation |
| `sizes` | every step on 12 screens, large text and less motion, with made-up answers. `ONLY=se1,large`, `SHOTS=1` |
| `speed` | first visit at 1 MB per second |

Optional: `CAM=file.mjpeg` (what the fake camera sees), `PHOTO_DIR` (JPEGs for the album), `OUT` (folder for the pictures), `PLAYWRIGHT`, `CHROMIUM`, `WEBKIT`.
After any change to the script in `join.html` run `node scripts/csp-hash.mjs`.
