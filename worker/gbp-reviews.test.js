/**
 * Google reviews block + area/blog links + schema checks.
 * Run: node worker/gbp-reviews.test.js
 * Regenerate the data file: node worker/gbp-reviews.test.js --print-data > worker/gbp-reviews-data.js
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { POST_LANDERS, listBlogPosts, resolveSitePath } from './blog-3link.js';
import { decodeEntities } from './blog-share.js';
import { BLOG_AREA, AREA_BLOGS } from './gbp-reviews-data.js';
import {
  AREA_PAGE_PATHS, GBP_HEADLINE, GBP_MARK, GBP_RATING, GBP_REVIEWS_URL, GBP_REVIEW_COUNT,
  applyGbpReviews,
} from './gbp-reviews.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const NON_AREA = new Set(['/services', '/faq', '/meet-the-testers', '/motorhome-carb-test', '/carb-obd-test', '/carb-ovi-test']);

function buildData() {
  const blogArea = {};
  const areaBlogs = {};
  for (const p of listBlogPosts()) {
    const l = POST_LANDERS[p.slug];
    if (!l || NON_AREA.has(l.path)) continue;
    const m = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(readFileSync(p.abs, 'utf8'));
    const title = decodeEntities((m ? m[1] : p.slug).replace(/<[^>]+>/g, '').replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))).replace(/\s+/g, ' ').trim();
    const urlPath = `/${p.dir.replace('site/', '')}/${p.slug}`;
    blogArea[urlPath] = { path: l.path, label: l.label };
    (areaBlogs[l.path] ||= []).push({ path: urlPath, title });
  }
  for (const k of Object.keys(areaBlogs)) areaBlogs[k] = areaBlogs[k].slice(0, 3);
  return { blogArea, areaBlogs };
}

if (process.argv.includes('--print-data')) {
  const { blogArea, areaBlogs } = buildData();
  console.log(`/**
 * Generated area ↔ blog map for worker/gbp-reviews.js.
 * Source of truth: POST_LANDERS in worker/blog-3link.js (+ each post's <h1>).
 * worker/gbp-reviews.test.js fails if this file drifts. Regenerate with:
 *   node worker/gbp-reviews.test.js --print-data > worker/gbp-reviews-data.js
 */
export const BLOG_AREA = ${JSON.stringify(blogArea, null, 2)};

export const AREA_BLOGS = ${JSON.stringify(areaBlogs, null, 2)};`);
  process.exit(0);
}

let passed = 0;
let failed = 0;
function assert(cond, msg) {
  if (cond) passed += 1;
  else { failed += 1; console.error('FAIL', msg); }
}
const count = (s, sub) => s.split(sub).length - 1;
function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const f = join(dir, n);
    if (statSync(f).isDirectory()) walk(f, out);
    else if (f.endsWith('.html')) out.push(f);
  }
  return out;
}
function ldBlocks(html) {
  return [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
}

// 1. Numbers match the single source of truth and the footer pill everywhere.
const cfg = JSON.parse(readFileSync(join(root, 'config/reviews.json'), 'utf8'));
assert(cfg.count === GBP_REVIEW_COUNT, `config/reviews.json count ${cfg.count} != ${GBP_REVIEW_COUNT}`);
assert(Number(GBP_RATING) === cfg.rating, 'rating matches config/reviews.json');
assert(cfg.google_reviews_url === GBP_REVIEWS_URL, 'GBP URL matches config/reviews.json');
assert(GBP_HEADLINE === `★ 5.0 · 36 Google reviews`, `headline ${GBP_HEADLINE}`);
let pills = 0;
for (const f of walk(join(root, 'site'))) {
  const h = readFileSync(f, 'utf8');
  for (const m of h.matchAll(/★\s*([\d.]+)\s*·\s*(\d+)\s*on Google/g)) {
    pills += 1;
    assert(m[1] === GBP_RATING && Number(m[2]) === GBP_REVIEW_COUNT, `stale footer pill in ${f}: ${m[0]}`);
  }
  assert(!/\b(?:3[0-5]|[12]\d) (?:Google )?reviews\b/.test(h), `stale review count text in ${f}`);
}
assert(pills >= 10, `expected footer pills, found ${pills}`);

// 2. Generated data is in sync with POST_LANDERS and post titles.
const built = buildData();
assert(JSON.stringify(built.blogArea) === JSON.stringify(BLOG_AREA), 'BLOG_AREA drifted; regenerate worker/gbp-reviews-data.js');
assert(JSON.stringify(built.areaBlogs) === JSON.stringify(AREA_BLOGS), 'AREA_BLOGS drifted; regenerate worker/gbp-reviews-data.js');
for (const p of AREA_PAGE_PATHS) assert(resolveSitePath(p), `area page file missing: ${p}`);
for (const [area, posts] of Object.entries(AREA_BLOGS)) {
  assert(resolveSitePath(area), `AREA_BLOGS lander missing: ${area}`);
  for (const post of posts) assert(resolveSitePath(post.path), `AREA_BLOGS post missing: ${post.path}`);
}

// 3. Every blog post: exactly one block, one GBP link set, in-body links intact, schema parses.
const bad = /\b628\b|Bryan|Gillis|\/shop\b|gillis/i;
let blogs = 0;
for (const p of listBlogPosts()) {
  const path = `/${p.dir.replace('site/', '')}/${p.slug}`;
  const src = readFileSync(p.abs, 'utf8');
  assert(!src.includes(GBP_MARK), `source already has the block: ${path}`);
  const r = applyGbpReviews(src, path);
  assert(r.applied, `block not applied: ${path}`);
  assert(count(r.html, `class="${GBP_MARK}"`) === 1, `block count != 1: ${path}`);
  assert(r.html.includes(`${GBP_RATING} · ${GBP_REVIEW_COUNT} Google reviews`), `headline missing: ${path}`);
  assert(r.html.includes(`href="${GBP_REVIEWS_URL}"`), `GBP link missing: ${path}`);
  const addedOnly = r.html;
  assert(!bad.test(addedOnly.slice(addedOnly.indexOf(`${GBP_MARK}-band`), addedOnly.indexOf(`${GBP_MARK}-band`) + 2500)), `forbidden text in block: ${path}`);
  assert(count(r.html, '"BreadcrumbList"') === 1, `BreadcrumbList count != 1: ${path}`);
  try { ldBlocks(r.html); passed += 1; } catch (e) { assert(false, `JSON-LD parse error: ${path} ${e.message}`); }
  assert(applyGbpReviews(r.html, path).applied === false, `not idempotent: ${path}`);
  // in-body 3-link rule still satisfied (contact, VIN app, lander)
  assert(r.html.includes('href="/contact"') && r.html.includes('https://carbcleantruckcheck.app'), `3-link broke: ${path}`);
  assert(r.html.indexOf(GBP_MARK) < r.html.search(/<section\b[^>]*class=["'][^"']*(?:cta-band|ncm-follow-band)/i), `block must precede CTA: ${path}`);
  blogs += 1;
}
assert(blogs >= 80, `expected 80+ posts, got ${blogs}`);

// 4. Every area page: one block, listed blogs not duplicated, links resolve, no dup breadcrumbs.
for (const path of AREA_PAGE_PATHS) {
  const file = resolveSitePath(path);
  const src = readFileSync(file, 'utf8');
  const r = applyGbpReviews(src, path);
  assert(r.applied, `block not applied: ${path}`);
  assert(count(r.html, `class="${GBP_MARK}"`) === 1, `block count != 1: ${path}`);
  assert(r.html.includes(`href="${GBP_REVIEWS_URL}"`), `GBP link missing: ${path}`);
  assert(count(r.html, '"BreadcrumbList"') === 1, `BreadcrumbList count != 1: ${path}`);
  try { ldBlocks(r.html); passed += 1; } catch (e) { assert(false, `JSON-LD parse error: ${path} ${e.message}`); }
  const notes = /<section class="ncm-gbp-reviews-notes"[\s\S]*?<\/section>/.exec(r.html);
  if (notes) {
    const hrefs = [...notes[0].matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    assert(new Set(hrefs).size === hrefs.length, `duplicate note links: ${path}`);
    for (const h of hrefs) {
      assert(resolveSitePath(h), `note link does not resolve: ${path} -> ${h}`);
      assert(!src.includes(`href="${h}"`), `note link already on page: ${path} -> ${h}`);
    }
    assert(!bad.test(notes[0]), `forbidden text in notes: ${path}`);
  }
  assert(applyGbpReviews(r.html, path).applied === false, `not idempotent: ${path}`);
}

// 5. Not applied elsewhere (SoCal, home, contact, blog index).
for (const path of ['/', '/socal', '/contact', '/blog', '/pricing', '/clean-truck-check-blog/index']) {
  assert(applyGbpReviews('<main><h1>x</h1></main>', path).applied === false, `should not apply to ${path}`);
}

// 6. Schema: the Worker never emits self-serving aggregateRating/review markup.
const idx = readFileSync(join(root, 'worker/index.js'), 'utf8');
assert(!/aggregateRating\s*:/.test(idx.replace(/\/\/.*$/gm, '')), 'worker/index.js must not emit aggregateRating');
for (const f of walk(join(root, 'site'))) {
  const h = readFileSync(f, 'utf8');
  for (const b of ldBlocks(h)) {
    const s = JSON.stringify(b);
    assert(!/"aggregateRating"|"reviewCount"/.test(s), `self-serving review schema in ${f}`);
  }
  // site/index.html is a protected template (site-lock); its static block is a known, flagged duplicate.
  if (f.endsWith('/site/index.html')) continue;
  const lb = ldBlocks(h).filter((b) => b['@type'] === 'LocalBusiness' || b['@type'] === 'AutoRepair');
  assert(lb.length === 0 || lb.every((b) => b['@id'] === 'https://norcalcarbmobile.com/#business'),
    `static LocalBusiness without the shared @id duplicates the Worker entity: ${f}`);
}

console.log(`gbp-reviews: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
