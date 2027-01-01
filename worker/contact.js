/**
 * POST /api/contact — anti-spam guard, persist clean lead to KV, then email it.
 *
 * Anti-spam defense-in-depth (stops bot/sales-pitch floods from hurting
 * website@norcalcarbmobile.com sender reputation while never blocking real
 * Clean Truck Check / CARB / diesel / truck / RV / motorhome / fleet leads):
 *   1. Dual honeypots: "website" (existing) + "fax_number" (off-screen).
 *   2. Per-IP KV rate limiting: max 5 submissions / 10 min.
 *   3. Form-load timing & JS token (_ncm_ts + _ncm_tok): rejects <2.5s submits
 *      and headless direct-POSTs without token (enforced when TURNSTILE_SECRET_KEY
 *      is set or when timing fields are present).
 *   4. Cloudflare Turnstile server-side siteverify (enforced whenever
 *      env.TURNSTILE_SECRET_KEY is bound, i.e. always in production).
 *   5. Sales-pitch / SEO-spam / scraper content filter with CARB keyword
 *      whitelist protection. Every blocked submission is logged to LEADS KV
 *      under "spam:<ts>-<uuid>" (30-day TTL) so nothing is lost if audited.
 *   6. Clean leads deliver to BOTH carb@norcalcarbmobile.com (primary) AND
 *      fsu9913@gmail.com (backup copy). Never uses bgillis99@gmail.com.
 */

import {
  FORM_TO_FALLBACK as FALLBACK_DESTINATION,
  PRIMARY_FORM_TO,
} from './verified-email-destinations.js';

export const FORM_TO = [PRIMARY_FORM_TO];
export const FORM_TO_FALLBACK = FALLBACK_DESTINATION;
export const FORM_FROM = { email: 'website@norcalcarbmobile.com', name: 'NorCal CARB Mobile Website' };
export const CURRENT_TERMS_VERSION = '2026-07-22';
export const THANKS_MESSAGE = "Thanks — we'll call you shortly.";
export const TURNSTILE_SITEKEY = '0x4AAAAAAG8y_bVYCbJfGqGk';

export const SPAM_KV_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
export const RATE_LIMIT_WINDOW_SECONDS = 600; // 10 minutes
export const RATE_LIMIT_MAX_REQUESTS = 5;
export const MIN_FORM_FILL_MS = 2500;
export const MAX_FORM_AGE_MS = 1000 * 60 * 60 * 24; // 24 hours

/** Native (non-JSON) HTML form redirects — one Location per outcome. */
export const NATIVE_REDIRECT = {
  success: '/contact?sent=1',
  error: '/contact?error=1',
  send_failed: '/contact?error=send',
  honeypot: '/contact?sent=1&h=1',
};

const HTML_ESC = { '<': '&lt;', '>': '&gt;', '&': '&amp;' };

// Real customer intent keywords — if present, never trigger sales-pitch or
// non-CA country heuristics (out-of-state trucks entering CA need CARB tests).
const CARB_SAFE_RE = /\b(carb|clean\s+truck|ctc|obd|ovi|opacity|smoke\s+test|diesel|motorhome|rv\b|vin\b|fleet|semi|tractor|box\s+truck|dump\s+truck|peterbilt|kenworth|freightliner|volvo|isuzu|hino|cummins|detroit\s+diesel|smog|compliance|certificate|dmv\s+hold|retest|pt40|j1939)\b/i;

const URL_IN_TEXT_RE = /(https?:\/\/|www\.|\b(?:bit\.ly|tinyurl\.com|t\.me|wa\.me|short\.[a-z0-9-]+)\/)/i;

const SALES_PITCH_RE = /\b(first\s+page\s+of\s+google|page\s+1\s+of\s+google|rank\s+your\s+website|google\s+ranking|seo\s+audit|seo\s+services|backlinks?|link\s+building|guest\s+post|web\s+design|website\s+redesign|lead\s+generation|cold\s+email|marketing\s+agency|digital\s+marketing|social\s+media\s+marketing|boost\s+your\s+traffic|increase\s+your\s+traffic|grow\s+your\s+business|merchant\s+cash\s+advance|business\s+funding|working\s+capital|crypto(?:currency)?|bitcoin|forex|casino|viagra|cialis|onlyfans|anchor\s+beliefs|per\s+month|unsubscribe|opt\s+out|kindly\s+reply|i\s+noticed\s+your\s+website|we\s+help\s+businesses|free\s+website\s+audit|domain\s+authority|pay\s+per\s+click|ppc\s+management)\b/i;

const BOT_COUNTRY_RE = /^(poland|germany|france|russia|ukraine|india|pakistan|nigeria|china|brazil|united\s+kingdom|uk|spain|italy|netherlands|sweden|romania|vietnam|philippines|bangladesh|indonesia|turkey|egypt|belarus|czech\s+republic|hungary|portugal|austria|belgium|switzerland|denmark|norway|finland|greece|ireland|australia|new\s+zealand|south\s+africa|japan|south\s+korea|taiwan|thailand|malaysia|singapore|argentina|colombia|chile|peru)$/i;

function esc(s) {
  return String(s || '').replace(/[<>&]/g, (c) => HTML_ESC[c]);
}

function wantsJson(request) {
  return (request.headers.get('accept') || '').includes('application/json');
}

function clientIp(request) {
  return (request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
}

async function readBody(request) {
  const type = request.headers.get('content-type') || '';
  if (type.includes('application/json')) return await request.json();
  const form = await request.formData();
  const obj = {};
  for (const [k, v] of form.entries()) obj[k] = typeof v === 'string' ? v : '';
  return obj;
}

/** Pathname only — never query string (could contain emails) or form fields. */
export function refererPath(request) {
  const raw = request.headers.get('referer') || request.headers.get('referrer') || '';
  if (!raw) return 'none';
  try {
    const path = new URL(raw).pathname || '/';
    return path;
  } catch {
    return 'invalid';
  }
}

/**
 * One structured line for Workers Logs. Fields are outcome, referer path, and
 * send_path only — never names, phones, emails, or other form contents.
 */
export function logContactIntake({ outcome, referer, sendPath }) {
  console.log(JSON.stringify({
    event: 'contact_intake',
    outcome,
    referer,
    send_path: sendPath,
  }));
}

export function respond(request, ok, message, status, nativeLocation) {
  if (wantsJson(request)) {
    const body = ok
      ? { ok: true, ...(message ? { message } : {}) }
      : { ok: false, error: message };
    return new Response(JSON.stringify(body), {
      status: status || (ok ? 200 : 400),
      headers: { 'content-type': 'application/json' },
    });
  }
  const location = nativeLocation
    || (ok ? NATIVE_REDIRECT.success : NATIVE_REDIRECT.error);
  return new Response(null, { status: 303, headers: { Location: location } });
}

function finish(request, { ok, message, status, nativeLocation, outcome, sendPath }) {
  logContactIntake({
    outcome,
    referer: refererPath(request),
    sendPath,
  });
  return respond(request, ok, message, status, nativeLocation);
}

function b64utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/.{1,76}/g, '$&\r\n');
}

/** Raw RFC 5322 message for the legacy EmailMessage API (one recipient). */
export function rawMime(message, to) {
  const boundary = 'ncm-' + crypto.randomUUID();
  const enc = (v) => '=?UTF-8?B?' + btoa(String.fromCharCode(...new TextEncoder().encode(v))) + '?=';
  const headers = [
    `From: ${enc(message.from.name)} <${message.from.email}>`,
    `To: <${to}>`,
    `Subject: ${enc(message.subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@norcalcarbmobile.com>`,
    'MIME-Version: 1.0',
  ];
  if (message.replyTo) headers.push(`Reply-To: <${message.replyTo}>`);
  headers.push(`Content-Type: multipart/alternative; boundary="${boundary}"`);
  return headers.join('\r\n') + '\r\n\r\n' +
    `--${boundary}\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${b64utf8(message.text)}` +
    `--${boundary}\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${b64utf8(message.html)}` +
    `--${boundary}--\r\n`;
}

/**
 * Send via the structured send() API. If this runtime only supports the legacy
 * EmailMessage form (no error code, e.g. a TypeError), fall back to raw MIME,
 * one message per verified recipient.
 */
export async function sendLead(env, message, EmailMessageCtor) {
  try {
    return await env.EMAIL.send(message);
  } catch (err) {
    if (err && err.code) throw err;
    if (typeof EmailMessageCtor !== 'function') throw err;
    for (const to of message.to) {
      await env.EMAIL.send(new EmailMessageCtor(message.from.email, to, rawMime(message, to)));
    }
  }
}

export async function persistLead(env, request, lead, fields) {
  if (!env.LEADS || typeof env.LEADS.put !== 'function') return false;
  const key = `${Date.now()}-${crypto.randomUUID()}`;
  const record = {
    ...lead,
    fields,
    ip: clientIp(request),
    userAgent: request.headers.get('user-agent') || '',
  };
  await env.LEADS.put(key, JSON.stringify(record));
  return true;
}

/** Log blocked spam to LEADS KV under spam:<ts>-<uuid> with 30-day TTL for auditability. */
export async function persistSpam(env, request, reason, fields, extra = {}) {
  if (!env.LEADS || typeof env.LEADS.put !== 'function') return false;
  try {
    const key = `spam:${Date.now()}-${crypto.randomUUID()}`;
    const record = {
      blockedAt: new Date().toISOString(),
      reason,
      ...extra,
      referer: refererPath(request),
      ip: clientIp(request),
      userAgent: request.headers.get('user-agent') || '',
      fields,
    };
    await env.LEADS.put(key, JSON.stringify(record), { expirationTtl: SPAM_KV_TTL_SECONDS });
    return true;
  } catch {
    return false;
  }
}

/** Per-IP KV rate limiter (5 requests per 10 minutes). Fail-open on KV errors. */
export async function checkRateLimit(env, request) {
  const ip = clientIp(request);
  if (!ip || !env.LEADS || typeof env.LEADS.get !== 'function' || typeof env.LEADS.put !== 'function') {
    return { allowed: true };
  }
  try {
    const key = `ratelimit:${ip}`;
    const raw = await env.LEADS.get(key);
    const count = raw ? parseInt(raw, 10) || 0 : 0;
    if (count >= RATE_LIMIT_MAX_REQUESTS) {
      return { allowed: false, count };
    }
    await env.LEADS.put(key, String(count + 1), { expirationTtl: RATE_LIMIT_WINDOW_SECONDS });
    return { allowed: true, count: count + 1 };
  } catch {
    return { allowed: true };
  }
}

/** Validate form-load timing & lightweight JS token (_ncm_ts + _ncm_tok). */
export function checkFormTiming(data, required, now = Date.now()) {
  const rawTs = String(data._ncm_ts || '').trim();
  const rawTok = String(data._ncm_tok || '').trim();
  if (!rawTs && !rawTok) {
    return required ? { ok: false, reason: 'token_missing' } : { ok: true };
  }
  const ts = Number(rawTs);
  if (!Number.isFinite(ts) || ts <= 0) {
    return { ok: false, reason: 'token_invalid' };
  }
  let expected = '';
  try {
    expected = btoa(`${rawTs}:ncm26`);
  } catch {
    return { ok: false, reason: 'token_invalid' };
  }
  if (rawTok !== expected) {
    return { ok: false, reason: 'token_invalid' };
  }
  const elapsed = now - ts;
  if (elapsed < MIN_FORM_FILL_MS) {
    return { ok: false, reason: 'too_fast', elapsed };
  }
  if (elapsed > MAX_FORM_AGE_MS) {
    return { ok: false, reason: 'token_expired', elapsed };
  }
  return { ok: true, elapsed };
}

/** Verify Cloudflare Turnstile token via siteverify when TURNSTILE_SECRET_KEY is bound. */
export async function verifyTurnstile(env, request, token) {
  if (!env || !env.TURNSTILE_SECRET_KEY) return { ok: true, skipped: true };
  const cleaned = String(token || '').trim();
  if (!cleaned) return { ok: false, reason: 'turnstile_missing' };
  try {
    const body = new URLSearchParams({
      secret: env.TURNSTILE_SECRET_KEY,
      response: cleaned,
    });
    const ip = clientIp(request);
    if (ip) body.set('remoteip', ip);
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
    const verdict = await res.json();
    if (verdict && verdict.success === true) return { ok: true };
    return {
      ok: false,
      reason: 'turnstile_failed',
      codes: Array.isArray(verdict?.['error-codes']) ? verdict['error-codes'] : [],
    };
  } catch {
    // Fail-closed only if siteverify itself failed? No — log and fail-open on
    // Cloudflare network outage so real customers aren't blocked by an outage.
    return { ok: true, networkFallback: true };
  }
}

/**
 * Content-based bot/sales-pitch filter with CARB customer-intent whitelist.
 * Returns { spam: false } or { spam: true, rule: '...' }.
 */
export function detectSpamContent(lead) {
  // 1. Bogus historical preferred date (e.g. 1982-05-03 from form-filler bots).
  if (lead.preferredDate) {
    const m = /^(\d{4})-\d{2}-\d{2}/.exec(lead.preferredDate);
    if (m && parseInt(m[1], 10) < 2024) {
      return { spam: true, rule: 'bogus_date' };
    }
  }

  // 2. URLs / shortlinks in message, name, or company.
  const urlFields = [lead.message, lead.name, lead.company].join(' ');
  if (URL_IN_TEXT_RE.test(urlFields)) {
    return { spam: true, rule: 'url_in_submission' };
  }

  // CARB / Clean Truck Check intent whitelist — never false-positive real leads.
  const intentText = [lead.message, lead.company, lead.city].join(' ');
  const hasCarbIntent = CARB_SAFE_RE.test(intentText);

  if (!hasCarbIntent) {
    // 3. Unsolicited SEO / web-design / agency / crypto / funding pitches.
    const pitchText = [lead.message, lead.company, lead.name].join(' ');
    if (SALES_PITCH_RE.test(pitchText)) {
      return { spam: true, rule: 'sales_pitch' };
    }

    // 4. Non-US country-list scraper spam (e.g. City: "Poland", Company: "google").
    if (lead.city && BOT_COUNTRY_RE.test(lead.city.trim())) {
      return { spam: true, rule: 'foreign_bot_country' };
    }
    if (lead.company && lead.company.trim().toLowerCase() === 'google') {
      return { spam: true, rule: 'bot_company_google' };
    }
  }

  return { spam: false };
}

function serviceWithoutPrice(value) {
  return String(value || '').replace(/\s*\(\s*\$\s*\d[\d,]*(?:\.\d{2})?\s*\)|\s*\$\s*\d[\d,]*(?:\.\d{2})?/g, '').trim();
}

function buildMessage(lead) {
  const rows = [
    ['Name', lead.name],
    ['Company', lead.company],
    ['Phone', lead.phone],
    ['Email', lead.email],
    ['Street address', lead.streetAddress],
    ['City / site', lead.city],
    ['Truck count', lead.trucks],
    ['Test type', serviceWithoutPrice(lead.service)],
    ['Preferred date', lead.preferredDate],
    ['Details', lead.message],
    ['Terms accepted', 'Yes — version ' + lead.termsVersion],
    ['Submitted', lead.submittedAt],
  ];
  const html = `
    <h2>New test request — norcalcarbmobile.com</h2>
    <table cellpadding="6" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:15px">
      ${rows.map(([k, v]) => `<tr><td valign="top"><strong>${k}</strong></td><td>${esc(v).replace(/\n/g, '<br>')}</td></tr>`).join('\n      ')}
    </table>
    <p style="font-family:Arial,sans-serif;font-size:13px;color:#555">New lead from the website contact form. Call or text them to confirm schedule and payment.</p>`;
  const text = 'New test request — norcalcarbmobile.com\n\n' +
    rows.map(([k, v]) => `${k}: ${v}`).join('\n') +
    '\n\nNew lead from the website contact form. Call or text them to confirm schedule and payment.';

  const oneLine = (v) => v.replace(/[\r\n]+/g, ' ');
  const message = {
    to: FORM_TO,
    from: FORM_FROM,
    subject: `New test request: ${oneLine(lead.name)}${lead.city ? ' — ' + oneLine(lead.city) : ''}`,
    html,
    text,
  };
  const cleanEmail = oneLine(lead.email);
  if (cleanEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) message.replyTo = cleanEmail;
  return message;
}

export async function handleContact(request, env, EmailMessageCtor) {
  let data;
  try {
    data = await readBody(request);
  } catch {
    return finish(request, {
      ok: false,
      message: 'Please try again, or call us at (916) 890-4427.',
      status: 400,
      nativeLocation: NATIVE_REDIRECT.error,
      outcome: 'validation_failed',
      sendPath: 'none',
    });
  }

  // Layer 1: Dual honeypots — bots fill hidden "website" or "fax_number"; humans never see them.
  if (data.website || data.fax_number) {
    await persistSpam(env, request, 'honeypot', data);
    return finish(request, {
      ok: true,
      message: THANKS_MESSAGE,
      nativeLocation: NATIVE_REDIRECT.honeypot,
      outcome: 'honeypot',
      sendPath: 'none',
    });
  }

  // Layer 2: Per-IP rate limiting (5 submissions / 10 min via LEADS KV).
  const rl = await checkRateLimit(env, request);
  if (!rl.allowed) {
    await persistSpam(env, request, 'rate_limited', data, { count: rl.count });
    return finish(request, {
      ok: false,
      message: 'Too many requests — please call us directly at (916) 890-4427.',
      status: 429,
      nativeLocation: NATIVE_REDIRECT.error,
      outcome: 'rate_limited',
      sendPath: 'none',
    });
  }

  const name = String(data.name || '').trim().slice(0, 200);
  const phone = String(data.phone || '').trim().slice(0, 50);
  const email = String(data.email || '').trim().slice(0, 200);
  if (!name || (!phone && !email)) {
    return finish(request, {
      ok: false,
      message: 'Please include your name and a phone number or email.',
      status: 422,
      nativeLocation: NATIVE_REDIRECT.error,
      outcome: 'validation_failed',
      sendPath: 'none',
    });
  }
  if (email && (/[\r\n]/.test(email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return finish(request, {
      ok: false,
      message: 'Please enter a valid email address.',
      status: 422,
      nativeLocation: NATIVE_REDIRECT.error,
      outcome: 'validation_failed',
      sendPath: 'none',
    });
  }

  const termsAccepted = String(data.terms_accepted || '').toLowerCase() === 'yes';
  if (!termsAccepted) {
    return finish(request, {
      ok: false,
      message: 'Please accept the Testing Terms & Customer Rights before sending your request.',
      status: 422,
      nativeLocation: NATIVE_REDIRECT.error,
      outcome: 'validation_failed',
      sendPath: 'none',
    });
  }

  const streetAddress = typeof data.street_address === 'string'
    ? data.street_address.replace(/[\r\n]+/g, ' ').trim().slice(0, 300)
    : '';
  if (!streetAddress) {
    const message = 'Please enter the street address where we should test.';
    if (!wantsJson(request)) {
      logContactIntake({ outcome: 'validation_failed', referer: refererPath(request), sendPath: 'none' });
      const back = ['/contact', '/motorhome-carb-test', '/carb-obd-test', '/carb-ovi-test', '/pt40-carb-remote-near-me']
        .find((p) => p === refererPath(request)) || '/contact';
      return new Response(
        '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Street address required — NorCal CARB Mobile</title></head>' +
        '<body style="font-family:Arial,sans-serif;padding:24px"><h1>Street address required</h1>' +
        '<p>' + message + ' Your request was not sent.</p>' +
        '<p><a href="' + back + '">Return to the form</a> or call <a href="tel:+19168904427">(916) 890-4427</a>.</p></body></html>',
        { status: 422, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } },
      );
    }
    return finish(request, {
      ok: false,
      message,
      status: 422,
      nativeLocation: NATIVE_REDIRECT.error,
      outcome: 'validation_failed',
      sendPath: 'none',
    });
  }

  // Layer 3: Form-load timing & JS token (_ncm_ts + _ncm_tok).
  const timingRequired = Boolean(env && env.TURNSTILE_SECRET_KEY);
  const timing = checkFormTiming(data, timingRequired);
  if (!timing.ok) {
    await persistSpam(env, request, timing.reason, data, { elapsed: timing.elapsed });
    if (timing.reason === 'too_fast') {
      return finish(request, {
        ok: false,
        message: 'Please wait a moment and try sending again, or call (916) 890-4427.',
        status: 422,
        nativeLocation: NATIVE_REDIRECT.error,
        outcome: 'spam_blocked',
        sendPath: 'none',
      });
    }
    return finish(request, {
      ok: true,
      message: THANKS_MESSAGE,
      nativeLocation: NATIVE_REDIRECT.honeypot,
      outcome: 'spam_blocked',
      sendPath: 'none',
    });
  }

  // Layer 4: Cloudflare Turnstile server-side verification (always on in production).
  const turnstile = await verifyTurnstile(env, request, data['cf-turnstile-response']);
  if (!turnstile.ok) {
    await persistSpam(env, request, turnstile.reason, data, { turnstileCodes: turnstile.codes });
    const msg = turnstile.reason === 'turnstile_missing'
      ? 'Please complete the quick security check and try again, or call (916) 890-4427.'
      : 'Security check failed — please refresh and try again, or call (916) 890-4427.';
    return finish(request, {
      ok: false,
      message: msg,
      status: 422,
      nativeLocation: NATIVE_REDIRECT.error,
      outcome: 'turnstile_failed',
      sendPath: 'none',
    });
  }

  const field = (k, max) => String(data[k] || '').trim().slice(0, max);
  const lead = {
    name,
    phone,
    email,
    company: field('company', 200),
    streetAddress,
    city: field('location', 200) || field('city', 200) || field('site_location', 200),
    trucks: field('trucks', 10),
    service: serviceWithoutPrice(field('service', 100) || field('test_type', 100)),
    preferredDate: field('preferred_date', 40) || field('date', 40),
    message: field('message', 5000),
    termsVersion: field('terms_version', 40) || CURRENT_TERMS_VERSION,
    submittedAt: new Date().toISOString(),
  };

  // Layer 5: Sales-pitch / SEO-spam / scraper content filter (CARB-whitelisted).
  const contentCheck = detectSpamContent(lead);
  if (contentCheck.spam) {
    await persistSpam(env, request, 'spam_content', data, { matchedRule: contentCheck.rule });
    return finish(request, {
      ok: true,
      message: THANKS_MESSAGE,
      nativeLocation: NATIVE_REDIRECT.honeypot,
      outcome: 'spam_blocked',
      sendPath: 'none',
    });
  }

  let stored = false;
  try {
    const storedFields = { ...data, street_address: streetAddress };
    for (const k of ['service', 'test_type']) {
      if (typeof storedFields[k] === 'string') storedFields[k] = serviceWithoutPrice(storedFields[k]);
    }
    stored = await persistLead(env, request, lead, storedFields);
  } catch (err) {
    console.error('contact persist failed', err && err.code);
  }

  // Layer 6: Clean lead delivery to BOTH carb@norcalcarbmobile.com AND fsu9913@gmail.com.
  const canEmail = env.EMAIL && typeof env.EMAIL.send === 'function';
  let primarySent = false;
  let backupSent = false;
  if (canEmail) {
    try {
      const primary = buildMessage(lead);
      primary.to = [PRIMARY_FORM_TO];
      await sendLead(env, primary, EmailMessageCtor);
      primarySent = true;
    } catch (err) {
      // Code only — never err.message (may include destination addresses).
      console.error('contact send failed', err && err.code);
    }
    try {
      const backup = buildMessage(lead);
      backup.to = [FORM_TO_FALLBACK];
      await sendLead(env, backup, EmailMessageCtor);
      backupSent = true;
    } catch (err2) {
      console.error('contact send backup failed', err2 && err2.code);
    }
  } else {
    console.error('contact send failed', undefined, 'EMAIL binding missing');
  }

  const emailed = primarySent || backupSent;
  const sendPath = primarySent && backupSent
    ? 'primary+backup'
    : primarySent
      ? 'primary'
      : backupSent
        ? 'fallback'
        : 'none';

  if (emailed) {
    return finish(request, {
      ok: true,
      message: THANKS_MESSAGE,
      nativeLocation: NATIVE_REDIRECT.success,
      outcome: 'success',
      sendPath,
    });
  }
  if (stored) {
    return finish(request, {
      ok: true,
      message: THANKS_MESSAGE,
      nativeLocation: NATIVE_REDIRECT.success,
      outcome: 'stored',
      sendPath: 'none',
    });
  }
  if (!canEmail) {
    return finish(request, {
      ok: false,
      message: 'Please call us directly at (916) 890-4427 to book your test.',
      status: 503,
      nativeLocation: NATIVE_REDIRECT.send_failed,
      outcome: 'send_failed',
      sendPath: 'none',
    });
  }
  return finish(request, {
    ok: false,
    message: 'We couldn’t send that — please call (916) 890-4427.',
    status: 502,
    nativeLocation: NATIVE_REDIRECT.send_failed,
    outcome: 'send_failed',
    sendPath: 'none',
  });
}
