/**
 * Compact "Watch & Follow NorCal CARB Mobile" callout for live blog posts.
 *
 * Verified Scarlett channels only:
 *   YouTube  https://www.youtube.com/@norcalcarbmobile
 *   Facebook https://www.facebook.com/carbcleantruckcheck
 *   X        https://x.com/norcalcrbmbl
 *
 * Never link @CARBCLEANTRUCKMOBILE, @bgillis99, @carbmobile, or @carbcleantruck.
 * Field short https://www.youtube.com/shorts/q8osFPN8jyI is on @norcalcarbmobile
 * (see site/videos.html) — the callout links the channel so every post stays compact.
 */

export const YT_CHANNEL = 'https://www.youtube.com/@norcalcarbmobile';
export const FB_PAGE = 'https://www.facebook.com/carbcleantruckcheck';
export const X_HANDLE = 'https://x.com/norcalcrbmbl';

export const FOLLOW_MARK = 'ncm-follow-band';

export const FOLLOW_HTML = `  <section class="${FOLLOW_MARK}" aria-label="Watch and follow NorCal CARB Mobile">
    <div class="wrap">
      <aside class="ncm-follow">
        <p class="ncm-follow-title">Watch &amp; Follow NorCal CARB Mobile</p>
        <p class="ncm-follow-lede">Yard tests and Clean Truck Check clips on the verified YouTube, Facebook, and X channels.</p>
        <div class="ncm-follow-links">
          <a href="${YT_CHANNEL}" target="_blank" rel="noopener">YouTube</a>
          <a href="${FB_PAGE}" target="_blank" rel="noopener">Facebook</a>
          <a href="${X_HANDLE}" target="_blank" rel="noopener">X</a>
        </div>
      </aside>
    </div>
  </section>
`;

export function hasFollowCallout(html) {
  return typeof html === 'string' && html.includes(FOLLOW_MARK);
}

/**
 * Insert the callout near the end of the article: before the green cta-band
 * when present, otherwise before </main>. Booking CTAs are left in place.
 */
export function insertFollowCallout(html) {
  if (!html || hasFollowCallout(html)) return { html, applied: false };
  const block = `\n${FOLLOW_HTML}`;
  const cta = html.search(/<section\b[^>]*class=["'][^"']*cta-band/i);
  if (cta >= 0) {
    return { html: `${html.slice(0, cta)}${block}${html.slice(cta)}`, applied: true };
  }
  const mainClose = html.toLowerCase().lastIndexOf('</main>');
  if (mainClose >= 0) {
    return { html: `${html.slice(0, mainClose)}${block}${html.slice(mainClose)}`, applied: true };
  }
  return { html, applied: false };
}

export function applyBlogFollow(html) {
  return insertFollowCallout(html);
}

/** Footer X on a few posts still pointed at the retired @carbcleantruck handle. */
export function replaceRetiredSocial(html) {
  if (!html) return html;
  return html
    .replaceAll('https://x.com/carbcleantruck', X_HANDLE)
    .replaceAll('https://twitter.com/carbcleantruck', X_HANDLE)
    .replaceAll('https://www.twitter.com/carbcleantruck', X_HANDLE)
    .replaceAll('https://www.youtube.com/@CARBCLEANTRUCKMOBILE', YT_CHANNEL)
    .replaceAll('https://youtube.com/@CARBCLEANTRUCKMOBILE', YT_CHANNEL);
}
