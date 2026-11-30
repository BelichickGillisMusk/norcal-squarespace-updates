/**
 * Zero-latency email "sales bait" click tracking.
 *
 * - /go/<slug> 302s (logs via ctx.waitUntil)
 * - Any GET page with bait|dept|camp|utm_campaign logs the same way
 * - Each click is its own KV key so concurrent writes cannot clobber a shared day record
 * - KV unavailable must never delay or fail the response
 *
 * No PII: visitor key is sha256(day|ip|ua).slice(0, 12)
 */

export const BAIT_KV_TTL_SECONDS = 180 * 24 * 60 * 60;
export const MAX_RECENT = 30;
export const GO_MARK = 'ncm_go';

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

function paramsToLocation(path, params) {
  const qs = params.toString();
  return path + (qs ? `?${qs}` : '');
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
  params.set(GO_MARK, '1');
  return paramsToLocation(route.path, params);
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

function campaignKeyOf(event) {
  return `${event.dept || ''}|${event.camp || ''}|${event.bait || ''}|${event.city || ''}|${event.path || ''}`;
}

function publicEvent(event) {
  return {
    timestamp: event.timestamp,
    dept: event.dept,
    camp: event.camp,
    bait: event.bait,
    city: event.city,
    path: event.path,
    is_scanner: event.is_scanner,
    device_type: event.device_type,
  };
}

async function recordClick(env, event) {
  const kv = env && env.BAIT_CLICKS;
  if (!kv || typeof kv.put !== 'function') return;
  const id = `${event.at}:${crypto.randomUUID()}`;
  const key = `evt:${event.day}:${id}`;
  const payload = {
    timestamp: event.at,
    dept: event.dept,
    camp: event.camp,
    bait: event.bait,
    city: event.city,
    path: event.path,
    is_scanner: event.is_scanner,
    device_type: event.device_type,
    visitor: event.is_scanner ? '' : event.visitor,
  };
  await kv.put(key, JSON.stringify(payload), { expirationTtl: BAIT_KV_TTL_SECONDS });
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

export function shouldAutoTrack(request) {
  if ((request.method || 'GET').toUpperCase() !== 'GET') return false;
  const url = new URL(request.url);
  if (url.pathname.startsWith('/api/')) return false;
  if (slugFromGo(url.pathname)) return false;
  if (STATIC_EXT.test(url.pathname)) return false;
  if (url.searchParams.get(GO_MARK) === '1') return false;
  if (!hasTrackParam(url)) return false;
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
  destUrl.searchParams.delete(GO_MARK);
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

async function listDayEvents(kv, day) {
  const events = [];
  if (!kv || typeof kv.list !== 'function' || typeof kv.get !== 'function') return events;
  let cursor;
  do {
    const page = await kv.list({ prefix: `evt:${day}:`, cursor });
    for (const item of page.keys || []) {
      try {
        const raw = await kv.get(item.name);
        if (raw) events.push(JSON.parse(raw));
      } catch {
        // skip a bad event; never fail the stats response
      }
    }
    cursor = page.list_complete === false ? page.cursor : undefined;
  } while (cursor);
  return events;
}

function matchesFilters(event, filterDept, filterCity, filterCamp) {
  if (filterDept && event.dept !== filterDept) return false;
  if (filterCity && event.city !== filterCity) return false;
  if (filterCamp && event.camp !== filterCamp) return false;
  return true;
}

function bumpSide(map, name, human) {
  if (!name) return;
  if (!map[name]) map[name] = { human_clicks: 0, scanner_clicks: 0 };
  if (human) map[name].human_clicks += 1;
  else map[name].scanner_clicks += 1;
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
    const dayEvents = await listDayEvents(kv, pacificDay(d));
    for (const event of dayEvents) {
      if (!matchesFilters(event, filterDept, filterCity, filterCamp)) continue;
      const key = campaignKeyOf(event);
      const [dept, camp, bait, city, path] = key.split('|');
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
      if (event.is_scanner) {
        row.scanner_clicks += 1;
        totals.scanner_clicks += 1;
      } else {
        row.human_clicks += 1;
        totals.human_clicks += 1;
        if (event.visitor) {
          row._visitors.add(event.visitor);
          unique.add(event.visitor);
        }
      }
      row.unique_humans = row._visitors.size;
      if (!row.last_click_at || (event.timestamp && event.timestamp > row.last_click_at)) {
        row.last_click_at = event.timestamp || row.last_click_at;
      }
      campaignsMap[key] = row;
      bumpSide(byDepartment, event.dept, !event.is_scanner);
      bumpSide(byCity, event.city, !event.is_scanner);
      recent.push(publicEvent(event));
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
