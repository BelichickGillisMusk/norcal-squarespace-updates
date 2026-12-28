/**
 * Bryan standing 3-link rule for blog posts:
 * in-body (inside <main>, outside header/nav/footer/cta-band) must link
 * /contact, https://carbcleantruckcheck.app, and the matching live lander.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export const VIN_APP = 'https://carbcleantruckcheck.app';

export const BLOG_DIRS = [
  ['site/blog', '/blog/'],
  ['site/clean-truck-check-blog', '/clean-truck-check-blog/'],
];

/** Matching local/service lander for each post filename (no .html). */
export const POST_LANDERS = {
  // site/blog
  '2026-carb-testing-deadlines': { path: '/services', label: 'Clean Truck Check services' },
  'bayshore-sf-free-retest-ovi-wager-6500': { path: '/carb-test-near-me-san-francisco', label: 'San Francisco mobile CARB testing' },
  'carb-clean-truck-check': { path: '/services', label: 'Clean Truck Check services' },
  'clean-truck-check-sacramento-construction-fleets': { path: '/sacramento-carb-testing', label: 'Sacramento mobile CARB testing' },
  'clean-truck-check-west-sacramento-elite-rentals': { path: '/carb-test-near-me-west-sacramento', label: 'West Sacramento mobile CARB testing' },
  'clear-dmv-hold-clean-truck-check-fast': { path: '/services', label: 'Clean Truck Check services' },
  'craft-so-good-they-copy-us-hotdog-clipboard': { path: '/services', label: 'Clean Truck Check services' },
  'fleets-ovi-obd-porterville-mojave': { path: '/central-valley-sierra-carb-testing', label: 'Central Valley mobile CARB testing' },
  'harvest-season-clean-truck-check': { path: '/sacramento-valley-foothills-carb-testing', label: 'Sacramento Valley and foothills CARB testing' },
  'how-mobile-carb-testing-works': { path: '/services', label: 'Clean Truck Check services' },
  'jobsite-clean-truck-check-near-me-oakland': { path: '/carb-test-near-me-oakland', label: 'Oakland mobile CARB testing' },
  'meet-the-norcal-carb-mobile-tester-crew': { path: '/meet-the-testers', label: 'meet the testers' },
  'motorhome-clean-truck-check-dog-show-travel-diesels': { path: '/motorhome-carb-test', label: 'motorhome CARB testing' },
  'obd-vs-ovi-clean-truck-check-fleets': { path: '/carb-obd-test', label: 'mobile OBD Clean Truck Check' },
  'ovi-smoke-opacity-test-sacramento': { path: '/sacramento-carb-testing', label: 'Sacramento mobile CARB testing' },
  'ovi-smoke-test-rancho-cordova': { path: '/carb-test-near-me-rancho-cordova', label: 'Rancho Cordova mobile CARB testing' },
  'owner-operator-clean-truck-check-near-me-hayward': { path: '/clean-truck-check-hayward', label: 'Hayward Clean Truck Check' },
  'san-francisco-clean-truck-check-without-leaving-the-yard': { path: '/carb-test-near-me-san-francisco', label: 'San Francisco mobile CARB testing' },
  'when-is-my-clean-truck-check-due': { path: '/services', label: 'Clean Truck Check services' },
  'which-trucks-dont-need-clean-truck-check': { path: '/services', label: 'Clean Truck Check services' },

  // site/clean-truck-check-blog
  'attention-california-diesel-truck-owners': { path: '/services', label: 'Clean Truck Check services' },
  'avoid-carb-fines-simplify-compliance-with-norcal-carb-mobile': { path: '/services', label: 'Clean Truck Check services' },
  'blog-smoke-opacity-rain-elements': { path: '/carb-ovi-test', label: 'mobile OVI smoke-opacity test' },
  'butte-county-carb-clean-truck-check-supporting-loggersorchards-agriculture-and-local-fleets-not-just-in-chico': {
    path: '/butte-county-carb-testing',
    label: 'Butte County mobile CARB testing',
  },
  'ca-ag-vehicles-clean-truck-testing-info': { path: '/sacramento-valley-foothills-carb-testing', label: 'Sacramento Valley and foothills CARB testing' },
  'carb-clean-truck-tests-not-so-hidden-cost-of-driving-to-the-testing-location': { path: '/services', label: 'Clean Truck Check services' },
  'carb-compliance-guide-for-truckers-in-merced-county-navigating-clean-truck-regulations': {
    path: '/central-valley-sierra-carb-testing',
    label: 'Central Valley mobile CARB testing',
  },
  'carb-j1667-opacity-test-antioch-mobile-clean-truck-check': { path: '/bay-area-mobile-carb', label: 'Bay Area mobile CARB testing' },
  'carb-j1667-smoke-testing-explained-californias-heavy-duty-standard': { path: '/carb-ovi-test', label: 'mobile OVI smoke-opacity test' },
  'carb-rancho-cordova-oakand-hayward-stockton': { path: '/areas', label: 'service areas' },
  'carb-violation': { path: '/services', label: 'Clean Truck Check services' },
  'clean-truck-check-hayward-union-city-fremont-newark': { path: '/clean-truck-check-hayward', label: 'Hayward Clean Truck Check' },
  'clean-truck-check-hd-im-program': { path: '/services', label: 'Clean Truck Check services' },
  'clean-truck-check-info-blog': { path: '/services', label: 'Clean Truck Check services' },
  'clean-truck-check-what-california-fleet-owners-need-to-know-for-20242025': { path: '/services', label: 'Clean Truck Check services' },
  'complete-guide-to-californias-carb-clean-truck-check-program': { path: '/services', label: 'Clean Truck Check services' },
  'compliant-by-norcal-carb-mobile': { path: '/services', label: 'Clean Truck Check services' },
  'everything-you-need-to-know-about-carb-compliance': { path: '/services', label: 'Clean Truck Check services' },
  'find-key-answers': { path: '/faq', label: 'Clean Truck Check FAQ' },
  'find-your-vehicles-test-group-engine-family-number-veci-label-for-j1667-smoke-opacity-testing': {
    path: '/carb-ovi-test',
    label: 'mobile OVI smoke-opacity test',
  },
  'four-counties-six-stops-one-day-keeping-california-fleets-carb-clean-truck': { path: '/areas', label: 'service areas' },
  'how-carb-automation-streamlines-fleet-compliance': { path: '/services', label: 'Clean Truck Check services' },
  'how-norcal-carb-mobile-keeps-mitchell-concrete-moving-strong-in-rancho-cordova': {
    path: '/carb-test-near-me-rancho-cordova',
    label: 'Rancho Cordova mobile CARB testing',
  },
  'how-norcalcarbmobilecom-helps-diesel-truck-owners-save-time-and-stay-carb-ctc-compliant-in-the-field': {
    path: '/services',
    label: 'Clean Truck Check services',
  },
  'how-to-calculate-90-days-for-carb-testing-compliance': { path: '/services', label: 'Clean Truck Check services' },
  'introducing-our-carb-compliant-for-2012-and-older-engines-new-wager-6500-smoke-opacity-meter-the-next-generation-of-accuracy-and-reliability': {
    path: '/carb-ovi-test',
    label: 'mobile OVI smoke-opacity test',
  },
  'is-carb-clean-truck-check-ctc-for-diesel-trucks-over-14k-lbs-going-away': { path: '/services', label: 'Clean Truck Check services' },
  'is-carb-clean-truck-check-testing-four-times-this-year': { path: '/carb-obd-test', label: 'mobile OBD Clean Truck Check' },
  'is-your-truck-an-agricultural-vehicle-your-carb-clean-truck-check-guide': {
    path: '/sacramento-valley-foothills-carb-testing',
    label: 'Sacramento Valley and foothills CARB testing',
  },
  'keep-rolling-norcal-carb-mobile-services-construction-and-tree-companies-across-northern-california': {
    path: '/areas',
    label: 'service areas',
  },
  'keep-your-wheels-turning-not-waiting-how-extended-hours-emissions-testing-saves-your-norcal-fleet-money': {
    path: '/services',
    label: 'Clean Truck Check services',
  },
  'keeping-california-compliant-why-norcalcarbmobilecom-is-the-go-to-for-on-site-clean-truck-check-testing': {
    path: '/areas',
    label: 'service areas',
  },
  'keeping-castillo-fencings-fleet-rolling-before-sunrise': { path: '/sacramento-carb-testing', label: 'Sacramento mobile CARB testing' },
  'keeping-pallets-moving-amp-trucks-carb-clean-a-partnership-with-all-good-pallets-stockton-ca': {
    path: '/carb-test-stockton',
    label: 'Stockton mobile CARB testing',
  },
  'keeping-republic-electric-wests-fleet-road-ready-how-norcal-carb-mobile-delivers-247-clean-truck-check-excellence': {
    path: '/central-valley-sierra-carb-testing',
    label: 'Central Valley mobile CARB testing',
  },
  'keeping-sm-transport-rolling-how-norcal-carb-mobile-powers-on-time-deliveries': {
    path: '/carb-test-near-me-tracy',
    label: 'Tracy mobile CARB testing',
  },
  'keeping-the-bubbles-flowing-welcoming-carbonic-service-to-the-family': {
    path: '/carb-test-near-me-san-jose',
    label: 'San Jose mobile CARB testing',
  },
  'mobile-carbdmv-diesel-clean-truck-checks-compliance-for-semi-trucks-in-sacramento-to-fresno-corridor': {
    path: '/central-valley-sierra-carb-testing',
    label: 'Central Valley mobile CARB testing',
  },
  'mobile-clean-truck-check-in-san-joaquin-county-on-site-service-while-you-work': {
    path: '/carb-test-stockton',
    label: 'Stockton mobile CARB testing',
  },
  'mobile-clean-truck-check-near-stockton-on-site-emissions-testing-for-san-joaquin-county-fleets': {
    path: '/carb-test-stockton',
    label: 'Stockton mobile CARB testing',
  },
  'mobile-clean-truck-checks-in-brentwood-and-beyond': { path: '/bay-area-mobile-carb', label: 'Bay Area mobile CARB testing' },
  'mobile-hd-im-testing-in-sacramento-county-early-amp-late-service-that-works-around-your-schedule': {
    path: '/sacramento-carb-testing',
    label: 'Sacramento mobile CARB testing',
  },
  'mobile-opacity-testing-vs-shop-visits-the-real-cost-comparison-every-diesel-owner-needs-to-see': {
    path: '/carb-ovi-test',
    label: 'mobile OVI smoke-opacity test',
  },
  'motorhome-carb-testing-in-california-your-complete-guide': { path: '/motorhome-carb-test', label: 'motorhome CARB testing' },
  'napa-carb-clean-truck': { path: '/napa-sonoma-carb-testing', label: 'Napa and Sonoma CARB testing' },
  'norcalcarbmobilecom-your-trusted-partner-for-carb-clean-truck-checks-across-california': {
    path: '/areas',
    label: 'service areas',
  },
  'oakland-carb-compliance-at-active-job-sites-keeping-east-bay-municipal-utility-district-projects-moving': {
    path: '/carb-test-near-me-oakland',
    label: 'Oakland mobile CARB testing',
  },
  'oakland-clean-truck-checks-san-leandro': { path: '/carb-test-near-me-oakland', label: 'Oakland mobile CARB testing' },
  'on-the-road-opacity-testing-amp-visual-inspections-across-northern-californias-major-corridors': {
    path: '/areas',
    label: 'service areas',
  },
  'ovi-j1667-smoke-opacity-analysis': { path: '/carb-ovi-test', label: 'mobile OVI smoke-opacity test' },
  'requirements-for-personal-non-commercial-usenbspmotorhomes': { path: '/motorhome-carb-test', label: 'motorhome CARB testing' },
  'sacramento-carb-clean-truck-compliance-helping-logistics-agriculture-and-government-heavy-diesel-vehicles': {
    path: '/sacramento-carb-testing',
    label: 'Sacramento mobile CARB testing',
  },
  'san-francisco-clean-truck-check-carb': { path: '/carb-test-near-me-san-francisco', label: 'San Francisco mobile CARB testing' },
  'smoke-opacity-test-bay-area-central-valley': { path: '/bay-area-mobile-carb', label: 'Bay Area mobile CARB testing' },
  'the-clean-truck-check-what-elk-grove-truckers-and-ag-operators-need-to-know': {
    path: '/sacramento-carb-testing',
    label: 'Sacramento mobile CARB testing',
  },
  'top-5-reasons-trucks-fail-clean-truck-check-and-how-to-avoid-them': { path: '/services', label: 'Clean Truck Check services' },
  'what-is-clean-truck-test': { path: '/services', label: 'Clean Truck Check services' },
  'when-every-minute-counts-how-norcal-carb-mobile-saved-banwait-truckings-deadline': {
    path: '/carb-test-stockton',
    label: 'Stockton mobile CARB testing',
  },
  'when-friday-deadline-pressure-hits-how-norcal-carb-mobile-kept-the-plaster-groups-f550-fleet-compliant': {
    path: '/sacramento-carb-testing',
    label: 'Sacramento mobile CARB testing',
  },
  'woodland-agriculture-meets-carb-compliance': {
    path: '/sacramento-valley-foothills-carb-testing',
    label: 'Sacramento Valley and foothills CARB testing',
  },
  'would-1960s-rock-tour-bus-pass-carb-clean-truck-check': { path: '/motorhome-carb-test', label: 'motorhome CARB testing' },
  'your-guide-to-carbs-deadlines-and-requirements-for-2025': { path: '/services', label: 'Clean Truck Check services' },
};

export function listBlogPosts() {
  const posts = [];
  for (const [dir] of BLOG_DIRS) {
    for (const name of readdirSync(join(root, dir))) {
      if (!name.endsWith('.html') || name === 'index.html') continue;
      posts.push({
        dir,
        name,
        slug: name.replace(/\.html$/, ''),
        rel: `${dir}/${name}`,
        abs: join(root, dir, name),
      });
    }
  }
  posts.sort((a, b) => a.rel.localeCompare(b.rel));
  return posts;
}

function stripBlocks(html, tag) {
  const re = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, 'gi');
  return html.replace(re, ' ');
}

export function inBodyHtml(html) {
  const main = html.match(/<main\b[^>]*>[\s\S]*<\/main>/i);
  let body = main ? main[0] : html;
  body = stripBlocks(body, 'header');
  body = stripBlocks(body, 'nav');
  body = stripBlocks(body, 'footer');
  body = body.replace(/<section\b[^>]*class="[^"]*cta-band[^"]*"[^>]*>[\s\S]*?<\/section>/gi, ' ');
  return body;
}

export function hrefs(html) {
  const out = [];
  const re = /<a\b[^>]*\bhref\s*=\s*(["'])(.*?)\1/gi;
  let m;
  while ((m = re.exec(html))) out.push(m[2].trim());
  return out;
}

export function normalizeInternalPath(href) {
  if (!href) return null;
  if (/^(mailto:|tel:|javascript:|https?:\/\/(?!norcalcarbmobile\.com))/i.test(href)) return null;
  let path = href;
  if (/^https?:\/\/norcalcarbmobile\.com/i.test(href)) {
    path = href.replace(/^https?:\/\/norcalcarbmobile\.com/i, '') || '/';
  }
  if (path.startsWith('#')) return null;
  if (!path.startsWith('/')) return null;
  path = path.split('#')[0].split('?')[0];
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
  return path || '/';
}

let workerRedirects;
function workerRedirectKeys() {
  if (!workerRedirects) {
    const src = readFileSync(join(root, 'worker/index.js'), 'utf8');
    const block = src.match(/const REDIRECTS = \{([\s\S]*?)\n\};/);
    workerRedirects = new Set([...(block?.[1].matchAll(/'([^']+)'\s*:/g) || [])].map((m) => m[1]));
  }
  return workerRedirects;
}

export function resolveSitePath(path) {
  if (path === '/') return join(root, 'site/index.html');
  const noSlash = path.replace(/^\//, '');
  const candidates = [
    join(root, 'site', `${noSlash}.html`),
    join(root, 'site', noSlash, 'index.html'),
    join(root, 'site', noSlash),
  ];
  const file = candidates.find((p) => existsSync(p));
  if (file) return file;
  if (workerRedirectKeys().has(path)) return join(root, 'worker/index.js');
  return null;
}

export function hasContactLink(body) {
  return hrefs(body).some((h) => {
    const p = normalizeInternalPath(h);
    return p === '/contact';
  });
}

export function hasVinAppLink(body) {
  return hrefs(body).some((h) => /^https:\/\/carbcleantruckcheck\.app\/?$/i.test(h));
}

export function hasLanderLink(body, landerPath) {
  return hrefs(body).some((h) => normalizeInternalPath(h) === landerPath);
}

export function threeLinkParagraph(lander) {
  return (
    `<p class="ncm-3link">Need a mobile visit? <a href="/contact">request a mobile Clean Truck Check</a>. ` +
    `You can also <a href="${VIN_APP}" rel="noopener">check your VIN compliance status at carbcleantruckcheck.app</a>. ` +
    `Matching local page: <a href="${lander.path}">${lander.label}</a>.</p>\n`
  );
}

export function applyThreeLinkBlock(html, lander) {
  const block = threeLinkParagraph(lander);
  if (/<p class="ncm-3link">[\s\S]*?<\/p>\s*/.test(html)) {
    return { html: html.replace(/<p class="ncm-3link">[\s\S]*?<\/p>\s*/, block), changed: true };
  }
  const markers = [
    '      <p style="margin-top:2em"><a class="btn btn-primary"',
    '      <p style="margin-top:2rem"><a class="btn btn-primary"',
    '  <section class="cta-band">',
  ];
  for (const marker of markers) {
    const idx = html.indexOf(marker);
    if (idx !== -1) {
      return { html: `${html.slice(0, idx)}      ${block}${html.slice(idx)}`, changed: true };
    }
  }
  const mainClose = html.lastIndexOf('</main>');
  if (mainClose !== -1) {
    return { html: `${html.slice(0, mainClose)}      ${block}${html.slice(mainClose)}`, changed: true };
  }
  return { html, changed: false };
}

export function auditPost(post) {
  const html = readFileSync(post.abs, 'utf8');
  const body = inBodyHtml(html);
  const lander = POST_LANDERS[post.slug];
  const broken = [];
  for (const href of hrefs(body)) {
    const path = normalizeInternalPath(href);
    if (!path) continue;
    if (!resolveSitePath(path)) broken.push(href);
  }
  return {
    post,
    lander,
    hasContact: hasContactLink(body),
    hasVin: hasVinAppLink(body),
    hasLander: lander ? hasLanderLink(body, lander.path) : false,
    broken,
    html,
  };
}
