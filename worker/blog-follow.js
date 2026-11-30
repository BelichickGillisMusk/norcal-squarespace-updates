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
 *
 * CSS is inlined (same pattern as blog-share.js). Do not put it in
 * site/assets/styles.css — that file is site-lock hashed.
 */

export const YT_CHANNEL = 'https://www.youtube.com/@norcalcarbmobile';
export const FB_PAGE = 'https://www.facebook.com/carbcleantruckcheck';
export const X_HANDLE = 'https://x.com/norcalcrbmbl';

export const FOLLOW_MARK = 'ncm-follow-band';

export const FOLLOW_STYLE = `<style id="ncm-follow-style">
section.ncm-follow-band{padding:8px 0 28px;background:var(--bg)}
.ncm-follow,.ncm-follow-links,.ncm-follow-links a{box-sizing:border-box}
.ncm-follow{width:100%;max-width:760px;margin:0 auto;padding:18px 20px;border:1px solid var(--line);border-radius:var(--radius);background:var(--bg-soft)}
.ncm-follow-title{margin:0 0 6px;font-family:var(--font-display);font-weight:700;font-size:1.05rem;color:var(--ink)}
.ncm-follow-lede{margin:0 0 14px;color:var(--muted);font-size:.92rem}
.ncm-follow-links{display:flex;flex-wrap:wrap;gap:10px;align-items:stretch}
.ncm-follow-links a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 16px;border-radius:8px;border:1.5px solid var(--line);background:#fff;color:var(--ink);font-size:.9rem;font-weight:700;text-decoration:none;line-height:1.2}
.ncm-follow-links a:hover,.ncm-follow-links a:focus-visible{border-color:var(--green);color:var(--ink)}
.blog-side .ncm-follow-links a{display:inline-flex;width:auto;padding:8px 16px;border-bottom:1.5px solid var(--line)}
@media (max-width:520px){.ncm-follow-links{flex-direction:column}.ncm-follow-links a{width:100%}}
</style>`;

export const FOLLOW_HTML = `  ${FOLLOW_STYLE}
  <section class="${FOLLOW_MARK}" aria-label="Watch and follow NorCal CARB Mobile">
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
  return typeof html === 'string' && html.includes(FOLLOW_MARK) && html.includes('id="ncm-follow-style"');
}

export function stripFollowCallout(html) {
  if (!html) return html;
  return html
    .replace(/\s*<style id="ncm-follow-style">[\s\S]*?<\/style>/i, '')
    .replace(/\s*<section class="ncm-follow-band"[\s\S]*?<\/section>/i, '');
}

/**
 * Insert the callout near the end of the article: before the green cta-band
 * when present, otherwise before </main>. Booking CTAs are left in place.
 */
export function insertFollowCallout(html) {
  if (!html || hasFollowCallout(html)) return { html, applied: false };
  const clean = stripFollowCallout(html);
  const block = `\n${FOLLOW_HTML}`;
  const cta = clean.search(/<section\b[^>]*class=["'][^"']*cta-band/i);
  if (cta >= 0) {
    return { html: `${clean.slice(0, cta)}${block}${clean.slice(cta)}`, applied: true };
  }
  const mainClose = clean.toLowerCase().lastIndexOf('</main>');
  if (mainClose >= 0) {
    return { html: `${clean.slice(0, mainClose)}${block}${clean.slice(mainClose)}`, applied: true };
  }
  return { html: clean, applied: false };
}

export function applyBlogFollow(html) {
  return insertFollowCallout(html);
}

/** Footer X on a few posts still pointed at the retired @carbcleantruck handle. */
export function replaceRetiredSocial(html) {
  if (!html) return html;
  return html
    .replaceAll('https://x.com/carbcleantruck', X_HANDLE)
    .replaceAll('https://www.youtube.com/@CARBCLEANTRUCKMOBILE', YT_CHANNEL)
    .replaceAll('https://youtube.com/@CARBCLEANTRUCKMOBILE', YT_CHANNEL);
}
