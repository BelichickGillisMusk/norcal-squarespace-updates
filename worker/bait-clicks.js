/**
 * Zero-latency email "sales bait" click tracking.
 *
 * - /go/<slug> 302s (logs via ctx.waitUntil)
 * - Any GET page with bait|dept|camp|utm_campaign logs the same way
 * - KV unavailable must never delay or fail the response
 *
 * No PII: visitor key is sha256(day|ip|ua).slice(0, 12)
 */

export const BAIT_KV_TTL_SECONDS = 180 * 24 * 60 * 60;
export const MAX_RECENT = 30;
export const MAX_UNIQUES = 250;

const TRACK_PARAMS = ['bait', 'dept', 'camp', 'utm_campaign'];

/** Explicit /go slugs → live pages (defaults fill only missing query keys). */
export const GO_ROUTES = {
  oakland: { path: '/carb-test-near-me-oakland', defaults: { city: 'oakland', bait: 'oakland-cluster' } },
  'oakland-vin': { path: '/carb-test-near-me-oakland', defaults: { city: 'oakland', bait: 'oakland-cluster' } },
  'vin-check': { path: '/check', defaults: { bait: 'free-vin-check' } },
  check: { path: '/check', defaults: { bait: 'free-vin-check' } },
  book: { path: '/contact', defaults: { bait: 'book-now' } },
  services: { path: '/services', defaults: { bait: 'pricing-check' } },
  motorhome: { path: '/motorhome-carb-test', defaults: { bait: 'motorhome-test' } },
  sacramento: { path: '/sacramento-carb-testing', defaults: { city: 'sacramento' } },
  hayward: { path: '/clean-truck-check-hayward', defaults: { city: 'hayward' } },
  stockton: { path: '/stockton-clean-truck-check', defaults: { city: 'stockton' } },
  sanjose: { path: '/carb-test-near-me-san-jose', defaults: { city: 'sanjose' } },
  sf: { path: '/carb-test-near-me-san-francisco', defaults: { city: 'sf' } },
  fairfield: { path: '/areas-fairfield', defaults: { city: 'fairfield' } },
  tracy: { path: '/carb-test-near-me-tracy', defaults: { city: 'tracy' } },
  lodi: { path: '/clean-truck-check-lodi', defaults: { city: 'lodi' } },
};

const SCANNER_UA = [
  /barracuda/i,
  /mimecast/i,
  /proofpoint/i,
  /safelinks/i,
  /protection\.outlook\.com/i,
  /office365/i,
  /microsoft office/i,
  /ms-office/i,
  /microsoftoutlook/i,
  /googleimageproxy/i,
  /ggpht\.com/i,
  /mail privacy protection/i,
  /cfnetwork/i,
  /curl\//i,
  /python-requests/i,
  /wget\//i,
  /httpie/i,
  /headless/i,
  /\bbot\b/i,
  /\bspider\b/i,
  /\bcrawler\b/i,
];

const STATIC_EXT = /\.(css|js|mjs|map|png|jpe?g|gif|webp|svg|ico|woff2?|ttf|eot|mp4|webm|pdf|xml|txt|json)$/i;

/**
 * Append incoming query string onto a redirect target without dropping hashes
 * or existing target params. Incoming keys win when both set the same name.
 */
export function applySearch(target, search) {
  if (!search) return target;
  const incoming = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  if ([...incoming.keys()].length === 0) return target;

  const hashIdx = target.indexOf('#');
  const hash = hashIdx >= 0 ? target.slice(hashIdx) : '';
  const withoutHash = hashIdx >= 0 ? target.slice(0, hashIdx) : target;

  if (/^https?:\/\//i.test(withoutHash)) {
    const url = new URL(withoutHash);
    for (const [key, value] of incoming) url.searchParams.set(key, value);
    return url.toString() + hash;
  }

  const qIdx = withoutHash.indexOf('?');
  const path = qIdx >= 0 ? withoutHash.slice(0, qIdx) : withoutHash;
  const existing = new URLSearchParams(qIdx >= 0 ? withoutHash.slice(qIdx + 1) : '');
  for (const [key, value] of incoming) existing.set(key, value);
  const qs = existing.toString();
  return path + (qs ? `?${qs}` : '') + hash;
}

export function pacificDay(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Los_Angeles',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export async function visitorKey(day, ip, ua) {
  const raw = `${day}|${ip || ''}|${ua || ''}`;
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
  const hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return hex.slice(0, 12);
}

export function isScanner(request) {
  if ((request.method || 'GET').toUpperCase() === 'HEAD') return true;
  const ua = request.headers.get('user-agent') || '';
  if (!ua.trim()) return true;
  return SCANNER_UA.some((re) => re.test(ua));
}

export function deviceType(request) {
  if (isScanner(request)) return 'scanner';
  const ua = request.headers.get('user-agent') || '';
  if (/iPad|Tablet|PlayBook/i.test(ua)) return 'tablet';
  if (/Mobile|iPhone|Android.+Mobile/i.test(ua)) return 'mobile';
  if (/Mozilla\//i.test(ua)) return 'desktop';
  return 'unknown';
}

function slugFromGo(pathname) {
  const match = pathname.replace(/\/+$/, '').match(/^\/go\/([^/]+)$/i);
  return match ? match[1].toLowerCase() : null;
}

export function resolveGoTarget(pathname, search = '') {
  const slug = slugFromGo(pathname);
  if (!slug) return null;
  const route = GO_ROUTES[slug];
  if (!route) return null;
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  for (const [key, value] of Object.entries(route.defaults || {})) {
    if (!params.get(key)) params.set(key, value);
  }
  const qs = params.toString();
  return route.path + (qs ? `?${qs}` : '');
}

function hasTrackParam(url) {
  return TRACK_PARAMS.some((key) => url.searchParams.get(key));
}

function campaignFields(url, path) {
  const dept = url.searchParams.get('dept') || '';
  const camp = url.searchParams.get('camp') || url.searchParams.get('utm_campaign') || '';
  const bait = url.searchParams.get('bait') || '';
  const city = url.searchParams.get('city') || '';
  return {
    dept,
    camp,
    bait,
    city,
    path,
    key: `${dept}|${camp}|${bait}|${city}|${path}`,
  };
}

function emptyDay() {
  return { by_campaign: {}, by_dept: {}, by_city: {}, recent: [] };
}

function bumpSide(map, name, human, scanner) {
  if (!name) return;
  if (!map[name]) map[name] = { human_clicks: 0, scanner_clicks: 0 };
  if (human) map[name].human_clicks += 1;
  else map[name].scanner_clicks += 1;
}

async function recordClick(env, event) {
  const kv = env && env.BAIT_CLICKS;
  if (!kv || typeof kv.get !== 'function') return;
  const dayKey = `day:${event.day}`;
  let day;
  try {
    const raw = await kv.get(dayKey);
    day = raw ? JSON.parse(raw) : emptyDay();
  } catch {
    day = emptyDay();
  }
  if (!day.by_campaign) day.by_campaign = {};
  if (!day.by_dept) day.by_dept = {};
  if (!day.by_city) day.by_city = {};
  if (!Array.isArray(day.recent)) day.recent = [];

  const bucket = day.by_campaign[event.campaignKey] || {
    human_clicks: 0,
    unique_visitors: [],
    scanner_clicks: 0,
    first_click_at: event.at,
    last_click_at: event.at,
  };
  if (event.is_scanner) bucket.scanner_clicks += 1;
  else {
    bucket.human_clicks += 1;
    if (event.visitor && !bucket.unique_visitors.includes(event.visitor)) {
      if (bucket.unique_visitors.length < MAX_UNIQUES) bucket.unique_visitors.push(event.visitor);
    }
  }
  if (!bucket.first_click_at) bucket.first_click_at = event.at;
  bucket.last_click_at = event.at;
  day.by_campaign[event.campaignKey] = bucket;
  bumpSide(day.by_dept, event.dept, !event.is_scanner, event.is_scanner);
  bumpSide(day.by_city, event.city, !event.is_scanner, event.is_scanner);
  day.recent.unshift({
    timestamp: event.at,
    dept: event.dept,
    camp: event.camp,
    bait: event.bait,
    city: event.city,
    path: event.path,
    is_scanner: event.is_scanner,
    device_type: event.device_type,
  });
  day.recent = day.recent.slice(0, MAX_RECENT);
  await kv.put(dayKey, JSON.stringify(day), { expirationTtl: BAIT_KV_TTL_SECONDS });
}

async function buildClickEvent(request, pathOverride) {
  const url = new URL(request.url);
  const path = pathOverride || url.pathname.replace(/\/+$/, '') || '/';
  const fields = campaignFields(url, path);
  const day = pacificDay();
  const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || '';
  const ua = request.headers.get('user-agent') || '';
  const scanner = isScanner(request);
  return {
    day,
    at: new Date().toISOString(),
    visitor: await visitorKey(day, ip, ua),
    is_scanner: scanner,
    device_type: deviceType(request),
    dept: fields.dept,
    camp: fields.camp,
    bait: fields.bait,
    city: fields.city,
    path: fields.path,
    campaignKey: fields.key,
  };
}

function scheduleLog(ctx, env, request, pathOverride) {
  const task = buildClickEvent(request, pathOverride)
    .then((event) => recordClick(env, event))
    .catch(() => {});
  if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(task);
  return task;
}

function fromGoReferer(request) {
  const referer = request.headers.get('referer') || '';
  if (!referer) return false;
  try {
    const ref = new URL(referer);
    const here = new URL(request.url);
    if (ref.hostname !== here.hostname) return false;
    return /^\/go(\/|$)/i.test(ref.pathname);
  } catch {
    return false;
  }
}

export function shouldAutoTrack(request) {
  if ((request.method || 'GET').toUpperCase() !== 'GET') return false;
  const url = new URL(request.url);
  if (url.pathname.startsWith('/api/')) return false;
  if (slugFromGo(url.pathname)) return false;
  if (STATIC_EXT.test(url.pathname)) return false;
  if (!hasTrackParam(url)) return false;
  if (fromGoReferer(request)) return false;
  return true;
}

export function maybeTrackPageView(request, env, ctx) {
  if (!shouldAutoTrack(request)) return;
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  scheduleLog(ctx, env, request, path);
}

export function handleGoRoute(request, env, ctx) {
  const url = new URL(request.url);
  const location = resolveGoTarget(url.pathname, url.search);
  if (!location) return null;
  const destPath = location.split('?')[0];
  const destUrl = new URL(location, url);
  const logged = new Request(destUrl.toString(), request);
  scheduleLog(ctx, env, logged, destPath);
  return new Response(null, {
    status: 302,
    headers: {
      Location: location,
      'Cache-Control': 'no-store',
    },
  });
}

function verdict(human, scanner) {
  if (human > 0) return 'WORKING';
  if (scanner > 0) return 'SCANNER_ONLY';
  return 'NO_CLICKS_YET';
}

function jsonHeaders() {
  return {
    'content-type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex, nofollow',
  };
}

export async function handleClicksApi(request, env) {
  if ((request.method || 'GET').toUpperCase() !== 'GET') {
    return new Response(JSON.stringify({ error: 'Method Not Allowed' }), {
      status: 405,
      headers: { ...jsonHeaders(), Allow: 'GET' },
    });
  }
  const url = new URL(request.url);
  let days = Number.parseInt(url.searchParams.get('days') || '28', 10);
  if (!Number.isFinite(days) || days < 1) days = 28;
  if (days > 90) days = 90;
  const filterDept = url.searchParams.get('dept');
  const filterCity = url.searchParams.get('city');
  const filterCamp = url.searchParams.get('camp');

  const totals = { human_clicks: 0, unique_humans: 0, scanner_clicks: 0 };
  const unique = new Set();
  const byDepartment = {};
  const byCity = {};
  const campaignsMap = {};
  const recent = [];

  const kv = env && env.BAIT_CLICKS;
  const now = new Date();
  for (let i = 0; i < days; i += 1) {
    const d = new Date(now.getTime() - i * 86400000);
    const day = pacificDay(d);
    let parsed = emptyDay();
    if (kv && typeof kv.get === 'function') {
      try {
        const raw = await kv.get(`day:${day}`);
        if (raw) parsed = JSON.parse(raw);
      } catch {
        parsed = emptyDay();
      }
    }
    for (const [key, bucket] of Object.entries(parsed.by_campaign || {})) {
      const [dept, camp, bait, city, path] = key.split('|');
      if (filterDept && dept !== filterDept) continue;
      if (filterCity && city !== filterCity) continue;
      if (filterCamp && camp !== filterCamp) continue;
      const row = campaignsMap[key] || {
        dept,
        camp,
        bait,
        city,
        path,
        human_clicks: 0,
        unique_humans: 0,
        scanner_clicks: 0,
        last_click_at: null,
        _visitors: new Set(),
      };
      row.human_clicks += bucket.human_clicks || 0;
      row.scanner_clicks += bucket.scanner_clicks || 0;
      for (const v of bucket.unique_visitors || []) {
        row._visitors.add(v);
        unique.add(v);
      }
      row.unique_humans = row._visitors.size;
      if (!row.last_click_at || (bucket.last_click_at && bucket.last_click_at > row.last_click_at)) {
        row.last_click_at = bucket.last_click_at || row.last_click_at;
      }
      campaignsMap[key] = row;
      totals.human_clicks += bucket.human_clicks || 0;
      totals.scanner_clicks += bucket.scanner_clicks || 0;
    }
    for (const [name, counts] of Object.entries(parsed.by_dept || {})) {
      if (filterDept && name !== filterDept) continue;
      if (!byDepartment[name]) byDepartment[name] = { human_clicks: 0, scanner_clicks: 0 };
      byDepartment[name].human_clicks += counts.human_clicks || 0;
      byDepartment[name].scanner_clicks += counts.scanner_clicks || 0;
    }
    for (const [name, counts] of Object.entries(parsed.by_city || {})) {
      if (filterCity && name !== filterCity) continue;
      if (!byCity[name]) byCity[name] = { human_clicks: 0, scanner_clicks: 0 };
      byCity[name].human_clicks += counts.human_clicks || 0;
      byCity[name].scanner_clicks += counts.scanner_clicks || 0;
    }
    for (const ev of parsed.recent || []) {
      if (filterDept && ev.dept !== filterDept) continue;
      if (filterCity && ev.city !== filterCity) continue;
      if (filterCamp && ev.camp !== filterCamp) continue;
      recent.push(ev);
    }
  }

  totals.unique_humans = unique.size;
  const campaigns = Object.values(campaignsMap)
    .map(({ _visitors, ...row }) => ({
      ...row,
      verdict: verdict(row.human_clicks, row.scanner_clicks),
    }))
    .sort((a, b) => (b.last_click_at || '').localeCompare(a.last_click_at || ''));

  recent.sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));

  return new Response(
    JSON.stringify({
      generated_at: new Date().toISOString(),
      window_days: days,
      totals,
      by_department: byDepartment,
      by_city: byCity,
      campaigns,
      recent: recent.slice(0, MAX_RECENT),
    }),
    { status: 200, headers: jsonHeaders() },
  );
}
