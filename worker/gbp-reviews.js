/**
 * Google reviews block + area <-> blog links for blog posts and area pages.
 *
 * Applied by the Worker (like blog-share / blog-follow), so every current and
 * future post gets it without editing post HTML one file at a time.
 *
 * Numbers: GBP_RATING / GBP_REVIEW_COUNT mirror config/reviews.json (the single
 * source of truth) and the footer pill "★ 5.0 · 36 on Google".
 * worker/gbp-reviews.test.js fails if either drifts. Never hand-type new numbers.
 *
 * Schema: this does NOT add aggregateRating/review markup. Google forbids
 * self-serving review stars on LocalBusiness pages (see config/reviews.json).
 * The only JSON-LD added here is a BreadcrumbList when the page has none.
 */
import { BLOG_AREA, AREA_BLOGS } from './gbp-reviews-data.js';
import { esc, decodeEntities, isBlogPostPath } from './blog-share.js';

export const GBP_RATING = '5.0';
export const GBP_REVIEW_COUNT = 36;
export const GBP_REVIEWS_URL = 'https://maps.google.com/?cid=16019693078134296096';
export const GBP_MARK = 'ncm-gbp-reviews';
const SITE = 'https://norcalcarbmobile.com';

export const GBP_HEADLINE = `★ ${GBP_RATING} · ${GBP_REVIEW_COUNT} Google reviews`;

/** Area / city landers that get the block. SoCal (Moreno Valley) is excluded: different phone and prices. */
export const AREA_PAGE_PATHS = new Set([
  '/areas', '/areas-fairfield', '/bay-area-mobile-carb', '/butte-county-carb-testing',
  '/carb-mobile-test-near-me', '/carb-test-bay-area', '/carb-test-near-me',
  '/carb-test-near-me-oakland', '/carb-test-near-me-rancho-cordova',
  '/carb-test-near-me-redwood-city', '/carb-test-near-me-san-francisco',
  '/carb-test-near-me-san-jose', '/carb-test-near-me-tracy',
  '/carb-test-near-me-west-sacramento', '/carb-test-stockton',
  '/central-valley-sierra-carb-testing', '/clean-truck-check-hayward',
  '/clean-truck-check-lodi', '/napa-sonoma-carb-testing', '/sacramento-carb-testing',
  '/sacramento-valley-foothills-carb-testing', '/stockton-clean-truck-check',
]);

/** Area pages that share another lander's blog list. */
const AREA_BLOG_ALIAS = { '/stockton-clean-truck-check': '/carb-test-stockton' };

export function isAreaPagePath(path) {
  return AREA_PAGE_PATHS.has(path);
}

const BOX_STYLE =
  'max-width:760px;margin:0 auto;padding:16px 20px;border:1px solid var(--line,#d5dbd7);' +
  'border-radius:var(--radius,12px);background:var(--bg-soft,#f6f8f7);box-sizing:border-box';
const LINK_STYLE = 'color:inherit;text-decoration:underline;text-underline-offset:3px';

function hasHref(html, path) {
  return html.includes(`href="${path}"`) || html.includes(`href='${path}'`) ||
    html.includes(`href="${path}/"`) || html.includes(`href="${SITE}${path}"`);
}

function h1Text(html) {
  const m = /<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
  if (!m) return '';
  return decodeEntities(m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
}

function breadcrumbTag(html, path) {
  if (/"BreadcrumbList"/.test(html)) return '';
  const name = h1Text(html);
  if (!name) return '';
  const blog = /^\/(blog|clean-truck-check-blog)\//.test(path);
  const items = [{ name: 'Home', url: `${SITE}/` }];
  if (blog) items.push({ name: 'Blog', url: `${SITE}/blog` });
  else if (path !== '/areas') items.push({ name: 'Service areas', url: `${SITE}/areas` });
  items.push({ name, url: `${SITE}${path}` });
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })),
  };
  return `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
}

export function reviewsBlockHtml(extraHtml = '') {
  return `  <section class="${GBP_MARK}-band" style="padding:8px 0 24px">
    <div class="wrap">
      <aside class="${GBP_MARK}" aria-label="Google reviews" style="${BOX_STYLE}">
        <p style="margin:0 0 4px;font-weight:700;font-size:1.05rem"><a href="${GBP_REVIEWS_URL}" target="_blank" rel="noopener" style="${LINK_STYLE}"><span style="color:#f5b301" aria-hidden="true">★</span> ${GBP_RATING} · ${GBP_REVIEW_COUNT} Google reviews</a></p>
        <p style="margin:0;color:var(--muted,inherit);font-size:.92rem">Rated ${GBP_RATING} out of 5 on Google by NorCal CARB Mobile customers. <a href="${GBP_REVIEWS_URL}" target="_blank" rel="noopener" style="${LINK_STYLE}">Read the reviews</a>.</p>${extraHtml}
      </aside>
    </div>
  </section>
`;
}

function relatedPostsHtml(html, path) {
  const key = AREA_BLOG_ALIAS[path] || path;
  const posts = (AREA_BLOGS[key] || []).filter((p) => !hasHref(html, p.path));
  if (!posts.length) return '';
  const items = posts
    .map((p) => `          <li><a href="${esc(p.path)}">${esc(p.title)}</a></li>`)
    .join('\n');
  return `  <section class="${GBP_MARK}-notes" aria-label="Field notes for this area">
    <div class="wrap">
      <div style="max-width:760px;margin:0 auto;padding:0 0 8px">
        <h2 style="font-size:1.15rem;margin:0 0 8px">More field notes for this area</h2>
        <ul style="margin:0;padding-left:1.2em;line-height:1.6">
${items}
        </ul>
      </div>
    </div>
  </section>
`;
}

function insertBeforeCta(html, block) {
  // Before the follow band or the CTA band, whichever comes first: reviews, follow, CTA.
  const at = html.search(/<section\b[^>]*class=["'][^"']*(?:cta-band|ncm-follow-band)/i);
  if (at >= 0) return `${html.slice(0, at)}${block}${html.slice(at)}`;
  const mainClose = html.toLowerCase().lastIndexOf('</main>');
  if (mainClose >= 0) return `${html.slice(0, mainClose)}${block}${html.slice(mainClose)}`;
  return null;
}

/** Add the reviews block (and area links / breadcrumb) to a blog post or area page. */
export function applyGbpReviews(html, path) {
  if (!html || html.includes(GBP_MARK)) return { html, applied: false };
  const blog = isBlogPostPath(path);
  if (!blog && !isAreaPagePath(path)) return { html, applied: false };
  let extra = '';
  if (blog) {
    // The matching local page is already linked in-body by the 3-link rule; add it only if missing.
    const lander = BLOG_AREA[path];
    if (lander && !hasHref(html, lander.path)) {
      extra = `\n        <p style="margin:8px 0 0;font-size:.92rem">Related local page: <a href="${esc(lander.path)}" style="${LINK_STYLE}">${esc(lander.label)}</a></p>`;
    }
  }
  const block =
    (blog ? '' : relatedPostsHtml(html, path)) + reviewsBlockHtml(extra) + breadcrumbTag(html, path);
  const out = insertBeforeCta(html, `\n${block}`);
  return out === null ? { html, applied: false } : { html: out, applied: true };
}
