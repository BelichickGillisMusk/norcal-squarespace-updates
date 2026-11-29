/**
 * VIN check parser + GET /api/vin-check contract.
 * Plain node, no test framework.
 *
 * Run: node worker/vin-check.test.js
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  normalizeVin,
  isValidVin,
  carbLookupUrl,
  htmlToLines,
  extractStatus,
  classifyCategory,
  isCarbBlocked,
  handleVinCheck,
  resetVinCheckRateLimit,
  FALLBACK_REASON,
  USER_AGENT,
} from './vin-check.js';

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

resetVinCheckRateLimit();

assertEqual(normalizeVin('  1hgcm82633a004352  '), '1HGCM82633A004352', 'normalize trims and uppercases');
assertEqual(normalizeVin('1hg-cm82-633a-004352'), '1HGCM82633A004352', 'normalize strips hyphens');
assertEqual(normalizeVin('1hg cm82 633a 004352'), '1HGCM82633A004352', 'normalize strips spaces');
assert(isValidVin('1HGCM82633A004352'), 'standard 17-char VIN is valid');
assert(!isValidVin('1HGCM82633A00435'), '16-char VIN is invalid');
assert(!isValidVin('1HGCM82633A0043522'), '18-char VIN is invalid');
assert(!isValidVin('1HGCM82633A00435I'), 'VIN with I is invalid');
assert(!isValidVin('1HGCM82633A00435O'), 'VIN with O is invalid');
assert(!isValidVin('1HGCM82633A00435Q'), 'VIN with Q is invalid');
assertEqual(
  carbLookupUrl('1HGCM82633A004352'),
  'https://cleantruckcheck.arb.ca.gov/Fleet/Vehicle/VehicleComplianceStatusLookup?VIN=1HGCM82633A004352',
  'carb URL encodes VIN',
);

const compliantHtml = `
<html><head><style>.x{color:red}</style><script>var x="Vehicle Compliance Status"</script></head>
<body>
<p>Vehicle Compliance Status</p>
<p>Back to top</p>
<h2>Vehicle Compliance Status</h2>
<div>Compliant</div>
<a>Back to top</a>
</body></html>`;
const compliantLines = htmlToLines(compliantHtml);
assert(!compliantLines.some((l) => l.includes('var x')), 'script tags are stripped');
assert(!compliantLines.some((l) => l.includes('color:')), 'style tags are stripped');
assertEqual(extractStatus(compliantLines), 'Compliant', 'last Vehicle Compliance Status wins');
assertEqual(classifyCategory('Compliant'), 'compliant', 'Compliant → compliant');

const nonCompliantHtml = `
<html><body>
Vehicle Compliance Status
Non-Compliant
Back to top
</body></html>`;
assertEqual(extractStatus(htmlToLines(nonCompliantHtml)), 'Non-Compliant', 'non-compliant status is verbatim');
assertEqual(classifyCategory('Non-Compliant'), 'non-compliant', 'Non-Compliant → non-compliant');
assertEqual(classifyCategory('Not Compliant'), 'non-compliant', 'Not Compliant → non-compliant');

const notFoundHtml = `
<html><body>
<p>No vehicle found for that VIN</p>
</body></html>`;
assertEqual(extractStatus(htmlToLines(notFoundHtml)), 'No vehicle found for that VIN', 'not-found line is status');
assertEqual(classifyCategory('No record found'), 'not-found', 'no record → not-found');
assertEqual(classifyCategory('Invalid VIN'), 'not-found', 'invalid vin line → not-found');
assertEqual(classifyCategory('Pending review'), 'other', 'unrecognized → other');

assert(isCarbBlocked('<html>/account/login please sign in</html>'), 'login path is blocked');
assert(isCarbBlocked('x'.repeat(10) + 'CAPTCHA' + 'y'.repeat(10)), 'captcha in first 3000 chars is blocked');
assert(isCarbBlocked('Please Sign In to continue'), 'sign in is blocked');
assert(!isCarbBlocked('<html><body>Vehicle Compliance Status</body></html>'), 'clean HTML is not blocked');

const sampleVin = '1HGCM82633A004352';

function vinRequest(search, extra = {}) {
  return new Request(`https://norcalcarbmobile.com/api/vin-check${search}`, {
    method: extra.method || 'GET',
    headers: {
      'cf-connecting-ip': extra.ip || '203.0.113.50',
      ...extra.headers,
    },
  });
}

{
  const res = await handleVinCheck(vinRequest('?vin=short'));
  const body = await res.json();
  assertEqual(res.status, 400, 'invalid VIN is HTTP 400');
  assertEqual(body.ok, false, 'invalid VIN ok=false');
  assert(typeof body.error === 'string' && body.error.length > 0, 'invalid VIN has error');
  assert(body.fallback !== true, 'invalid VIN is not a CARB fallback');
}

{
  const res = await handleVinCheck(vinRequest('?vin=not-a-vin'));
  const body = await res.json();
  assertEqual(body.ok, false, 'junk VIN rejected');
}

function mockHtml(html, status = 200) {
  return async (url, init) => {
    assert(String(url).includes('VehicleComplianceStatusLookup'), 'fetches CARB lookup URL');
    assert(init.headers['User-Agent'] === USER_AGENT, 'sends clean User-Agent');
    assert(init.signal != null, 'uses AbortSignal timeout');
    return new Response(html, { status, headers: { 'content-type': 'text/html' } });
  };
}

{
  const res = await handleVinCheck(vinRequest(`?VIN=${sampleVin.toLowerCase()}`), {
    fetch: mockHtml(`<html><body><p>Vehicle Compliance Status</p><p>Compliant</p></body></html>`),
  });
  const body = await res.json();
  assertEqual(res.status, 200, 'success is HTTP 200');
  assertEqual(body.ok, true, 'success ok=true');
  assertEqual(body.vin, sampleVin, 'success VIN is normalized');
  assertEqual(body.status, 'Compliant', 'success status verbatim');
  assertEqual(body.category, 'compliant', 'success category');
  assert(typeof body.checkedAt === 'string' && body.checkedAt.includes('T'), 'checkedAt ISO timestamp');
  assertEqual(body.carbUrl, carbLookupUrl(sampleVin), 'success carbUrl');
}

{
  const res = await handleVinCheck(vinRequest(`?vin=${sampleVin}`), {
    fetch: mockHtml(`<p>Vehicle Compliance Status</p><p>Non-Compliant</p>`),
  });
  const body = await res.json();
  assertEqual(body.category, 'non-compliant', 'API non-compliant category');
  assertEqual(body.status, 'Non-Compliant', 'API non-compliant status');
}

{
  const res = await handleVinCheck(vinRequest(`?vin=${sampleVin}`), {
    fetch: mockHtml(`<p>No record found for this VIN</p>`),
  });
  const body = await res.json();
  assertEqual(body.ok, true, 'not-found still ok=true with extracted status');
  assertEqual(body.category, 'not-found', 'API not-found category');
}

{
  const res = await handleVinCheck(vinRequest(`?vin=${sampleVin}`), {
    fetch: mockHtml('<html><body>Please sign in /account/login captcha</body></html>'),
  });
  const body = await res.json();
  assertEqual(body.ok, false, 'login/captcha fallback ok=false');
  assertEqual(body.fallback, true, 'login/captcha fallback=true');
  assertEqual(body.vin, sampleVin, 'fallback includes VIN');
  assertEqual(body.reason, FALLBACK_REASON, 'fallback reason is the locked copy');
  assertEqual(body.carbUrl, carbLookupUrl(sampleVin), 'fallback carbUrl');
}

{
  const res = await handleVinCheck(vinRequest(`?vin=${sampleVin}`), {
    fetch: mockHtml('<html>down</html>', 503),
  });
  const body = await res.json();
  assertEqual(body.fallback, true, 'non-200 is fallback');
}

{
  const res = await handleVinCheck(vinRequest(`?vin=${sampleVin}`), {
    fetch: async () => { throw new Error('timeout'); },
  });
  const body = await res.json();
  assertEqual(body.fallback, true, 'fetch throw is fallback');
}

{
  const store = new Map();
  globalThis.caches = {
    default: {
      async match(req) {
        const hit = store.get(req.url);
        return hit ? hit.clone() : undefined;
      },
      async put(req, res) {
        store.set(req.url, res.clone());
      },
    },
  };
  let fetches = 0;
  const fetchOk = async () => {
    fetches += 1;
    return new Response('<p>Vehicle Compliance Status</p><p>Compliant</p>', { status: 200 });
  };
  const first = await handleVinCheck(vinRequest(`?vin=${sampleVin}`, { ip: '198.51.100.9' }), { fetch: fetchOk });
  const firstBody = await first.json();
  assertEqual(firstBody.ok, true, 'first lookup succeeds before cache');
  const second = await handleVinCheck(vinRequest(`?vin=${sampleVin}`, { ip: '198.51.100.9' }), { fetch: fetchOk });
  const secondBody = await second.json();
  assertEqual(secondBody.ok, true, 'cached lookup still ok');
  assertEqual(fetches, 1, 'successful lookup is cached and not refetched');

  fetches = 0;
  const otherVin = '5YJSA1E14HF000001';
  const fallbackFetch = async () => {
    fetches += 1;
    return new Response('sign in captcha /account/login', { status: 200 });
  };
  const fb1 = await handleVinCheck(vinRequest(`?vin=${otherVin}`, { ip: '198.51.100.10' }), { fetch: fallbackFetch });
  const fb2 = await handleVinCheck(vinRequest(`?vin=${otherVin}`, { ip: '198.51.100.10' }), { fetch: fallbackFetch });
  assertEqual((await fb1.json()).fallback, true, 'first fallback is not ok');
  assertEqual((await fb2.json()).fallback, true, 'second fallback is not ok');
  assertEqual(fetches, 2, 'fallback responses are never cached');
  delete globalThis.caches;
}

{
  const res = await handleVinCheck(vinRequest(`?vin=${sampleVin}`, { method: 'POST' }));
  assertEqual(res.status, 405, 'POST is 405');
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const homepage = readFileSync(join(root, 'site/index.html'), 'utf8');
const checkPage = readFileSync(join(root, 'site/check.html'), 'utf8');
const sitemap = readFileSync(join(root, 'site/sitemap.xml'), 'utf8');
const worker = readFileSync(join(root, 'worker/index.js'), 'utf8');
const css = readFileSync(join(root, 'site/assets/styles.css'), 'utf8');

const pricingAt = homepage.indexOf('id="pricing"');
const mapAt = homepage.indexOf('coverage-map-v2');
assert(pricingAt > -1 && mapAt > pricingAt, 'homepage pricing appears before the route map in the document');
assert(homepage.includes('Free CARB VIN Compliance Check'), 'homepage has VIN widget');
assert(homepage.includes('action="/check"'), 'homepage VIN form posts to /check');
assert(homepage.includes('href="/check"'), 'homepage links /check');
assert(homepage.includes('/assets/styles.css?v=20261129-check'), 'homepage CSS query busts immutable cache');
assert(checkPage.includes('/assets/styles.css?v=20261129-check'), 'check page CSS query busts immutable cache');
assert(!/Bryan|Gillis/i.test(homepage), 'homepage has no owner name');
assert(homepage.includes('(916) 890-4427'), 'homepage phone is 916');
assert(css.includes('aspect-ratio: 2160 / 2700'), 'map aspect-ratio preserved');
assert(css.includes('object-fit: contain'), 'map object-fit contain preserved');
assert(css.includes('.home-stack'), 'mobile map stack styles exist');
assert(checkPage.includes('rel="canonical" href="https://norcalcarbmobile.com/check"'), 'check page canonical');
assert(checkPage.includes('Request Callback / Book a Test'), 'check page conversion CTA');
assert(checkPage.includes('OBD $75 · OVI $199 · Motorhome OBD $99 / OVI $229'), 'check page published rates');
assert(checkPage.includes('target="_blank" rel="noopener"'), 'check page opens CARB in a new tab');
assert(checkPage.includes('Testers submit results; CARB issues compliance certificates.'), 'honest tester/CARB note');
assert(!/Bryan|Gillis/i.test(checkPage), 'check page has no owner name');
assert(!/streetAddress|PostalAddress/.test(checkPage), 'check page has no street address');
assert(sitemap.includes('https://norcalcarbmobile.com/check'), 'sitemap lists /check');
assert(worker.includes("url.pathname === '/api/vin-check'"), 'Worker routes GET /api/vin-check');

if (failed) {
  console.error(`\n${failed} failed, ${passed} passed`);
  process.exit(1);
}
console.log(`${passed} passed`);
