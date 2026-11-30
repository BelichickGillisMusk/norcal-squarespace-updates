/**
 * Follow callout on every live blog post. Run: node worker/blog-follow.test.js
 */
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  applyBlogFollow,
  FOLLOW_HTML,
  FB_PAGE,
  X_HANDLE,
  YT_CHANNEL,
  hasFollowCallout,
  replaceRetiredSocial,
} from './blog-follow.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let passed = 0;
let failed = 0;
function assert(cond, msg) {
  if (cond) passed += 1;
  else {
    failed += 1;
    console.error(`FAIL ${msg}`);
  }
}

assert(FOLLOW_HTML.includes('id="ncm-follow-style"'), 'inline CSS (styles.css is site-lock hashed)');
assert(FOLLOW_HTML.includes('box-sizing:border-box'), 'box-sizing in follow CSS');
assert(FOLLOW_HTML.includes(YT_CHANNEL), 'youtube channel in snippet');
assert(FOLLOW_HTML.includes(FB_PAGE), 'facebook in snippet');
assert(FOLLOW_HTML.includes(X_HANDLE), 'x in snippet');
assert(!FOLLOW_HTML.includes('x.com/carbcleantruck'), 'snippet must not use retired X');
assert(!/CARBCLEANTRUCKMOBILE|bgillis99|@carbmobile/i.test(FOLLOW_HTML), 'snippet forbids retired handles');
assert(!/Bryan|Gillis|628-999-3912|\$37\.50/i.test(FOLLOW_HTML), 'snippet copy lock');

const retired = replaceRetiredSocial(
  '<a href="https://x.com/carbcleantruck"></a><a href="https://www.youtube.com/@CARBCLEANTRUCKMOBILE"></a>',
);
assert(retired.includes(X_HANDLE), 'replace X handle');
assert(retired.includes(YT_CHANNEL), 'replace retired YouTube');
assert(!retired.includes('carbcleantruck'), 'retired X gone');
assert(!retired.includes('CARBCLEANTRUCKMOBILE'), 'retired YT gone');

const dirs = [
  ['site/blog', '/blog/'],
  ['site/clean-truck-check-blog', '/clean-truck-check-blog/'],
];
let posts = 0;
for (const [dir, prefix] of dirs) {
  for (const name of readdirSync(join(root, dir))) {
    if (!name.endsWith('.html') || name === 'index.html') continue;
    posts += 1;
    const rel = `${dir}/${name}`;
    const html = readFileSync(join(root, rel), 'utf8');
    assert(hasFollowCallout(html), `${rel} has follow callout`);
    assert(html.includes('id="ncm-follow-style"'), `${rel} inline follow CSS`);
    assert(html.includes(YT_CHANNEL), `${rel} youtube`);
    assert(html.includes(FB_PAGE) || html.includes(`${FB_PAGE}/`), `${rel} facebook`);
    assert(html.includes(X_HANDLE), `${rel} x`);
    assert(!html.includes('https://x.com/carbcleantruck'), `${rel} no retired X`);
    assert(!/youtube\.com\/@CARBCLEANTRUCKMOBILE/i.test(html), `${rel} no retired YT`);
    const snippetAt = html.indexOf('ncm-follow-band');
    const snippet = html.slice(snippetAt, snippetAt + 1200);
    assert(!/Bryan|Gillis/.test(snippet), `${rel} follow copy has no names`);
    assert(!/628/.test(snippet), `${rel} follow copy has no 628`);
    const r = applyBlogFollow(html);
    assert(!r.applied, `${rel} worker follow is idempotent`);
    assert((html.match(/<section class="ncm-follow-band"/g) || []).length === 1, `${rel} exactly one follow band`);
    const path = prefix + name.replace(/\.html$/, '');
    assert(true, path);
  }
}
assert(posts >= 70, `expected 70+ posts, found ${posts}`);

const index = readFileSync(join(root, 'site/blog/index.html'), 'utf8');
assert(index.includes('id="ncm-follow-style"'), 'blog index inline follow CSS');
assert(index.includes(YT_CHANNEL), 'blog index youtube');
assert(index.includes(FB_PAGE) || index.includes(`${FB_PAGE}/`), 'blog index facebook');
assert(index.includes(X_HANDLE), 'blog index x');

console.log(`blog-follow: ${posts} posts`);
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
