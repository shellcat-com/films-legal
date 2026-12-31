/**
 * Homepage FAQ: rendered on the page and mirrored into the FAQPage JSON-LD
 * in app/layout.tsx, so the schema always matches the visible text.
 *
 * Every answer is true for version 4.2 and for 5.0, so the homepage does not
 * have to change on the day 5.0 goes live.
 */
export const FAQ_ITEMS: { q: string; a: string }[] = [
  {
    q: "What is Filmsera?",
    a: "A shared disposable camera for a wedding or party. The host sets it up in the iPhone app, guests join with a code or a link and take photos on their own phones. The photos stay hidden until the time the host picked, then you open them together.",
  },
  {
    q: "Do guests need the app?",
    a: "No. The invitation opens in the browser of any phone, without an app and without an account. Guests type a name and take photos. In the free iPhone app they get film looks too.",
  },
  {
    q: "Does it work on Android?",
    a: "Yes, for guests. They join and take photos in their phone's browser. To host a party you need an iPhone with iOS 17 or later.",
  },
  {
    q: "Can anyone see the photos early?",
    a: "No. The photos stay hidden until the time the host picked. Then they all open at once. The host can also keep the album to themselves.",
  },
  {
    q: "What does it cost?",
    a: "The app is free to download and guests never pay. The host pays once for each party: $4.99 for up to 30 guests, $24.99 for up to 100 or $49.99 for up to 250. If you used Filmsera before version 5.0, parties with up to 10 guests are free for you. Film Pro is a separate subscription for your own camera, with all 25 looks and no watermark: $1.99 a week, $5.99 a month or $34.99 a year. It renews until you cancel. Prices are in US dollars.",
  },
];
