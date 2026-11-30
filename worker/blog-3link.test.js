/**
 * Every blog post must have in-body links to /contact, the VIN app, and its matching lander.
 * Run: node worker/blog-3link.test.js
 */
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  POST_LANDERS,
  VIN_APP,
  auditPost,
  listBlogPosts,
  resolveSitePath,
} from './blog-3link.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let passed = 0;
let failed = 0;
function assert(cond, msg) {
  if (cond) passed += 1;
  else {
    failed += 1;
    console.error('FAIL', msg);
  }
}

const posts = listBlogPosts();
assert(posts.length >= 80, `expected 80+ posts, found ${posts.length}`);

const mapped = new Set(Object.keys(POST_LANDERS));
const found = new Set(posts.map((p) => p.slug));
for (const slug of found) {
  assert(mapped.has(slug), `missing lander mapping for ${slug}`);
}
for (const slug of mapped) {
  assert(found.has(slug), `lander mapping has no post file: ${slug}`);
}

for (const lander of Object.values(POST_LANDERS)) {
  const resolved = resolveSitePath(lander.path);
  assert(!!resolved, `lander ${lander.path} must exist under site/`);
  assert(!lander.label.toLowerCase().includes('ctc'), `lander label must not say CTC: ${lander.label}`);
}

assert(existsSync(join(root, 'site/carb-test-near-me-oakland.html')), 'Oakland lander exists');
assert(existsSync(join(root, 'site/carb-test-near-me-rancho-cordova.html')), 'Rancho Cordova lander exists');
assert(!existsSync(join(root, 'site/carb-test-near-me-stockton.html')), 'do not invent /carb-test-near-me-stockton');

for (const post of posts) {
  const a = auditPost(post);
  assert(!!a.lander, `${post.rel} has a lander mapping`);
  assert(a.hasContact, `${post.rel} in-body must link /contact`);
  assert(a.hasVin, `${post.rel} in-body must link ${VIN_APP}`);
  if (a.lander) {
    assert(a.hasLander, `${post.rel} in-body must link ${a.lander.path}`);
  }
  assert(a.broken.length === 0, `${post.rel} broken internal hrefs: ${a.broken.join(', ')}`);
  assert(!/\bBryan\b|\bGillis\b/.test(a.html), `${post.rel} customer HTML must not name Bryan/Gillis`);
}

const oakland = auditPost(posts.find((p) => p.slug.includes('east-bay-municipal')));
assert(oakland.hasLander, 'Oakland EBMUD post links /carb-test-near-me-oakland');
const mitchell = auditPost(posts.find((p) => p.slug.includes('mitchell-concrete')));
assert(mitchell.hasLander, 'Mitchell Concrete post links /carb-test-near-me-rancho-cordova');
const newestA = auditPost(posts.find((p) => p.slug === 'compliant-by-norcal-carb-mobile'));
assert(newestA.hasContact && newestA.hasVin && newestA.hasLander, 'PR #242 post has all 3 in-body links');
const newestB = auditPost(posts.find((p) => p.slug === 'would-1960s-rock-tour-bus-pass-carb-clean-truck-check'));
assert(newestB.hasContact && newestB.hasVin && newestB.hasLander, 'PR #243 post has all 3 in-body links');

console.log(`blog-3link: ${posts.length} posts`);
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
