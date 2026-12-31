/* eslint-disable @next/next/no-img-element */
import { AppStoreBadge } from "../components/AppStore";
import { FAQ_ITEMS } from "../lib/faq";
import { APP_ID, APP_STORE_URL } from "../lib/site";

const STEPS = [
  { img: "name", alt: "Four cameras in four colors, each with the name of a party on it", h: "Give your party a camera", p: "Name it, pick the day and the time the photos open." },
  { img: "guest", alt: "A guest's phone taking a photo of a laughing bride", h: "Guests scan and shoot", p: "On any phone, in the browser. No app and no account." },
  { img: "lens", alt: "A closed camera lens with a glimpse of the couple inside", h: "Nobody peeks", p: "The photos stay hidden until the time you picked." },
  { img: "album", alt: "The album of a party with photos from every guest", h: "You all look together", p: "One album, with the name of who took each photo." },
];

const PHOTOS = [
  ["wedding-dance", "A bride dancing while her guests clap"],
  ["birthday-girl", "A woman blowing out candles with friends around her"],
  ["crowd-lights", "A couple running through sparklers"],
  ["friends-hug", "Two friends laughing on the dance floor"],
  ["champagne", "A long dinner table outside under string lights"],
  ["confetti", "Guests dancing in a barn"],
  ["wedding-steps", "A laughing bride with a glass in her hand"],
  ["friends-toast", "Friends raising their glasses at the table"],
];

const PASSES = [
  ["Party", "Up to 30 guests", "$4.99"],
  ["Celebration", "Up to 100 guests, video in the app", "$24.99"],
  ["Wedding", "Up to 250 guests, video in the app", "$49.99"],
];

const PAGES = [
  ["Weddings", "/weddings/"],
  ["Parties and birthdays", "/parties/"],
  ["Holiday parties", "/holiday-parties/"],
  ["Vintage film camera", "/vintage-film-camera/"],
  ["How it works, step by step", "/how-it-works/"],
  ["Compare with other apps", "/vs/"],
];

const FOOT = [
  ["All 25 looks", "/looks/"],
  ["Journal", "/blog/"],
  ["FAQ", "/faq/"],
  ["Support", "/support.html"],
  ["Privacy", "/privacy.html"],
  ["Terms", "/terms.html"],
];

/* Copy button of the help box. Plain script: it works before React wakes up. */
const COPY = `document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-copy]");if(!b)return;var u=b.getAttribute("data-copy"),s=document.getElementById("copied");function ok(){s.textContent="Copied. Paste it in Safari."}function old(){var t=document.createElement("textarea");t.value=u;t.style.position="fixed";t.style.opacity="0";document.body.appendChild(t);t.select();var y=false;try{y=document.execCommand("copy")}catch(x){}t.remove();y?ok():s.textContent=u}navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(u).then(ok,old):old()});`;

/* The bar at the bottom shows only while no other App Store button is on the screen. */
const DOCK = `if("IntersectionObserver"in window){var seen=new Set(),dock=document.getElementById("dock"),io=new IntersectionObserver(function(l){l.forEach(function(e){e.isIntersecting?seen.add(e.target):seen.delete(e.target)});dock.classList.toggle("on",!seen.size)});document.querySelectorAll(".store .badge,.last .badge,.foot").forEach(function(b){io.observe(b)})}document.querySelector(".help").addEventListener("toggle",function(){this.open&&this.scrollIntoView({block:"nearest"})});`;

export default function HomePage() {
  return (
    <>
      <header className="hero">
        <div className="bar">
          <a className="brand" href="/">
            <img src="/assets/home/icon.webp" alt="" width={40} height={40} />
            Filmsera
          </a>
          <a className="pill" href="#how">How it works</a>
        </div>
        <img className="art" src="/assets/home/header.webp" alt="A red film camera with the names Maya and Jonas on it, in front of a strip of party photos" width={1920} height={823} fetchPriority="high" />
        <div className="get">
          <h1>One camera for the whole party</h1>
          <p className="lead">Every guest shoots on their own phone. You get all the photos.</p>
          <div className="store">
            <AppStoreBadge />
            <div className="qr">
              <img src="/shots/appstore-qr.png" alt="Code that opens Filmsera in the App Store" width={88} height={88} />
              <span>Or scan it with your iPhone</span>
            </div>
          </div>
          <a className="second for-ios" href="/join.html">Got an invitation? Type your code</a>
          <p className="fine for-ios">Free to download. Guests never pay.</p>
          <p className="fine for-android">Filmsera is an iPhone app. With an invitation you can join on Android too, right in this browser.</p>
          <details className="help">
            <summary>App Store not opening?</summary>
            <div>
              <p>Some apps block the way to the App Store. Open their menu (the three dots) and choose “Open in browser”, or copy the link and paste it in Safari.</p>
              <p className="two">
                <a href={`itms-apps://apps.apple.com/app/id${APP_ID}`}>Try again</a>
                <button type="button" data-copy={APP_STORE_URL}>Copy the link</button>
              </p>
              <p id="copied" role="status" />
            </div>
          </details>
        </div>
      </header>

      <main>
        <section id="how" className="wrap">
          <h2>How it works</h2>
          <ol className="steps">
            {STEPS.map((s) => (
              <li key={s.img}>
                <img src={`/assets/home/${s.img}.webp`} alt={s.alt} width={720} height={900} loading="lazy" />
                <h3>{s.h}</h3>
                <p>{s.p}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-label="Photos from a party">
          <div className="roll" tabIndex={0} role="group" aria-label="Party photos, scroll sideways">
            {PHOTOS.map(([f, alt]) => (
              <div key={f}><img src={`/assets/home/photo-${f}.webp`} alt={alt} width={480} height={600} loading="lazy" /></div>
            ))}
          </div>
        </section>

        <section className="wrap split">
          <img src="/assets/home/looks.webp" alt="The same wedding photo in nine film looks, from Instant to Midnight" width={720} height={900} loading="lazy" />
          <div>
            <h2>25 film looks</h2>
            <p className="lead">Instant, disposable, black and white, video and more. Some are free, all 25 come with Film Pro. Change the look later, the original stays.</p>
            <p><a className="more" href="/looks/">See all looks</a></p>
          </div>
        </section>

        <section id="pricing" className="wrap narrow">
          <h2>Guests never pay</h2>
          <p className="lead">The app is free to download. The host pays once for each party.</p>
          <div className="paper">
            <ul className="prices">
              {PASSES.map(([n, d, c]) => (
                <li key={n}><span><b>{n}</b>{d}</span><strong>{c}</strong></li>
              ))}
            </ul>
            <p className="fine left">If you used Filmsera before version 5.0, parties with up to 10 guests are free for you.</p>
            <p className="fine left">Film Pro is a separate subscription for your own camera, with all 25 looks and no watermark: $1.99 a week, $5.99 a month or $34.99 a year. It renews until you cancel. Prices in US dollars, the App Store shows yours before you pay.</p>
          </div>
        </section>

        <section id="faq" className="wrap narrow">
          <h2>Good to know</h2>
          {FAQ_ITEMS.map((f) => (
            <details className="q" key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </section>

        <section className="wrap narrow last">
          <h2>Your party is next</h2>
          <AppStoreBadge />
          <p className="fine">For iPhone, iOS 17 or later.</p>
        </section>

        <nav className="wrap pages" aria-label="More about Filmsera">
          {PAGES.map(([n, h]) => <a key={h} href={h}>{n}</a>)}
        </nav>
      </main>

      <footer className="wrap foot">
        {FOOT.map(([n, h]) => <a key={h} href={h}>{n}</a>)}
        <span>© 2026 Filmsera</span>
      </footer>
      <div className="dock" id="dock">
        <span className="brand">
          <img src="/assets/home/icon.webp" alt="" width={40} height={40} />
          Filmsera
        </span>
        <AppStoreBadge />
      </div>
      <script dangerouslySetInnerHTML={{ __html: COPY + DOCK }} />
    </>
  );
}
