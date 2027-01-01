/**
 * Contact form handler — persist before email, 200 if KV stored even when send fails.
 * Plain node, no test framework.
 *
 * Run: node worker/contact.test.js
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleContact, persistLead, FORM_TO, FORM_TO_FALLBACK, FORM_FROM, THANKS_MESSAGE, NATIVE_REDIRECT } from './contact.js';
import { VERIFIED_EMAIL_ROUTING_DESTINATIONS } from './verified-email-destinations.js';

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

function jsonRequest(body, extraHeaders = {}) {
  return new Request('https://norcalcarbmobile.com/api/contact', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json',
      'user-agent': 'contact-test/1.0',
      'cf-connecting-ip': '203.0.113.9',
      referer: 'https://norcalcarbmobile.com/contact',
      ...extraHeaders,
    },
    body: JSON.stringify(body),
  });
}

function formRequest(body, extraHeaders = {}) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(body)) {
    if (v !== undefined && v !== null) fd.append(k, String(v));
  }
  return new Request('https://norcalcarbmobile.com/api/contact', {
    method: 'POST',
    headers: {
      'user-agent': 'contact-test/1.0',
      'cf-connecting-ip': '203.0.113.9',
      referer: 'https://norcalcarbmobile.com/bay-area-mobile-carb',
      ...extraHeaders,
    },
    body: fd,
  });
}

const valid = {
  name: 'Test Driver',
  phone: '916 835-5127',
  email: 'driver@example.com',
  company: 'Donger Fleet LLC',
  street_address: '123 Test St',
  location: 'RV, Petaluma KOA',
  terms_accepted: 'yes',
  message: 'Need a test Friday',
  service: 'OVI',
  trucks: '2',
  preferred_date: '2026-11-20',
};

function mockKv(store) {
  return {
    async put(key, value) {
      store.set(key, value);
    },
  };
}

function emailOk() {
  return { async send() { return; } };
}

function emailThrow(code, message) {
  return {
    async send() {
      const err = new Error(message);
      err.code = code;
      throw err;
    },
  };
}

async function jsonRes(res) {
  return { status: res.status, body: await res.json() };
}

const logs = [];
const origError = console.error;
const origLog = console.log;
console.error = (...args) => { logs.push(args); };
console.log = (...args) => { logs.push(args); };

function intakeEvents() {
  const events = [];
  for (const args of logs) {
    for (const a of args) {
      if (typeof a !== 'string' || !a.includes('"event":"contact_intake"')) continue;
      events.push(JSON.parse(a));
    }
  }
  return events;
}

function lastIntake() {
  const events = intakeEvents();
  return events[events.length - 1];
}

function assertSafeIntake(ev, msg) {
  assert(ev && ev.event === 'contact_intake', `${msg}: missing contact_intake log`);
  const blob = JSON.stringify(ev);
  assert(!blob.includes('@'), `${msg}: intake log must not include emails, got ${blob}`);
  assert(!blob.includes(valid.name), `${msg}: intake log must not include names`);
  assert(!blob.includes(valid.phone), `${msg}: intake log must not include phones`);
  assert(!/fsu9913|carb@|website@/.test(blob), `${msg}: intake log must not include destination addresses`);
}

{
  const kv = new Map();
  const res = await jsonRes(await handleContact(jsonRequest(valid), {
    LEADS: mockKv(kv),
    EMAIL: emailThrow(4500, 'internal error'),
  }));
  assert(res.status === 200, `KV success + email fail should be 200, got ${res.status}`);
  assert(res.body.ok === true, 'KV success + email fail should be ok:true');
  assert(res.body.message === THANKS_MESSAGE, 'success JSON should include thanks message');
  assert(kv.size === 1, `expected 1 KV write, got ${kv.size}`);
  const [key, raw] = [...kv.entries()][0];
  assert(/^\d+-[0-9a-f-]{36}$/i.test(key), `KV key should be timestamp-uuid, got ${key}`);
  const rec = JSON.parse(raw);
  assert(rec.name === valid.name, 'stored name');
  assert(rec.phone === valid.phone, 'stored phone');
  assert(rec.city === valid.location, 'stored city from location');
  assert(rec.ip === '203.0.113.9', `stored ip, got ${rec.ip}`);
  assert(rec.userAgent === 'contact-test/1.0', 'stored user-agent');
  assert(rec.fields && rec.fields.location === valid.location, 'stored original fields');
  assert(logs.some((a) => String(a[0]).includes('contact send failed') && a[1] === 4500), 'email error logged with code');
}

{
  logs.length = 0;
  const res = await jsonRes(await handleContact(jsonRequest(valid), {
    EMAIL: emailThrow(4500, 'internal error'),
  }));
  assert(res.status === 502, `both fail should be 502, got ${res.status}`);
  assert(res.body.ok === false, 'both fail should be ok:false');
  assert(/916\) 890-4427/.test(res.body.error), `502 should keep 916-890-4427, got ${res.body.error}`);
}

{
  logs.length = 0;
  const tos = [];
  let calls = 0;
  const res = await jsonRes(await handleContact(jsonRequest(valid), {
    EMAIL: {
      async send(message) {
        calls += 1;
        tos.push(message.to[0]);
        if (calls === 1) {
          const err = new Error('primary rejected');
          err.code = 4500;
          throw err;
        }
      },
    },
  }));
  assert(res.status === 200 && res.body.ok === true, 'fallback send after primary fail should 200');
  assert(calls === 2, `fallback path should send twice (primary fail + fallback), got ${calls}`);
  assert(tos[0] === 'carb@norcalcarbmobile.com', `first send is carb@, got ${tos[0]}`);
  assert(tos[1] === FORM_TO_FALLBACK, `second send is fallback, got ${tos[1]}`);
  const ev = lastIntake();
  assertSafeIntake(ev, 'json fallback');
  assert(ev.outcome === 'success' && ev.send_path === 'fallback', `json fallback log, got ${JSON.stringify(ev)}`);
  assert(ev.referer === '/contact', `json fallback referer, got ${ev.referer}`);
}

{
  logs.length = 0;
  const tos = [];
  const res = await jsonRes(await handleContact(jsonRequest(valid), {
    EMAIL: {
      async send(message) {
        tos.push(...message.to);
      },
    },
  }));
  assert(res.status === 200 && res.body.ok === true, 'primary success JSON still 200');
  assert(tos.length === 2 && tos[0] === 'carb@norcalcarbmobile.com' && tos[1] === FORM_TO_FALLBACK, `success must send to carb@ + fsu9913@ backup, got ${JSON.stringify(tos)}`);
  const ev = lastIntake();
  assertSafeIntake(ev, 'json primary+backup success');
  assert(ev.outcome === 'success' && ev.send_path === 'primary+backup', `json success log, got ${JSON.stringify(ev)}`);
}

{
  const kv = new Map();
  const sentAll = [];
  const res = await jsonRes(await handleContact(jsonRequest(valid), {
    LEADS: mockKv(kv),
    EMAIL: {
      async send(message) {
        sentAll.push(message);
      },
    },
  }));
  const sent = sentAll[0];
  assert(res.status === 200 && res.body.ok === true, 'happy path 200');
  assert(sentAll.length === 2 && sent.to[0] === FORM_TO[0] && sentAll[1].to[0] === FORM_TO_FALLBACK, 'email To is FORM_TO + backup FORM_TO_FALLBACK');
  assert(sent.from.email === FORM_FROM.email, 'email From is website@norcalcarbmobile.com');
  assert(sent.replyTo === valid.email, 'replyTo from lead email');
  assert(sent.text.includes('Company: Donger Fleet LLC'), 'email body includes company');
  assert(sent.text.includes('Preferred date: 2026-11-20'), 'email body includes preferred date');
  assert(sent.text.includes('Test type: OVI'), 'email body includes test type');
  assert(sent.text.includes('City / site: RV, Petaluma KOA'), 'email body includes city/site');
  assert(sent.text.includes('Truck count: 2'), 'email body includes truck count');
  assert(kv.size === 1, 'happy path still persists to KV');
  const happy = JSON.parse([...kv.values()][0]);
  assert(happy.company === valid.company, 'KV stores company');
  assert(happy.preferredDate === valid.preferred_date, 'KV stores preferredDate');
}

{
  const res = await jsonRes(await handleContact(jsonRequest(valid), {
    EMAIL: emailOk(),
  }));
  assert(res.status === 200 && res.body.ok === true, 'email-only (no KV binding) still 200');
}

{
  const kv = new Map();
  const res = await jsonRes(await handleContact(jsonRequest(valid), {
    LEADS: mockKv(kv),
  }));
  assert(res.status === 200 && res.body.ok === true, 'KV-only (no EMAIL) should 200');
  assert(kv.size === 1, 'KV-only stored the lead');
}

{
  const res = await jsonRes(await handleContact(jsonRequest(valid), {}));
  assert(res.status === 503, `no KV and no EMAIL should 503, got ${res.status}`);
}

{
  const res = await jsonRes(await handleContact(jsonRequest({ phone: '916-890-4427', terms_accepted: 'yes' }), {
    EMAIL: emailOk(),
  }));
  assert(res.status === 422, `missing name should 422, got ${res.status}`);
}

{
  const res = await jsonRes(await handleContact(jsonRequest({
    name: 'Email Only',
    street_address: '123 Test St',
    email: 'preview@example.com',
    terms_accepted: 'yes',
    location: 'Oakland yard',
  }), { EMAIL: emailOk() }));
  assert(res.status === 200 && res.body.ok === true, 'name + email without phone should 200');
}

{
  const res = await jsonRes(await handleContact(jsonRequest({
    name: 'No Reach',
    terms_accepted: 'yes',
  }), { EMAIL: emailOk() }));
  assert(res.status === 422, `name without phone or email should 422, got ${res.status}`);
  assert(/phone number or email/.test(res.body.error), `422 should mention phone or email, got ${res.body.error}`);
}

{
  const res = await jsonRes(await handleContact(jsonRequest({
    name: 'Bad Email',
    email: 'not-an-email',
    terms_accepted: 'yes',
  }), { EMAIL: emailOk() }));
  assert(res.status === 422, `invalid email without phone should 422, got ${res.status}`);
}

{
  let sent;
  await jsonRes(await handleContact(jsonRequest({
    ...valid,
    company: 'Visible Co',
    website: '',
  }), {
    EMAIL: { async send(message) { sent = message; } },
  }));
  assert(sent && sent.text.includes('Company: Visible Co'), 'real company field is not treated as honeypot');
}

{
  const res = await jsonRes(await handleContact(jsonRequest({ name: 'A', phone: '1' }), {
    EMAIL: emailOk(),
  }));
  assert(res.status === 422, `missing terms should 422, got ${res.status}`);
}

{
  const kv = new Map();
  let sent = false;
  const res = await jsonRes(await handleContact(jsonRequest({ ...valid, website: 'bot' }), {
    LEADS: mockKv(kv),
    EMAIL: { async send() { sent = true; } },
  }));
  assert(res.status === 200 && res.body.ok === true, 'honeypot still 200');
  assert(sent === false && [...kv.keys()].every((k) => k.startsWith('spam:')), 'honeypot must not email and only log spam: key to KV');
}

{
  const kv = new Map();
  await persistLead(
    { LEADS: mockKv(kv) },
    jsonRequest(valid),
    { name: 'X', submittedAt: '2026-11-04T00:00:00.000Z' },
    valid,
  );
  assert(kv.size === 1, 'persistLead writes when LEADS.put exists');
  const stored = JSON.parse([...kv.values()][0]);
  assert(stored.fields.name === valid.name, 'persistLead keeps all fields');
}

{
  const ok = await persistLead({}, jsonRequest(valid), { name: 'X' }, valid);
  assert(ok === false, 'persistLead no-ops when LEADS is unbound');
}

{
  const allow = VERIFIED_EMAIL_ROUTING_DESTINATIONS;
  assert(Array.isArray(allow) && allow.length > 0, 'verified destination allowlist must be non-empty');
  assert(
    allow.includes('carb@norcalcarbmobile.com') && allow.includes('fsu9913@gmail.com'),
    `allowlist must include carb@ and fsu9913, got ${JSON.stringify(allow)}`,
  );
  assert(!allow.includes('bgillis99@gmail.com'), 'allowlist must not include bgillis99@gmail.com');
  assert(!allow.includes('sales@norcalcarbmobile.com'), 'allowlist must not include sales@');

  assert(FORM_TO.length === 1 && FORM_TO[0] === 'carb@norcalcarbmobile.com', `FORM_TO must be carb@, got ${JSON.stringify(FORM_TO)}`);
  assert(FORM_TO_FALLBACK === 'fsu9913@gmail.com', `FORM_TO_FALLBACK must be fsu9913@gmail.com, got ${FORM_TO_FALLBACK}`);
  for (const addr of [...FORM_TO, FORM_TO_FALLBACK]) {
    assert(allow.includes(addr), `FORM_TO/fallback not in verified Email Routing allowlist: ${addr}`);
  }

  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  const configs = [
    { path: 'wrangler.toml', text: readFileSync(join(root, 'wrangler.toml'), 'utf8') },
    { path: 'wrangler.jsonc', text: readFileSync(join(root, 'wrangler.jsonc'), 'utf8') },
    { path: 'wrangler.prod-empty.toml', text: readFileSync(join(root, 'wrangler.prod-empty.toml'), 'utf8') },
  ];

  function configuredDestinations(text, path) {
    const bind = [];
    const formTo = [];
    const fallback = [];
    const jsonc = path.endsWith('.jsonc') || path.endsWith('.json');
    if (jsonc) {
      const stripped = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      const parsed = JSON.parse(stripped);
      bind.push(...(parsed.send_email?.flatMap((b) => b.allowed_destination_addresses || b.destination_address || []) || []));
      if (parsed.vars?.FORM_TO) formTo.push(...String(parsed.vars.FORM_TO).split(',').map((s) => s.trim()).filter(Boolean));
      if (parsed.vars?.FORM_TO_FALLBACK) fallback.push(...String(parsed.vars.FORM_TO_FALLBACK).split(',').map((s) => s.trim()).filter(Boolean));
    } else {
      const bindMatch = [...text.matchAll(/allowed_destination_addresses\s*=\s*\[([^\]]*)\]/g)];
      for (const m of bindMatch) bind.push(...[...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]));
      bind.push(...[...text.matchAll(/destination_address\s*=\s*"([^"]+)"/g)].map((m) => m[1]));
      const formToVar = text.match(/^\s*FORM_TO\s*=\s*"([^"]+)"/m);
      if (formToVar) formTo.push(...formToVar[1].split(',').map((s) => s.trim()).filter(Boolean));
      const fallbackVar = text.match(/^\s*FORM_TO_FALLBACK\s*=\s*"([^"]+)"/m);
      if (fallbackVar) fallback.push(...fallbackVar[1].split(',').map((s) => s.trim()).filter(Boolean));
    }
    return { bind, formTo, fallback };
  }

  for (const cfg of configs) {
    const { bind, formTo, fallback } = configuredDestinations(cfg.text, cfg.path);
    const all = [...bind, ...formTo, ...fallback];
    assert(all.length > 0, `${cfg.path} must set a send_email destination or FORM_TO`);
    for (const addr of all) {
      assert(allow.includes(addr), `${cfg.path} destination not in verified allowlist: ${addr}`);
      assert(addr !== 'bgillis99@gmail.com' && addr !== 'sales@norcalcarbmobile.com', `${cfg.path} has unverified destination: ${addr}`);
    }
    assert(formTo.length === 1 && formTo[0] === 'carb@norcalcarbmobile.com', `${cfg.path} FORM_TO must be carb@, got ${JSON.stringify(formTo)}`);
    if (fallback.length) {
      assert(fallback[0] === 'fsu9913@gmail.com', `${cfg.path} FORM_TO_FALLBACK must be fsu9913@gmail.com`);
    }
    if (bind.length) {
      assert(bind.includes('carb@norcalcarbmobile.com') && bind.includes('fsu9913@gmail.com'), `${cfg.path} send_email binding must allow carb@ and fsu9913`);
    }
    if (cfg.path.endsWith('.jsonc') || cfg.path.endsWith('.json')) {
      const stripped = cfg.text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      const parsed = JSON.parse(stripped);
      assert(parsed.observability && parsed.observability.enabled === true, `${cfg.path} observability.enabled must be true`);
      assert(parsed.observability.head_sampling_rate === 1, `${cfg.path} head_sampling_rate must be 1`);
      const leads = (parsed.kv_namespaces || []).find((ns) => ns.binding === 'LEADS');
      assert(leads && leads.id === '9fc15964a49045859784c84b4ce7b4a9', `${cfg.path} must bind LEADS KV 9fc15964a49045859784c84b4ce7b4a9`);
    } else {
      assert(/\[observability\]/.test(cfg.text) && /^\s*enabled\s*=\s*true\s*$/m.test(cfg.text), `${cfg.path} must set [observability] enabled = true`);
      assert(/^\s*head_sampling_rate\s*=\s*1\s*$/m.test(cfg.text), `${cfg.path} must set head_sampling_rate = 1`);
      const kvBlocks = cfg.text.split(/\[\[kv_namespaces\]\]/).slice(1);
      const leadsBlock = kvBlocks.find((b) => /^\s*binding\s*=\s*"LEADS"/m.test(b));
      assert(leadsBlock && /id\s*=\s*"9fc15964a49045859784c84b4ce7b4a9"/.test(leadsBlock), `${cfg.path} must bind LEADS KV 9fc15964a49045859784c84b4ce7b4a9`);
    }
  }

  for (const page of ['site/carb-obd-test.html', 'site/carb-ovi-test.html', 'site/motorhome-carb-test.html']) {
    const html = readFileSync(join(root, page), 'utf8');
    assert(/name="website"/.test(html), `${page} honeypot must be name="website"`);
    assert(!/<input[^>]*class="hp"[^>]*name="company"/.test(html), `${page} must not use company as honeypot`);
  }
}

{
  logs.length = 0;
  const tos = [];
  const res = await handleContact(formRequest(valid), {
    EMAIL: {
      async send(message) {
        tos.push(...message.to);
      },
    },
  });
  assert(res.status === 303, `native success should 303, got ${res.status}`);
  assert(res.headers.get('Location') === NATIVE_REDIRECT.success, `native success Location, got ${res.headers.get('Location')}`);
  assert(tos.length === 2 && tos[0] === 'carb@norcalcarbmobile.com' && tos[1] === FORM_TO_FALLBACK, `native success sends carb@ + backup, got ${JSON.stringify(tos)}`);
  const ev = lastIntake();
  assertSafeIntake(ev, 'native success');
  assert(ev.outcome === 'success', `native success outcome, got ${ev.outcome}`);
  assert(ev.send_path === 'primary+backup', `native success send_path, got ${ev.send_path}`);
  assert(ev.referer === '/bay-area-mobile-carb', `native success referer, got ${ev.referer}`);
}

{
  logs.length = 0;
  const res = await handleContact(formRequest({ name: 'A', phone: '1' }), {
    EMAIL: emailOk(),
  });
  assert(res.status === 303, `native validation should 303, got ${res.status}`);
  assert(res.headers.get('Location') === NATIVE_REDIRECT.error, `native validation Location, got ${res.headers.get('Location')}`);
  const ev = lastIntake();
  assertSafeIntake(ev, 'native validation');
  assert(ev.outcome === 'validation_failed' && ev.send_path === 'none', `native validation log, got ${JSON.stringify(ev)}`);
}

{
  logs.length = 0;
  const res = await handleContact(formRequest(valid), {
    EMAIL: emailThrow(4500, 'internal error'),
  });
  assert(res.status === 303, `native send failure should 303, got ${res.status}`);
  assert(res.headers.get('Location') === NATIVE_REDIRECT.send_failed, `native send failure Location, got ${res.headers.get('Location')}`);
  const ev = lastIntake();
  assertSafeIntake(ev, 'native send failure');
  assert(ev.outcome === 'send_failed' && ev.send_path === 'none', `native send failure log, got ${JSON.stringify(ev)}`);
}

{
  logs.length = 0;
  let sent = false;
  const res = await handleContact(formRequest({ ...valid, website: 'bot' }), {
    EMAIL: { async send() { sent = true; } },
  });
  assert(res.status === 303, `native honeypot should 303, got ${res.status}`);
  assert(res.headers.get('Location') === NATIVE_REDIRECT.honeypot, `native honeypot Location, got ${res.headers.get('Location')}`);
  assert(sent === false, 'native honeypot must not email');
  const ev = lastIntake();
  assertSafeIntake(ev, 'native honeypot');
  assert(ev.outcome === 'honeypot' && ev.send_path === 'none', `native honeypot log, got ${JSON.stringify(ev)}`);
  assert(NATIVE_REDIRECT.honeypot.includes('sent=1'), 'honeypot target still looks like success');
  assert(NATIVE_REDIRECT.honeypot !== NATIVE_REDIRECT.success, 'honeypot target must differ from real success');
}

{
  logs.length = 0;
  const tos = [];
  let calls = 0;
  const res = await handleContact(formRequest(valid), {
    EMAIL: {
      async send(message) {
        calls += 1;
        tos.push(message.to[0]);
        if (calls === 1) {
          const err = new Error('primary rejected');
          err.code = 4500;
          throw err;
        }
      },
    },
  });
  assert(res.status === 303 && res.headers.get('Location') === NATIVE_REDIRECT.success, 'native fallback still redirects as success');
  assert(calls === 2 && tos[0] === 'carb@norcalcarbmobile.com' && tos[1] === FORM_TO_FALLBACK, 'native fallback only after primary fail');
  const ev = lastIntake();
  assertSafeIntake(ev, 'native fallback');
  assert(ev.outcome === 'success' && ev.send_path === 'fallback', `native fallback log, got ${JSON.stringify(ev)}`);
}


// --- Anti-spam defense-in-depth tests (Dec 22, 2026) ---
{
  const kv = new Map();
  let sent = false;
  const res = await jsonRes(await handleContact(jsonRequest({ ...valid, fax_number: '555-0199' }), {
    LEADS: mockKv(kv),
    EMAIL: { async send() { sent = true; } },
  }));
  assert(res.status === 200 && res.body.ok === true, 'fax_number honeypot silent 200');
  assert(sent === false && [...kv.keys()].some((k) => k.startsWith('spam:')), 'fax_number honeypot logs spam: and sends zero email');
}

{
  const kv = new Map();
  let sent = false;
  const robertBot = {
    ...valid,
    name: 'Roberttraup',
    company: 'google',
    phone: '115437541',
    email: 'axiyozoloci051@gmail.com',
    location: 'Poland',
    trucks: '826',
    preferred_date: '1982-05-03',
    message: 'Hola, volia saber el seu preu.',
  };
  const res = await jsonRes(await handleContact(jsonRequest(robertBot), {
    LEADS: mockKv(kv),
    EMAIL: { async send() { sent = true; } },
  }));
  assert(res.status === 200 && res.body.ok === true, 'Roberttraup bot silent 200');
  assert(sent === false && [...kv.keys()].some((k) => k.startsWith('spam:')), 'Roberttraup bot blocked with zero email');
}

{
  const kv = new Map();
  let sent = false;
  const seoBot = {
    ...valid,
    name: 'Alex Agency',
    company: 'RankBoost Digital',
    location: 'Sacramento',
    preferred_date: '2026-12-23',
    message: 'Hi, I noticed your website! We offer SEO audit, backlinks, and web design to get you on the first page of Google.',
  };
  const res = await jsonRes(await handleContact(jsonRequest(seoBot), {
    LEADS: mockKv(kv),
    EMAIL: { async send() { sent = true; } },
  }));
  assert(res.status === 200 && res.body.ok === true, 'SEO pitch silent 200');
  assert(sent === false && [...kv.keys()].some((k) => k.startsWith('spam:')), 'SEO pitch blocked with zero email');
}

{
  const kv = new Map();
  let sent = false;
  const urlBot = {
    ...valid,
    name: 'StephenDit',
    company: 'google',
    location: 'Canada',
    preferred_date: '2026-12-23',
    message: 'READ THE NEWS AND ANCHOR BELIEFS IN $50,000,000 PER MONTH https://short.interloop.ro/ZMrYL',
  };
  const res = await jsonRes(await handleContact(jsonRequest(urlBot), {
    LEADS: mockKv(kv),
    EMAIL: { async send() { sent = true; } },
  }));
  assert(res.status === 200 && res.body.ok === true, 'URL spam silent 200');
  assert(sent === false && [...kv.keys()].some((k) => k.startsWith('spam:')), 'URL spam blocked with zero email');
}

{
  // Real Canadian/out-of-state truck entering California needing Clean Truck Check MUST NOT be blocked!
  const tos = [];
  const realCanadaTruck = {
    ...valid,
    name: 'Mike Trucking',
    company: 'North Star Freight',
    location: 'Canada',
    preferred_date: '2026-12-28',
    message: 'We have 3 diesel semis entering California next week and need Clean Truck Check OBD tests.',
  };
  const res = await jsonRes(await handleContact(jsonRequest(realCanadaTruck), {
    EMAIL: { async send(m) { tos.push(...m.to); } },
  }));
  assert(res.status === 200 && res.body.ok === true, 'real CARB lead from Canada passes');
  assert(tos.length === 2, 'real CARB lead sends to both carb@ and fsu9913@');
}

{
  // Timing check: too fast (<2.5s) rejected with 422
  const ts = String(Date.now() - 500);
  const tok = btoa(ts + ':ncm26');
  let sent = false;
  const res = await jsonRes(await handleContact(jsonRequest({ ...valid, _ncm_ts: ts, _ncm_tok: tok }), {
    EMAIL: { async send() { sent = true; } },
  }));
  assert(res.status === 422 && sent === false, 'sub-2.5s submission rejected with 422 and zero email');
}

{
  // Turnstile required when TURNSTILE_SECRET_KEY is bound
  const ts = String(Date.now() - 5000);
  const tok = btoa(ts + ':ncm26');
  let sent = false;
  const res = await jsonRes(await handleContact(jsonRequest({ ...valid, _ncm_ts: ts, _ncm_tok: tok }), {
    TURNSTILE_SECRET_KEY: 'test-secret',
    EMAIL: { async send() { sent = true; } },
  }));
  assert(res.status === 422 && sent === false, 'missing Turnstile token rejected when secret is bound');
}

{
  // Per-IP rate limiting (5 per 10 min, 6th gets 429)
  const store = new Map();
  const rlKv = {
    async get(k) { return store.has(k) ? store.get(k) : null; },
    async put(k, v) { store.set(k, v); },
  };
  for (let i = 0; i < 5; i++) {
    const r = await jsonRes(await handleContact(jsonRequest(valid, { 'cf-connecting-ip': '198.51.100.77' }), {
      LEADS: rlKv,
      EMAIL: emailOk(),
    }));
    assert(r.status === 200, `rate limit req ${i + 1} should pass`);
  }
  let sent6 = false;
  const r6 = await jsonRes(await handleContact(jsonRequest(valid, { 'cf-connecting-ip': '198.51.100.77' }), {
    LEADS: rlKv,
    EMAIL: { async send() { sent6 = true; } },
  }));
  assert(r6.status === 429 && sent6 === false, '6th request from same IP rate-limited with 429 and zero email');
}

{
  for (const address of [undefined, '', '   ', '\r\n']) {
    for (const make of [jsonRequest, formRequest]) {
      const store = new Map();
      let sent = false;
      const res = await handleContact(make({ ...valid, street_address: address }), {
        LEADS: mockKv(store),
        EMAIL: { async send() { sent = true; } },
      });
      const body = await res.text();
      assert(res.status === 422 && body.includes('Please enter the street address'), 'blank street address rejected with a clear error');
      assert(!sent, 'blank street address sends no email');
      assert([...store.keys()].every((k) => k.startsWith('ratelimit:')), 'blank street address stores no lead');
    }
  }

  const services = [
    ['OBD', 'OBD ($75)'],
    ['Mobile OVI', 'Mobile OVI ($199)'],
    ['OVI', 'OVI ($199)'],
    ['Motorhome OBD', 'Motorhome OBD ($99)'],
    ['Motorhome OVI', 'Motorhome OVI ($229)'],
    ['Motorhome - determine OBD or OVI', 'Motorhome - determine OBD ($99) or OVI ($229)'],
  ];
  for (const pair of services) {
    for (const service of pair) {
      const store = new Map();
      const sent = [];
      const res = await jsonRes(await handleContact(jsonRequest({ ...valid, street_address: '  123 Test St <Unit 2> & Yard  ', service }), {
        LEADS: mockKv(store),
        EMAIL: { async send(message) { sent.push(message); } },
      }));
      assert(res.status === 200 && !JSON.stringify(res.body).includes('$'), 'price-free confirmation');
      const records = [...store.entries()].filter(([k]) => /^\d+-/.test(k)).map(([, v]) => JSON.parse(v));
      const rec = records[0];
      assert(rec && rec.streetAddress === '123 Test St <Unit 2> & Yard', 'stored street address');
      assert(rec && rec.fields.street_address === rec.streetAddress && rec.city === valid.location, 'stored fields keep address and city');
      assert(rec && rec.service === pair[0] && rec.fields.service === pair[0], 'stored service has no price');
      assert(sent.length === 2 && sent.every((m) =>
        m.text.includes('Street address: 123 Test St <Unit 2> & Yard') &&
        m.html.includes('123 Test St &lt;Unit 2&gt; &amp; Yard') &&
        m.text.includes('Test type: ' + pair[0]) &&
        !m.text.includes('$') && !m.html.includes('$') && !m.subject.includes('$')), 'both emails include address and no prices');
    }
  }

  for (const page of ['contact', 'motorhome-carb-test', 'carb-obd-test', 'carb-ovi-test', 'pt40-carb-remote-near-me']) {
    const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'site', page + '.html'), 'utf8');
    const form = html.match(/<form\b[\s\S]*?<\/form>/)[0];
    const input = form.match(/<input\b[^>]*\bname="street_address"[^>]*>/);
    assert(input && /\srequired\b/.test(input[0]) && input[0].includes('autocomplete="street-address"'), page + ' requires street address');
    assert(!form.includes('$'), page + ' form has no prices');
  }
}

console.error = origError;
console.log = origLog;

if (failed) {
  console.error(`\n${failed} failed, ${passed} passed`);
  process.exit(1);
}
console.log(`${passed} passed`);
