/**
 * GET /api/vin-check — live CTC-VIS Vehicle Compliance Status lookup.
 * Parses CARB HTML the same way as ctcvis_check.py. Never claims to issue
 * certificates. Testers submit results; CARB issues compliance certificates.
 */

export const VIN_RE = /^[A-HJ-NPR-Z0-9]{17}$/;
export const CARB_LOOKUP_PATH =
  'https://cleantruckcheck.arb.ca.gov/Fleet/Vehicle/VehicleComplianceStatusLookup';
export const FALLBACK_REASON =
  'CARB lookup is temporarily unavailable — open the official CARB page directly.';
export const USER_AGENT =
  'NorCalCARBMobile/1.0 (+https://norcalcarbmobile.com/check)';

const CACHE_TTL_SECONDS = 300;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 8;

/** In-isolate throttle. Fine for polite hygiene; not a global quota. */
const rateBuckets = new Map();

export function resetVinCheckRateLimit() {
  rateBuckets.clear();
}

export function normalizeVin(raw) {
  return String(raw ?? '').trim().toUpperCase().replace(/[\s-]+/g, '');
}

export function isValidVin(vin) {
  return VIN_RE.test(vin);
}

export function carbLookupUrl(vin) {
  return `${CARB_LOOKUP_PATH}?VIN=${encodeURIComponent(vin)}`;
}

export function decodeHtmlEntities(text) {
  return String(text)
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

export function htmlToLines(html) {
  let text = String(html);
  text = text.replace(/<script[\s\S]*?<\/script>/gi, ' ');
  text = text.replace(/<style[\s\S]*?<\/style>/gi, ' ');
  text = text.replace(/<[^>]+>/g, '\n');
  text = decodeHtmlEntities(text);
  return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

export function isCarbBlocked(html) {
  const head = String(html).slice(0, 3000).toLowerCase();
  return head.includes('/account/login') || head.includes('captcha') || head.includes('sign in');
}

const NOT_FOUND_RE = /no (record|vehicle|result)|not found|invalid vin/i;

export function extractStatus(lines) {
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    if (lines[i] === 'Vehicle Compliance Status') {
      const next = lines[i + 1];
      if (next && next !== 'Back to top') return next;
      break;
    }
  }
  for (const line of lines) {
    if (NOT_FOUND_RE.test(line)) return line;
  }
  return null;
}

export function classifyCategory(status) {
  const s = String(status || '');
  if (NOT_FOUND_RE.test(s)) return 'not-found';
  if (/non[\s-]?compliant|not compliant/i.test(s)) return 'non-compliant';
  if (/compliant/i.test(s)) return 'compliant';
  return 'other';
}

function json(body, status, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...extraHeaders,
    },
  });
}

function clientIp(request) {
  return request.headers.get('cf-connecting-ip')
    || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || 'unknown';
}

function rateLimited(ip) {
  const now = Date.now();
  let bucket = rateBuckets.get(ip);
  if (!bucket || now >= bucket.resetAt) {
    bucket = { count: 0, resetAt: now + RATE_WINDOW_MS };
    rateBuckets.set(ip, bucket);
  }
  bucket.count += 1;
  return bucket.count > RATE_MAX;
}

function cacheKeyFor(vin) {
  return new Request(`https://norcalcarbmobile.com/api/vin-check?vin=${encodeURIComponent(vin)}`, {
    method: 'GET',
  });
}

async function readCache(vin) {
  try {
    if (typeof caches === 'undefined' || !caches.default) return null;
    const hit = await caches.default.match(cacheKeyFor(vin));
    return hit || null;
  } catch {
    return null;
  }
}

async function writeCache(vin, response) {
  try {
    if (typeof caches === 'undefined' || !caches.default) return;
    const headers = new Headers(response.headers);
    headers.set('Cache-Control', `public, max-age=${CACHE_TTL_SECONDS}`);
    const cached = new Response(await response.clone().text(), {
      status: response.status,
      headers,
    });
    await caches.default.put(cacheKeyFor(vin), cached);
  } catch {
    // Cache is hygiene, not a requirement.
  }
}

export function fallbackPayload(vin) {
  return {
    ok: false,
    fallback: true,
    vin,
    carbUrl: carbLookupUrl(vin),
    reason: FALLBACK_REASON,
  };
}

export async function handleVinCheck(request, deps = {}) {
  if (request.method !== 'GET') {
    return json({ ok: false, error: 'Method not allowed' }, 405, { Allow: 'GET' });
  }

  const url = new URL(request.url);
  const raw = url.searchParams.get('vin') || url.searchParams.get('VIN') || url.searchParams.get('Vin') || '';
  const vin = normalizeVin(raw);
  if (!isValidVin(vin)) {
    return json({
      ok: false,
      error: 'Enter a valid 17-character VIN (letters and numbers; I, O, and Q are not used).',
    }, 400);
  }

  if (rateLimited(clientIp(request))) {
    return json({ ok: false, error: 'Too many lookups from this network. Try again in a minute.' }, 429);
  }

  const cached = await readCache(vin);
  if (cached) return cached;

  const doFetch = deps.fetch || fetch;
  let res;
  try {
    res = await doFetch(carbLookupUrl(vin), {
      method: 'GET',
      headers: {
        Accept: 'text/html,application/xhtml+xml',
        'User-Agent': USER_AGENT,
      },
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    return json(fallbackPayload(vin), 200);
  }

  let html = '';
  try {
    html = await res.text();
  } catch {
    return json(fallbackPayload(vin), 200);
  }

  if (!res.ok || isCarbBlocked(html)) {
    return json(fallbackPayload(vin), 200);
  }

  const status = extractStatus(htmlToLines(html));
  if (!status) {
    return json(fallbackPayload(vin), 200);
  }

  const body = {
    ok: true,
    vin,
    status,
    category: classifyCategory(status),
    checkedAt: new Date().toISOString(),
    carbUrl: carbLookupUrl(vin),
  };
  const success = json(body, 200);
  await writeCache(vin, success);
  return success;
}
