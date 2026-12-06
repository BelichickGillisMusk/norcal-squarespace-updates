/**
 * Insert or refresh the in-body 3-link paragraph on every blog post.
 * Run: node scripts/site-lock/patch-blog-3link.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { applyThreeLinkBlock, listBlogPosts, POST_LANDERS } from '../../worker/blog-3link.js';

let updated = 0;
for (const post of listBlogPosts()) {
  const lander = POST_LANDERS[post.slug];
  if (!lander) {
    console.error('No lander for', post.rel);
    process.exit(1);
  }
  const before = readFileSync(post.abs, 'utf8');
  const { html, changed } = applyThreeLinkBlock(before, lander);
  if (!changed) {
    console.error('Could not insert 3-link block into', post.rel);
    process.exit(1);
  }
  if (html !== before) {
    writeFileSync(post.abs, html);
    updated += 1;
  }
}
console.log(`Updated ${updated} of ${listBlogPosts().length} posts`);
