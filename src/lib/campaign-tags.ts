import { getConsent } from "@lib/consent";

// The tags Shopify reads to tell which campaign an order came from.
const CAMPAIGN_TAGS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
const CAMPAIGN_TAGS_COOKIE_NAME = "campaignTags";
const CAMPAIGN_TAGS_COOKIE_PATTERN = new RegExp(`(?:^|; )${CAMPAIGN_TAGS_COOKIE_NAME}=([^;]+)`);
// A purchase later than this is no longer credited to the campaign.
const MAX_AGE_IN_SECONDS = 60 * 60 * 24 * 30;
// Keeps a hand-crafted link from overflowing the cookie.
const MAX_TAG_LENGTH = 150;

const getLandingCampaignTags = (): URLSearchParams | null => {
  if (typeof window === "undefined") {
    return null;
  }

  const landingParams = new URLSearchParams(window.location.search);
  const campaignTags = new URLSearchParams();

  CAMPAIGN_TAGS.forEach((tag) => {
    const value = landingParams.get(tag);

    if (value) {
      campaignTags.set(tag, value.slice(0, MAX_TAG_LENGTH));
    }
  });

  // Not `size`: older Safari and Chrome lack it.
  return campaignTags.toString() !== "" ? campaignTags : null;
};

// Read once at load and held in memory only: client-side navigation has usually dropped the
// tags from the URL by the time the visitor accepts cookies.
let pendingCampaignTags = getLandingCampaignTags();

/** Keeps the tags of the latest campaign visit. Only to be called once cookies are accepted. */
export const storePendingCampaignTags = () => {
  if (pendingCampaignTags !== null) {
    document.cookie = `${CAMPAIGN_TAGS_COOKIE_NAME}=${encodeURIComponent(pendingCampaignTags.toString())}; path=/; max-age=${MAX_AGE_IN_SECONDS}; samesite=lax`;
  }

  pendingCampaignTags = null;
};

export const clearCampaignTags = () => {
  document.cookie = `${CAMPAIGN_TAGS_COOKIE_NAME}=; path=/; max-age=0`;
};

/**
 * The checkout lives on Shopify's domain, where it is the first page Shopify sees: the tags
 * have to travel in the URL for the order to be credited to the campaign.
 */
export const withCampaignTags = (url: string): string => {
  const storedCampaignTags =
    getConsent() === "granted" ? document.cookie.match(CAMPAIGN_TAGS_COOKIE_PATTERN)?.[1] : null;

  if (!storedCampaignTags) {
    return url;
  }

  const urlWithCampaignTags = new URL(url);

  try {
    new URLSearchParams(decodeURIComponent(storedCampaignTags)).forEach((value, tag) => {
      if (CAMPAIGN_TAGS.includes(tag)) {
        urlWithCampaignTags.searchParams.set(tag, value);
      }
    });
  } catch {
    // A cookie that no longer decodes must not get in the way of the checkout.
    return url;
  }

  return urlWithCampaignTags.toString();
};
