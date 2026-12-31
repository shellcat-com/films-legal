import { APP_STORE_URL } from "../lib/site";

/**
 * Apple's own badge. The link stays in the same tab on purpose: the browsers
 * inside Instagram and TikTok can ignore a link that wants a new tab.
 */
export function AppStoreBadge() {
  return (
    <a className="badge" href={APP_STORE_URL} data-cta="app_store">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/shots/app-store-badge.svg" alt="Download Filmsera on the App Store" width={264} height={88} />
    </a>
  );
}
