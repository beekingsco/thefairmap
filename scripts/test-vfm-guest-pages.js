'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const {
  isVisitFirstMondayHost,
  VFM_VENDOR_PORTAL_URL,
  VFM_APP_DOWNLOAD_URL,
  VFM_APP_STORE_URL,
  VFM_PLAY_STORE_URL,
  VFM_APP_STORE_ID,
  VFM_PLAY_STORE_ID
} = require('../lib/vfm-host');

const root = path.join(__dirname, '..');
const publicDir = path.join(root, 'public');
const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));

const FAIR_MAP_SALES = /Let Us Transform Your Event|Get Your Map|Keyword-Searchable Maps for Events/;

assert.strictEqual(isVisitFirstMondayHost('visitfirstmonday.com'), true);
assert.strictEqual(isVisitFirstMondayHost('www.visitfirstmonday.com'), true);
assert.strictEqual(isVisitFirstMondayHost('www.visitfirstmonday.com:443'), true);
assert.strictEqual(isVisitFirstMondayHost('thefairmap.com'), false);
assert.strictEqual(isVisitFirstMondayHost('www.thefairmap.com'), false);
assert.strictEqual(isVisitFirstMondayHost('thefairmap.vercel.app'), false);
assert.strictEqual(isVisitFirstMondayHost('map.thefairmap.com'), false);

assert.strictEqual(VFM_VENDOR_PORTAL_URL, 'https://vfm.buzzonmarketing.com/vendors');
assert.strictEqual(VFM_APP_DOWNLOAD_URL, 'https://visitfirstmonday.com/app-download');
assert.ok(VFM_APP_STORE_URL.includes(VFM_APP_STORE_ID));
assert.ok(VFM_PLAY_STORE_URL.includes(VFM_PLAY_STORE_ID));

assert.ok(!fs.existsSync(path.join(root, 'natively.json')), 'Natively app config is not in this repo');
assert.ok(!fs.existsSync(path.join(publicDir, 'index.html')), 'index.html must not exist so Vercel cannot serve Fair Map marketing as /');
assert.ok(fs.existsSync(path.join(publicDir, 'marketing.html')), 'Fair Map marketing must live at marketing.html');
assert.ok(fs.existsSync(path.join(publicDir, 'vfm-home.html')));
assert.ok(fs.existsSync(path.join(publicDir, 'vfm-home-simple.html')));
assert.ok(fs.existsSync(path.join(publicDir, 'vfm-market-dates.js')));
assert.ok(fs.existsSync(path.join(publicDir, 'app-download.html')));
assert.ok(fs.existsSync(path.join(publicDir, 'vfm-guest.css')));
const guestCss = fs.readFileSync(path.join(publicDir, 'vfm-guest.css'), 'utf8');
assert.doesNotMatch(guestCss, /\.brand img\s*\{[^}]*object-fit:\s*cover/);
assert.match(guestCss, /\.brand img\s*\{[^}]*width:\s*168px/);
assert.ok(fs.existsSync(path.join(publicDir, 'blog-native.css')));
assert.ok(fs.existsSync(path.join(publicDir, 'marketing-pages.css')));

const marketing = fs.readFileSync(path.join(publicDir, 'marketing.html'), 'utf8');
assert.match(marketing, FAIR_MAP_SALES, 'marketing.html remains The Fair Map sales page');

const home = fs.readFileSync(path.join(publicDir, 'vfm-home.html'), 'utf8');
assert.match(home, /Visit First Monday/);
assert.match(home, /First Monday Trade Days/);
assert.match(home, /\/first-monday-finder/);
assert.match(home, /\/app-download/);
assert.match(home, /EVeQ_EC3zdg/);
assert.match(home, /youtube\.com\/iframe_api/);
assert.match(home, /autoplay:\s*1/);
assert.match(home, /mute:\s*1/);
assert.match(home, /playsinline:\s*1/);
assert.match(home, /Referrer-Policy|referrer" content="strict-origin-when-cross-origin"/);
assert.match(home, /id="countdown-title"/);
assert.match(home, /This Market: December 31, 2026-January 3, 2027|Next Market:/);
assert.doesNotMatch(home, /October 1-4, 2026/);
assert.doesNotMatch(home, /801 N/);
assert.match(home, /701 N Trade Days Blvd, Canton, TX 75103/);
assert.match(home, /src="\/vfm-market-dates\.js"/);
assert.match(home, /rel="canonical" href="https:\/\/www\.visitfirstmonday\.com\/"/);
assert.match(home, /application\/ld\+json/);
assert.match(home, /First Monday FAQ/);
assert.match(home, /When is First Monday\?/);
assert.match(home, /--green-950:\s*#0d3028/);
assert.doesNotMatch(home, FAIR_MAP_SALES);
assert.doesNotMatch(home, /vfm-home-simple/);
assert.doesNotMatch(home, /youtube\.com\/iframe_api"><\/script>/);

const simple = fs.readFileSync(path.join(publicDir, 'vfm-home-simple.html'), 'utf8');
assert.match(simple, /data-vfm-page="home"/);
assert.match(simple, /vfm\.buzzonmarketing\.com\/vendors/);
assert.doesNotMatch(simple, FAIR_MAP_SALES);
assert.doesNotMatch(home, /data-vfm-page="home"/);

const datesPage = fs.readFileSync(path.join(publicDir, 'dates-first-monday.html'), 'utf8');
assert.match(datesPage, /rel="canonical" href="https:\/\/www\.visitfirstmonday\.com\/dates-first-monday"/);
assert.match(datesPage, /id="upcoming-market"/);
assert.match(datesPage, /December 31, 2026-January 3, 2027/);
assert.match(datesPage, /2027 First Monday dates/);
assert.doesNotMatch(datesPage, /October 1-4, 2026/);
assert.match(datesPage, /src="\/vfm-market-dates\.js"/);
assert.match(datesPage, /BreadcrumbList/);

const download = fs.readFileSync(path.join(publicDir, 'app-download.html'), 'utf8');
assert.match(download, /data-vfm-page="app-download"/);
assert.match(download, /Download the First Monday App/);
assert.match(download, /Play to Win \$250/);
assert.match(download, /Win Instant Prizes/);
assert.match(download, /Free Coupons/);
assert.match(download, /Navigate the Market/);
assert.match(download, /id6746057595/);
assert.match(download, /com\.TnCzkYTWJRzX\.natively/);
assert.match(download, /\/first-monday-finder/);
assert.match(download, /\/data\/icons\/visit-first-monday-logo\.png/);
assert.doesNotMatch(download, /first-monday-finder-logo\.png" alt="Visit First Monday">\s*<span>Visit First Monday<\/span>/);
assert.doesNotMatch(download, /Buckaroo/);
assert.doesNotMatch(download, FAIR_MAP_SALES);
assert.doesNotMatch(download, /thefairmap\.com\/signup/);

const parking = fs.readFileSync(path.join(publicDir, 'freeparking.html'), 'utf8');
assert.match(parking, /data-vfm-page="freeparking"/);
assert.match(parking, /Where to park/);
assert.match(parking, /Exit 527/);
assert.match(parking, /\/video\/first-monday-where-to-park\.mp4/);
assert.match(parking, /\/data\/icons\/visit-first-monday-logo\.png/);
assert.ok(fs.existsSync(path.join(publicDir, 'video', 'first-monday-where-to-park.mp4')));
assert.doesNotMatch(parking, FAIR_MAP_SALES);

function hasRewrite(source, dest, host) {
  return (vercel.rewrites || []).some((rule) => {
    if (rule.source !== source || rule.destination !== dest) return false;
    if (!host) return !rule.has;
    return (rule.has || []).some((cond) => cond.type === 'host' && cond.value === host);
  });
}

function hasRedirect(source, dest) {
  return (vercel.redirects || []).some((rule) => rule.source === source && rule.destination === dest);
}

assert.ok(hasRewrite('/', '/vfm-home.html', 'www.visitfirstmonday.com'));
assert.ok(hasRewrite('/', '/vfm-home.html', 'visitfirstmonday.com'));
assert.ok(hasRewrite('/', '/marketing.html'));
assert.ok(hasRewrite('/app-download', '/app-download.html'));
assert.ok(hasRewrite('/freeparking', '/freeparking.html'));
assert.ok(hasRewrite('/freeparking/', '/freeparking.html'));
assert.ok(hasRewrite('/vfm-home', '/vfm-home.html'));
assert.ok(!hasRewrite('/vfm-home-simple', '/vfm-home-simple.html'), 'retired stopgap page stays unlinked');
assert.ok(hasRewrite('/blog', '/blog/index.html'));
assert.ok(hasRewrite('/blog/', '/blog/index.html'));
assert.ok(hasRewrite('/dates-first-monday', '/dates-first-monday.html'));
assert.ok(hasRewrite('/first-monday-canton-parking', '/first-monday-canton-parking.html'));
assert.ok(hasRewrite('/lewis-first-monday-parking', '/lewis-first-monday-parking.html'));
assert.ok(hasRewrite('/sell-at-first-monday', '/sell-at-first-monday.html'));
assert.ok(hasRewrite('/shop-at-first-monday', '/shop-at-first-monday.html'));
assert.ok(hasRewrite('/stay', '/stay.html'));
assert.ok(hasRewrite('/the-story-of-first-monday', '/the-story-of-first-monday.html'));
assert.ok(hasRewrite('/blog/getting-started-with-your-blog', '/blog/getting-started-with-your-blog.html'));
assert.ok(hasRewrite('/blog/another-example-article', '/blog/another-example-article.html'));
assert.ok(hasRewrite(
  '/blog/red-white-and-shop-fourth-of-july-at-first-monday-canton',
  '/blog/red-white-and-shop-fourth-of-july-at-first-monday-canton.html'
));
assert.ok(hasRewrite('/robots.txt', '/vfm-robots.txt'));
assert.ok(hasRewrite('/sitemap.xml', '/vfm-sitemap.xml'));
assert.ok(hasRewrite('/first-monday-finder', '/first-monday-finder.html'), 'must keep shopper finder rewrite');
assert.ok(hasRewrite('/api/locations', '/data/mapme-full-export.json'), 'must keep shopper locations rewrite');
assert.ok(hasRewrite('/embed', '/embed.html'), 'must keep embed rewrite');
assert.ok(hasRewrite('/location/:path*', '/map.html'), 'must rewrite booth share links to the shopper map');
assert.ok(hasRewrite('/location/:path*/', '/map.html'), 'must rewrite trailing-slash booth share links');
assert.ok(hasRedirect('/vendor-listing-info', VFM_VENDOR_PORTAL_URL));

const firstAppDownload = (vercel.rewrites || []).findIndex((rule) => rule.source === '/app-download');
const firstBareHome = (vercel.rewrites || []).findIndex((rule) => rule.source === '/' && !rule.has);
assert.ok(firstBareHome >= 0, 'bare / must fall back to marketing for thefairmap.com');
assert.ok(firstAppDownload >= 0);

function resolveHome(host) {
  const rules = vercel.rewrites || [];
  for (const rule of rules) {
    if (rule.source !== '/') continue;
    if (rule.has) {
      const matches = rule.has.every((cond) => cond.type === 'host' && cond.value === host);
      if (matches) return rule.destination;
      continue;
    }
    return rule.destination;
  }
  return null;
}

assert.strictEqual(resolveHome('www.visitfirstmonday.com'), '/vfm-home.html');
assert.strictEqual(resolveHome('visitfirstmonday.com'), '/vfm-home.html');
assert.strictEqual(resolveHome('thefairmap.com'), '/marketing.html');
assert.strictEqual(resolveHome('thefairmap.vercel.app'), '/marketing.html');

const marketDates = require(path.join(publicDir, 'vfm-market-dates.js'));
const sep26 = new Date('2026-09-26T17:00:00Z');
const sepWindow = marketDates.getActiveWindow(sep26);
assert.strictEqual(marketDates.chicagoParts(sep26).day, 26);
assert.strictEqual(marketDates.formatRange(sepWindow.open, sepWindow.close), 'October 1-4');
assert.strictEqual(sepWindow.open.year, 2026);
assert.strictEqual(sepWindow.open.month, 10);
assert.strictEqual(sepWindow.open.day, 1);
assert.strictEqual(sepWindow.close.day, 4);
assert.strictEqual(marketDates.weekdayIndex(2026, 10, 1), 4, 'Oct 1 2026 is Thursday');
assert.strictEqual(marketDates.weekdayIndex(2026, 10, 5), 1, 'Oct 5 2026 is the first Monday');
assert.ok(sep26.getTime() < sepWindow.openMs, 'Sep 26 counts down to Thursday gates');
const during = marketDates.getActiveWindow(new Date('2026-10-01T13:00:00Z'));
assert.ok(new Date('2026-10-01T13:00:00Z').getTime() >= during.openMs);
assert.strictEqual(marketDates.formatRange(during.open, during.close), 'October 1-4');
const after = marketDates.getActiveWindow(new Date('2026-10-04T21:01:00Z'));
assert.strictEqual(marketDates.formatRange(after.open, after.close), 'October 29-November 1');
for (let i = 0; i < 18; i += 1) {
  const year = 2026 + Math.floor(i / 12);
  const month = (i % 12) + 1;
  const window = marketDates.marketWindow(year, month);
  assert.strictEqual(marketDates.weekdayIndex(window.open.year, window.open.month, window.open.day), 4);
  assert.strictEqual(marketDates.weekdayIndex(window.close.year, window.close.month, window.close.day), 0);
  assert.strictEqual(marketDates.weekdayIndex(window.monday.year, window.monday.month, window.monday.day), 1);
  assert.notStrictEqual(window.open.day, window.monday.day);
}

const mapHtml = fs.readFileSync(path.join(publicDir, 'map.html'), 'utf8');
assert.match(mapHtml, /LINKS \+ DEALS/);
assert.match(mapHtml, /Vendor Map Listing Signup/);
assert.match(mapHtml, /Download the App/);
assert.doesNotMatch(mapHtml, /href="[^"]*thefairmap\.com\/signup/);

assert.ok(fs.existsSync(path.join(publicDir, 'first-monday-finder.html')));
assert.ok(fs.existsSync(path.join(publicDir, 'embed.html')));
assert.ok(fs.existsSync(path.join(publicDir, 'map.js')));
assert.ok(fs.existsSync(path.join(publicDir, 'vfm-robots.txt')));
assert.ok(fs.existsSync(path.join(publicDir, 'vfm-sitemap.xml')));
assert.ok(fs.existsSync(path.join(publicDir, 'llms.txt')));
assert.ok(fs.existsSync(path.join(publicDir, 'llms-full.txt')));
assert.ok(fs.existsSync(path.join(publicDir, 'data', 'vfm-2027-markets.json')));
const robots = fs.readFileSync(path.join(publicDir, 'vfm-robots.txt'), 'utf8');
assert.match(robots, /GPTBot/);
assert.match(robots, /OAI-SearchBot/);
assert.match(robots, /PerplexityBot/);
assert.match(robots, /ClaudeBot/);
assert.match(robots, /Sitemap: https:\/\/www\.visitfirstmonday\.com\/sitemap\.xml/);
const sitemap = fs.readFileSync(path.join(publicDir, 'vfm-sitemap.xml'), 'utf8');
assert.match(sitemap, /https:\/\/www\.visitfirstmonday\.com\/dates-first-monday/);
assert.match(sitemap, /<lastmod>2026-12-31<\/lastmod>/);
const llms = fs.readFileSync(path.join(publicDir, 'llms.txt'), 'utf8');
assert.match(llms, /701 N Trade Days Blvd/);
assert.match(llms, /December 31, 2026-January 3, 2027/);
const markets2027 = JSON.parse(fs.readFileSync(path.join(publicDir, 'data', 'vfm-2027-markets.json'), 'utf8'));
assert.strictEqual(markets2027.markets.length, 12);
assert.strictEqual(markets2027.markets[0].openDate, '2026-12-31');
assert.strictEqual(markets2027.markets[1].range, 'January 28-31, 2027');
const homeLd = home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
assert.ok(homeLd, 'homepage JSON-LD must be present');
const homeGraph = JSON.parse(homeLd[1]);
assert.ok(homeGraph['@graph'].some((node) => node['@type'] === 'Organization'));
assert.strictEqual(homeGraph['@graph'].filter((node) => node['@type'] === 'Event').length, 12);

const mapJs = fs.readFileSync(path.join(publicDir, 'map.js'), 'utf8');
assert.match(
  mapJs,
  /const shareUrl = `\$\{window\.location\.origin\}\/location\/\$\{encodeURIComponent\(locId\)\}`/,
  'shareLocation() must keep the /location/<id> permalink'
);
assert.match(
  mapJs,
  /pathname\.match\(\/\^\\\/location\\\/\(\[\^\/\?#\]\+\)\/\)/,
  'getDeepLinkedLocationId() must read /location/<id> from the pathname'
);
assert.match(mapHtml, /src="\/map\.js/, 'map.html must load map.js so the rewrite can open the booth');

const CHRIS_SHARE_ID = 'b47d47ea-99be-4774-9534-fc9dc016c39b';
const exportData = JSON.parse(fs.readFileSync(path.join(publicDir, 'data', 'mapme-full-export.json'), 'utf8'));
const chris = exportData.locations.find((loc) => loc.id === CHRIS_SHARE_ID);
assert.ok(chris, 'Chris vendor share UUID must remain in the shopper export');
assert.match(String(chris.name), /Avon/i);

const locationRules = (vercel.rewrites || []).filter((rule) => String(rule.source || '').startsWith('/location/'));
assert.ok(locationRules.length >= 2, 'need /location/:path* and trailing-slash rewrites');
assert.ok(
  locationRules.every((rule) => rule.destination === '/map.html' && !rule.has),
  'location share rewrites must serve map.html on every host, including map.thefairmap.com'
);
assert.ok(
  !(vercel.rewrites || []).some((rule) => rule.source === '/' && rule.destination === '/map.html'),
  'must not put the shopper map on visitfirstmonday.com /'
);

const http = require('http');
const { URL } = require('url');

function destinationForSharePath(pathname) {
  if (/^\/location\/.+/.test(pathname)) return '/map.html';
  return null;
}

async function fetchLocalShare(pathname) {
  const server = http.createServer((req, res) => {
    const dest = destinationForSharePath(new URL(req.url, 'http://127.0.0.1').pathname);
    if (!dest) {
      res.writeHead(404);
      res.end('NOT_FOUND');
      return;
    }
    const body = fs.readFileSync(path.join(publicDir, dest.slice(1)));
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(body);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    const res = await fetch(`http://127.0.0.1:${port}${pathname}`);
    const text = await res.text();
    return { status: res.status, text };
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

(async () => {
  const served = await fetchLocalShare(`/location/${CHRIS_SHARE_ID}`);
  assert.strictEqual(served.status, 200, 'rewritten /location/<uuid> must be 200');
  assert.match(served.text, /First Monday Finder — TheFairMap/);
  assert.match(served.text, /src="\/map\.js/);
  const slash = await fetchLocalShare(`/location/${CHRIS_SHARE_ID}/`);
  assert.strictEqual(slash.status, 200, 'trailing-slash share URL must also be 200');

  console.log('test-vfm-guest-pages: ok', {
    vendorPortal: VFM_VENDOR_PORTAL_URL,
    appDownload: VFM_APP_DOWNLOAD_URL,
    appStore: VFM_APP_STORE_ID,
    playStore: VFM_PLAY_STORE_ID,
    vfmHome: resolveHome('www.visitfirstmonday.com'),
    fairMapHome: resolveHome('thefairmap.com'),
    chrisShareId: CHRIS_SHARE_ID,
    chrisShareName: chris.name
  });
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
