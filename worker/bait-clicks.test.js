/**
 * Sales-bait click tracking: /go redirects, page-query logging, scanner split, stats API.
 * Plain node, no test framework.
 *
 * Run: node worker/bait-clicks.test.js
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  applySearch,
  GO_ROUTES,
  handleClicksApi,
  handleGoRoute,
  isScanner,
  maybeTrackPageView,
  resolveGoTarget,
  shouldAutoTrack,
} from './bait-clicks.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const wranglerJsonc = readFileSync(join(root, 'wrangler.jsonc'), 'utf8');
const wranglerToml = readFileSync(join(root, 'wrangler.toml'), 'utf8');
const worker = readFileSync(join(root, 'worker/index.js'), 'utf8');
const oakland = readFileSync(join(root, 'site/carb-test-near-me-oakland.html'), 'utf8');

let failed = 0;
let passed = 0;

function assert(cond, msg) {
  if (cond) {
    passed += 1;
    return;
  }
  failed += 1;
  console.error('FAIL:', msg);
}

function assertEqual(actual, expected, msg) {
  assert(actual === expected, `${msg} (got ${JSON.stringify(actual)})`);
}

function mockKv(store) {
  return {
    async get(key) {
      return store.has(key) ? store.get(key) : null;
    },
    async put(key, value) {
      store.set(key, value);
    },
    async list({ prefix = '', cursor } = {}) {
      const names = [...store.keys()].filter((k) => k.startsWith(prefix)).sort();
      return { keys: names.map((name) => ({ name })), list_complete: true, cursor };
    },
  };
}

function storedEvents(store) {
  return [...store.values()].map((raw) => JSON.parse(raw));
}

function testCtx() {
  const pending = [];
  return {
    ctx: {
      waitUntil(p) {
        pending.push(Promise.resolve(p).catch(() => {}));
      },
    },
    async flush() {
      await Promise.all(pending);
    },
  };
}

const CHROME =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const SAFARI_MOBILE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1';

function pageReq(path, { ua = CHROME, ip = '203.0.113.10', method = 'GET', headers = {} } = {}) {
  return new Request(`https://www.norcalcarbmobile.com${path}`, {
    method,
    headers: {
      'user-agent': ua,
      'cf-connecting-ip': ip,
      ...headers,
    },
  });
}

assert(wranglerJsonc.includes('"BAIT_CLICKS"'), 'wrangler.jsonc binds BAIT_CLICKS');
assert(wranglerJsonc.includes('425f6c0953314f9aaf38d0df14f808e1'), 'wrangler.jsonc has BAIT_CLICKS id');
assert(wranglerJsonc.includes('"ASSETS"'), 'wrangler.jsonc keeps ASSETS');
assert(wranglerJsonc.includes('"EMAIL"'), 'wrangler.jsonc keeps EMAIL');
assert(wranglerJsonc.includes('CONTACT_TO'), 'wrangler.jsonc keeps CONTACT_TO');
assert(wranglerJsonc.includes('FORM_TO'), 'wrangler.jsonc keeps FORM_TO');
assert(wranglerJsonc.includes('FORM_TO_FALLBACK'), 'wrangler.jsonc keeps FORM_TO_FALLBACK');
assert(wranglerToml.includes('BAIT_CLICKS'), 'wrangler.toml binds BAIT_CLICKS');
assert(wranglerToml.includes('425f6c0953314f9aaf38d0df14f808e1'), 'wrangler.toml has BAIT_CLICKS id');

assertEqual(
  applySearch('/carb-test-near-me-oakland', '?dept=sales&city=oakland&camp=oakland-cluster-nov29&bait=free-vin-check'),
  '/carb-test-near-me-oakland?dept=sales&city=oakland&camp=oakland-cluster-nov29&bait=free-vin-check',
  'applySearch keeps bait params on Oakland redirect',
);
assertEqual(
  applySearch('/contact', '?dept=sales&bait=book-now'),
  '/contact?dept=sales&bait=book-now',
  'applySearch keeps bait params on /book → /contact',
);
assertEqual(
  applySearch('/services#obd', '?camp=tools'),
  '/services?camp=tools#obd',
  'applySearch puts query before hash',
);
assert(
  worker.includes('return applySearch(target, search)'),
  'Worker 301s preserve query strings',
);

assertEqual(GO_ROUTES.oakland.path, '/carb-test-near-me-oakland', 'oakland go target');
assertEqual(GO_ROUTES['oakland-vin'].path, '/carb-test-near-me-oakland', 'oakland-vin go target');
assertEqual(GO_ROUTES.book.path, '/contact', 'book go target is live contact page');
assertEqual(GO_ROUTES.sacramento.path, '/sacramento-carb-testing', 'sacramento town page');
assertEqual(GO_ROUTES.hayward.path, '/clean-truck-check-hayward', 'hayward town page');
assertEqual(GO_ROUTES.stockton.path, '/stockton-clean-truck-check', 'stockton town page');
assertEqual(GO_ROUTES.sanjose.path, '/carb-test-near-me-san-jose', 'sanjose town page');
assertEqual(GO_ROUTES.sf.path, '/carb-test-near-me-san-francisco', 'sf town page');
assertEqual(GO_ROUTES.fairfield.path, '/areas-fairfield', 'fairfield town page');
assertEqual(GO_ROUTES.tracy.path, '/carb-test-near-me-tracy', 'tracy town page');
assertEqual(GO_ROUTES.lodi.path, '/clean-truck-check-lodi', 'lodi town page');

{
  const loc = resolveGoTarget('/go/oakland', '?dept=sales&camp=oakland-cluster-nov29');
  assert(loc.startsWith('/carb-test-near-me-oakland?'), '/go/oakland lands on live Oakland page');
  const q = new URLSearchParams(loc.split('?')[1]);
  assertEqual(q.get('dept'), 'sales', '/go/oakland keeps dept');
  assertEqual(q.get('camp'), 'oakland-cluster-nov29', '/go/oakland keeps camp');
  assertEqual(q.get('city'), 'oakland', '/go/oakland default city');
  assertEqual(q.get('bait'), 'oakland-cluster', '/go/oakland default bait');
}

{
  const loc = resolveGoTarget('/go/vin-check', '');
  const q = new URLSearchParams(loc.split('?')[1]);
  assert(loc.startsWith('/check?'), '/go/vin-check → /check');
  assertEqual(q.get('bait'), 'free-vin-check', '/go/vin-check default bait');
  assertEqual(q.get('ncm_go'), '1', '/go/vin-check marks redirect landing');
}
{
  const loc = resolveGoTarget('/go/book', '');
  const q = new URLSearchParams(loc.split('?')[1]);
  assert(loc.startsWith('/contact?'), '/go/book → /contact');
  assertEqual(q.get('bait'), 'book-now', '/go/book default bait');
  assertEqual(q.get('ncm_go'), '1', '/go/book marks redirect landing');
}
assertEqual(resolveGoTarget('/go/nope', ''), null, 'unknown /go slug is not a town page');

assert(isScanner(pageReq('/x', { ua: 'Mimecast URL Protection' })), 'Mimecast is scanner');
assert(isScanner(pageReq('/x', { ua: 'Mozilla/5.0 SafeLinks (Microsoft Office)' })), 'SafeLinks is scanner');
assert(isScanner(pageReq('/x', { ua: 'curl/8.5.0' })), 'curl is scanner');
assert(isScanner(pageReq('/x', { ua: 'python-requests/2.31.0' })), 'python-requests is scanner');
assert(isScanner(pageReq('/x', { ua: 'GoogleImageProxy' })), 'GoogleImageProxy is scanner');
assert(isScanner(pageReq('/x', { ua: 'CFNetwork/1490.0.5 Darwin/23.0.0' })), 'CFNetwork is scanner');
assert(isScanner(pageReq('/x', { ua: 'Proofpoint URL Defense' })), 'Proofpoint is scanner');
assert(isScanner(pageReq('/x', { ua: '' })), 'empty UA is scanner');
assert(isScanner(pageReq('/x', { method: 'HEAD', ua: CHROME })), 'HEAD is scanner');
assert(!isScanner(pageReq('/x', { ua: CHROME })), 'Chrome is human');
assert(!isScanner(pageReq('/x', { ua: SAFARI_MOBILE })), 'Safari mobile is human');

assert(
  shouldAutoTrack(
    pageReq('/oakland-mobile-carb-test?dept=sales&city=oakland&camp=oakland-nov29&bait=free-vin-check'),
  ),
  'bait query on any GET page auto-tracks',
);
assert(
  !shouldAutoTrack(pageReq('/carb-test-near-me-oakland')),
  'page without bait/dept/camp is not auto-tracked',
);
assert(
  !shouldAutoTrack(pageReq('/carb-test-near-me-oakland?dept=sales&ncm_go=1')),
  'ncm_go=1 landing is not auto-tracked even with no Referer',
);

{
  const store = new Map();
  const { ctx, flush } = testCtx();
  const env = { BAIT_CLICKS: mockKv(store) };
  maybeTrackPageView(
    pageReq('/oakland-mobile-carb-test?dept=sales&city=oakland&camp=oakland-nov29&bait=free-vin-check'),
    env,
    ctx,
  );
  await flush();
  assert(store.size === 1, 'page-query bait click wrote one event key');
  const ev = storedEvents(store)[0];
  assertEqual(ev.is_scanner, false, 'human is not scanner');
  assertEqual(ev.path, '/oakland-mobile-carb-test', 'event path is the page');
  assertEqual(ev.dept, 'sales', 'event dept');
  assertEqual(ev.city, 'oakland', 'event city');
  assert(ev.visitor && ev.visitor.length === 12, 'anonymized visitor key stored');
  assert(!JSON.stringify(ev).includes('203.0.113.10'), 'IP is not stored');
  assert(!JSON.stringify(ev).includes(CHROME), 'UA is not stored');
}

{
  const store = new Map();
  const { ctx, flush } = testCtx();
  const env = { BAIT_CLICKS: mockKv(store) };
  const res = handleGoRoute(pageReq('/go/oakland?dept=sales&camp=oakland-cluster-nov29'), env, ctx);
  assertEqual(res.status, 302, '/go/oakland is 302');
  const loc = res.headers.get('Location');
  assert(loc.startsWith('/carb-test-near-me-oakland?'), '/go/oakland Location is live Oakland page');
  const q = new URLSearchParams(loc.split('?')[1]);
  assertEqual(q.get('dept'), 'sales', '/go/oakland Location keeps dept');
  assertEqual(q.get('camp'), 'oakland-cluster-nov29', '/go/oakland Location keeps camp');
  assertEqual(q.get('ncm_go'), '1', '/go/oakland Location marks the landing');
  await flush();
  const ev = storedEvents(store)[0];
  assertEqual(ev.path, '/carb-test-near-me-oakland', '/go/oakland logs destination path');
  assertEqual(ev.is_scanner, false, '/go/oakland logged a human click');
  maybeTrackPageView(pageReq(loc), env, ctx);
  await flush();
  assertEqual(store.size, 1, '/go landing without Referer is not double-counted');
}

{
  const store = new Map();
  const { ctx, flush } = testCtx();
  const env = { BAIT_CLICKS: mockKv(store) };
  const res = handleGoRoute(pageReq('/go/vin-check'), env, ctx);
  assertEqual(res.status, 302, '/go/vin-check is 302');
  const loc = res.headers.get('Location');
  assert(loc.startsWith('/check?'), '/go/vin-check Location path');
  const q = new URLSearchParams(loc.split('?')[1]);
  assertEqual(q.get('bait'), 'free-vin-check', '/go/vin-check Location bait');
  await flush();
  const ev = storedEvents(store)[0];
  assertEqual(ev.path, '/check', '/go/vin-check logs /check');
  assertEqual(ev.bait, 'free-vin-check', '/go/vin-check default bait');
}

{
  const store = new Map();
  const { ctx, flush } = testCtx();
  const env = { BAIT_CLICKS: mockKv(store) };
  handleGoRoute(pageReq('/go/oakland?dept=sales', { ua: 'Mimecast URL Protection' }), env, ctx);
  handleGoRoute(pageReq('/go/oakland?dept=sales', { ua: CHROME, ip: '203.0.113.20' }), env, ctx);
  await flush();
  const res = await handleClicksApi(
    pageReq('/api/analytics/clicks?days=28&dept=sales&city=oakland'),
    env,
  );
  assertEqual(res.status, 200, 'stats API is 200');
  assertEqual(res.headers.get('Cache-Control'), 'no-store', 'stats Cache-Control');
  assertEqual(res.headers.get('X-Robots-Tag'), 'noindex, nofollow', 'stats robots');
  const body = await res.json();
  assert(typeof body.generated_at === 'string', 'generated_at');
  assertEqual(body.window_days, 28, 'default window');
  assert(body.totals.human_clicks >= 1, 'totals include human');
  assert(body.totals.scanner_clicks >= 1, 'totals include scanner');
  assert(body.totals.unique_humans >= 1, 'unique humans');
  const oaklandCamp = body.campaigns.find((c) => c.city === 'oakland');
  assert(oaklandCamp, 'oakland campaign present');
  assert(['WORKING', 'SCANNER_ONLY'].includes(oaklandCamp.verdict), 'oakland verdict is classified');
}

{
  const store = new Map();
  const { ctx, flush } = testCtx();
  const env = { BAIT_CLICKS: mockKv(store) };
  handleGoRoute(pageReq('/go/oakland?dept=sales&city=oakland&camp=scan-only', { ua: 'curl/8.0' }), env, ctx);
  handleGoRoute(pageReq('/go/hayward?dept=sales&city=hayward&camp=hayward-live', { ua: CHROME, ip: '198.51.100.4' }), env, ctx);
  await flush();

  const scan = await handleClicksApi(pageReq('/api/analytics/clicks?camp=scan-only'), env);
  const scanBody = await scan.json();
  assertEqual(scanBody.campaigns.length, 1, 'camp filter returns one campaign');
  assertEqual(scanBody.campaigns[0].verdict, 'SCANNER_ONLY', 'scanner-only verdict');
  assertEqual(scanBody.campaigns[0].human_clicks, 0, 'scanner-only has 0 humans');

  const hay = await handleClicksApi(pageReq('/api/analytics/clicks?city=hayward'), env);
  const hayBody = await hay.json();
  assertEqual(hayBody.campaigns.length, 1, 'city filter');
  assertEqual(hayBody.campaigns[0].verdict, 'WORKING', 'human clicks are WORKING');
  assertEqual(hayBody.by_city.hayward.human_clicks, 1, 'by_city filter hayward');
  assert(!hayBody.by_city.oakland, 'city filter drops oakland side counts');

  const scanDept = await handleClicksApi(pageReq('/api/analytics/clicks?camp=scan-only'), env);
  const scanDeptBody = await scanDept.json();
  assertEqual(scanDeptBody.totals.human_clicks, 0, 'camp filter totals match campaigns');
  assertEqual(scanDeptBody.by_department.sales.scanner_clicks, 1, 'by_department comes from filtered campaigns');
  assert(!scanDeptBody.by_city.hayward, 'camp filter drops unrelated cities from by_city');

  const dept = await handleClicksApi(pageReq('/api/analytics/clicks?dept=sales'), env);
  const deptBody = await dept.json();
  assert(deptBody.campaigns.length >= 2, 'dept=sales includes both campaigns');
}

{
  const store = new Map();
  const { ctx, flush } = testCtx();
  const env = { BAIT_CLICKS: mockKv(store) };
  handleGoRoute(pageReq('/go/oakland?dept=sales&camp=a', { ip: '203.0.113.30' }), env, ctx);
  handleGoRoute(pageReq('/go/hayward?dept=ops&camp=b', { ip: '203.0.113.31' }), env, ctx);
  await flush();
  assertEqual(store.size, 2, 'concurrent /go writes keep both campaign events');
  const both = await handleClicksApi(pageReq('/api/analytics/clicks'), env);
  const bothBody = await both.json();
  assertEqual(bothBody.campaigns.length, 2, 'concurrent campaigns both survive');
  const campB = await handleClicksApi(pageReq('/api/analytics/clicks?camp=b'), env);
  const campBBody = await campB.json();
  assertEqual(campBBody.campaigns.length, 1, 'camp=b is one campaign');
  assertEqual(campBBody.totals.human_clicks, 1, 'camp=b totals are not mixed with camp=a');
  assertEqual(campBBody.by_department.ops.human_clicks, 1, 'camp=b by_department is ops only');
  assert(!campBBody.by_department.sales, 'camp=b does not include sales');
}

{
  const { ctx, flush } = testCtx();
  maybeTrackPageView(
    pageReq('/carb-test-near-me-oakland?dept=sales&bait=free-vin-check'),
    {},
    ctx,
  );
  await flush();
  assert(true, 'missing KV does not throw');
}

assert(!/Bryan/i.test(oakland), 'Oakland page has no Bryan');
assert(!/Gillis/i.test(oakland), 'Oakland page has no Gillis');
assert(oakland.includes('(916) 890-4427'), 'Oakland page has (916) 890-4427');
assert(!oakland.includes('628-999-3912'), 'Oakland page has no 628 number');
assert(!oakland.includes('tel:+1628'), 'Oakland page has no 628 tel link');
assert(oakland.includes('$0 travel in zone'), 'Oakland page has $0 travel in zone');
assert(/weekends available/i.test(oakland), 'Oakland page has weekends available');
assert(oakland.includes('$75'), 'Oakland OBD $75');
assert(oakland.includes('$199'), 'Oakland OVI $199');
assert(oakland.includes('$99'), 'Oakland motorhome OBD $99');
assert(oakland.includes('$229'), 'Oakland motorhome OVI $229');
assert(/submit/i.test(oakland) && /CARB/i.test(oakland), 'Oakland testers submit / CARB certificates language');
assert(!/CARB-certified/i.test(oakland), 'Oakland does not claim CARB-certified');
assert(oakland.includes('NorCal CARB Mobile LLC'), 'Oakland legal name');
assert(!/"streetAddress"/i.test(oakland), 'Oakland JSON-LD has no street address');
assert(oakland.includes('href="/check"'), 'Oakland CTA to /check');
assert(
  oakland.includes('rel="canonical" href="https://norcalcarbmobile.com/carb-test-near-me-oakland"'),
  'Oakland canonical is the live town page',
);
assert(!worker.includes("'/oakland-mobile-carb-test': '/carb-test-near-me-oakland'") || worker.includes('applySearch'), 'query-preserving redirects stay in Worker');

if (failed) {
  console.error(`\n${failed} failed, ${passed} passed`);
  process.exit(1);
}
console.log(`${passed} passed`);
