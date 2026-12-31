#!/usr/bin/env node
'use strict';

/**
 * Keep Visit First Monday crawl files and server-rendered market dates in sync
 * with public/vfm-market-dates.js. Safe to run locally and during the Vercel build.
 */

const fs = require('fs');
const path = require('path');
const marketDates = require('../public/vfm-market-dates.js');

const root = path.join(__dirname, '..');
const publicDir = path.join(root, 'public');
const SITE = 'https://www.visitfirstmonday.com';
const LASTMOD = '2026-12-31';
const ADDRESS = {
  streetAddress: '701 N Trade Days Blvd',
  addressLocality: 'Canton',
  addressRegion: 'TX',
  postalCode: '75103',
  addressCountry: 'US'
};
const GEO = { latitude: 32.5624474, longitude: -95.8595939 };
const OG_IMAGE = `${SITE}/assets/vfm/931702d11ab922f606c918993fa3f790.png`;

const PUBLIC_PAGES = [
  { path: '/', file: 'vfm-home.html', changefreq: 'weekly', priority: '1.0' },
  { path: '/dates-first-monday', file: 'dates-first-monday.html', changefreq: 'weekly', priority: '0.9' },
  { path: '/shop-at-first-monday', file: 'shop-at-first-monday.html', changefreq: 'monthly', priority: '0.8' },
  { path: '/sell-at-first-monday', file: 'sell-at-first-monday.html', changefreq: 'monthly', priority: '0.7' },
  { path: '/stay', file: 'stay.html', changefreq: 'monthly', priority: '0.8' },
  { path: '/the-story-of-first-monday', file: 'the-story-of-first-monday.html', changefreq: 'monthly', priority: '0.7' },
  { path: '/first-monday-canton-parking', file: 'first-monday-canton-parking.html', changefreq: 'monthly', priority: '0.8' },
  { path: '/lewis-first-monday-parking', file: 'lewis-first-monday-parking.html', changefreq: 'monthly', priority: '0.8' },
  { path: '/freeparking', file: 'freeparking.html', changefreq: 'monthly', priority: '0.8' },
  { path: '/map', file: 'map.html', changefreq: 'weekly', priority: '0.9' },
  { path: '/first-monday-finder', file: 'first-monday-finder.html', changefreq: 'weekly', priority: '0.8' },
  { path: '/app-download', file: 'app-download.html', changefreq: 'monthly', priority: '0.7' },
  { path: '/blog', file: 'blog/index.html', changefreq: 'weekly', priority: '0.6' },
  { path: '/blog/getting-started-with-your-blog', file: 'blog/getting-started-with-your-blog.html', changefreq: 'monthly', priority: '0.5' },
  { path: '/blog/another-example-article', file: 'blog/another-example-article.html', changefreq: 'monthly', priority: '0.5' },
  { path: '/blog/red-white-and-shop-fourth-of-july-at-first-monday-canton', file: 'blog/red-white-and-shop-fourth-of-july-at-first-monday-canton.html', changefreq: 'yearly', priority: '0.4' }
];

const FAQ = [
  {
    q: 'When is First Monday?',
    a: 'First Monday Trade Days is held Thursday through Sunday before the first Monday of each month in Canton, Texas. The market is never open on Monday. It runs rain or shine.'
  },
  {
    q: 'Where is First Monday?',
    a: 'First Monday Trade Days is in Canton, Texas. For the closest, cheapest $5 parking, take I-20 Exit 527 / Highway 19. The Lewis First Monday visitor address is 701 N Trade Days Blvd, Canton, TX 75103.'
  },
  {
    q: 'How big is First Monday?',
    a: 'First Monday Trade Days covers 450+ acres, with 5,000+ vendors and up to 100,000 guests.'
  },
  {
    q: 'Is admission free?',
    a: 'Yes. Admission to First Monday Trade Days is free.'
  },
  {
    q: 'Are dogs allowed at First Monday?',
    a: 'Yes. Leashed, non-aggressive dogs are allowed.'
  },
  {
    q: 'Are golf carts allowed?',
    a: 'No. Golf carts are not allowed. Scooters are available to rent. Wear good walking shoes.'
  },
  {
    q: 'Is there RV parking or camping?',
    a: 'Yes. First Monday has over 200 RV full hook-ups.'
  },
  {
    q: 'Is there a First Monday map?',
    a: 'Yes. Visit First Monday has a free interactive map at https://www.visitfirstmonday.com/map with keyword search, restrooms, food, ATMs, and live location.'
  }
];

function isoDate(parts) {
  return `${parts.year}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`;
}

function chicagoOffset(parts, hour) {
  const utcGuess = Date.UTC(parts.year, parts.month - 1, parts.day, hour, 0, 0);
  const local = marketDates.chicagoParts(new Date(utcGuess));
  const asUtc = Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute, local.second);
  const offsetMin = Math.round((asUtc - utcGuess) / 60000);
  const sign = offsetMin <= 0 ? '-' : '+';
  const abs = Math.abs(offsetMin);
  return `${sign}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(abs % 60).padStart(2, '0')}`;
}

function chicagoIso(parts, hour) {
  return `${isoDate(parts)}T${String(hour).padStart(2, '0')}:00:00${chicagoOffset(parts, hour)}`;
}

function marketRecord(year, month) {
  const window = marketDates.marketWindow(year, month);
  const openMs = Date.parse(`${isoDate(window.open)}T08:00:00-06:00`);
  void openMs;
  return {
    id: `${window.monday.year}-${String(window.monday.month).padStart(2, '0')}`,
    labelMonth: window.monday.month,
    labelYear: window.monday.year,
    firstMonday: isoDate(window.monday),
    openDate: isoDate(window.open),
    closeDate: isoDate(window.close),
    openLocal: chicagoIso(window.open, 8),
    closeLocal: chicagoIso(window.close, 16),
    timezone: 'America/Chicago',
    range: marketDates.formatRange(window.open, window.close),
    rangeWithYears: `${marketDates.formatRange(window.open, window.close)}${window.open.year === window.close.year ? `, ${window.open.year}` : ''}`,
    open: window.open,
    close: window.close,
    monday: window.monday
  };
}

function marketsForYear(year) {
  const list = [];
  for (let month = 1; month <= 12; month += 1) list.push(marketRecord(year, month));
  return list;
}

function activeMarket(now) {
  const window = marketDates.getActiveWindow(now);
  const openNow = now.getTime() >= window.openMs && now.getTime() <= window.closeMs;
  const range = marketDates.formatRange(window.open, window.close);
  const rangeWithYear = window.open.year === window.close.year
    ? `${range}, ${window.open.year}`
    : range;
  return {
    window,
    openNow,
    range,
    rangeWithYear,
    countdownTitle: openNow
      ? `This Market: ${rangeWithYear}`
      : `Next Market: ${rangeWithYear}`,
    datesText: `${openNow ? 'This market: ' : 'Next market: '}${rangeWithYear}. Gates open Thursday, ${marketDates.formatLong(window.open)} (America/Chicago). Later markets are the Thursday through Sunday before the first Monday of each month — never on Monday.`
  };
}

function eventJson(market) {
  return {
    '@type': 'Event',
    '@id': `${SITE}/#market-${market.id}`,
    name: `First Monday Trade Days — ${market.rangeWithYears}`,
    description: 'First Monday Trade Days in Canton, Texas, held Thursday through Sunday before the first Monday of the month. Never open on Monday. Admission is free.',
    startDate: market.openLocal,
    endDate: market.closeLocal,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    isAccessibleForFree: true,
    image: OG_IMAGE,
    url: `${SITE}/dates-first-monday`,
    location: { '@id': `${SITE}/#first-monday-trade-days` },
    organizer: { '@id': `${SITE}/#organization` },
    offers: {
      '@type': 'Offer',
      url: `${SITE}/`,
      price: 0,
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
      validFrom: `${market.openDate}T00:00:00${chicagoOffset(market.open, 0)}`
    }
  };
}

function homepageGraph(markets2027) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE}/#website`,
        url: `${SITE}/`,
        name: 'Visit First Monday',
        alternateName: ['First Monday Finder', 'Visit First Monday Canton Texas'],
        description: 'Trip-planning guide, market dates, vendor search, and map for First Monday Trade Days in Canton, Texas.',
        inLanguage: 'en-US',
        publisher: { '@id': `${SITE}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE}/map?search={search_term_string}`,
          'query-input': 'required name=search_term_string'
        }
      },
      {
        '@type': 'Organization',
        '@id': `${SITE}/#organization`,
        name: 'Visit First Monday',
        url: `${SITE}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE}/assets/vfm/3ddf6e709dd2be91167e8afb794025e9.png`
        },
        image: OG_IMAGE,
        sameAs: [
          'https://www.instagram.com/visitfirstmonday',
          'https://www.facebook.com/visitfirstmonday',
          'https://www.tiktok.com/@visitfirstmonday',
          'https://apps.apple.com/us/app/visit-first-monday/id6746057595',
          'https://play.google.com/store/apps/details?id=com.TnCzkYTWJRzX.natively'
        ]
      },
      {
        '@type': ['TouristAttraction', 'LocalBusiness'],
        '@id': `${SITE}/#first-monday-trade-days`,
        name: 'First Monday Trade Days',
        alternateName: ['First Monday Canton', 'Canton First Monday', 'Lewis First Monday'],
        description: 'The world\'s largest flea market, held in Canton, Texas, Thursday through Sunday before the first Monday of each month. Never open on Monday. Admission is free.',
        url: `${SITE}/`,
        image: OG_IMAGE,
        isAccessibleForFree: true,
        publicAccess: true,
        address: { '@type': 'PostalAddress', ...ADDRESS },
        geo: { '@type': 'GeoCoordinates', ...GEO },
        areaServed: { '@type': 'City', name: 'Canton, Texas' }
      },
      {
        '@type': 'WebPage',
        '@id': `${SITE}/#webpage`,
        url: `${SITE}/`,
        name: 'First Monday Trade Days in Canton, Texas',
        description: 'Plan your trip to First Monday Trade Days in Canton, Texas with market dates, the official map, vendor search tips, parking tips, and shopper guides.',
        isPartOf: { '@id': `${SITE}/#website` },
        about: { '@id': `${SITE}/#first-monday-trade-days` },
        primaryImageOfPage: { '@type': 'ImageObject', url: OG_IMAGE },
        dateModified: LASTMOD
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${SITE}/#breadcrumbs`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Visit First Monday', item: `${SITE}/` }
        ]
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE}/#faq`,
        mainEntity: FAQ.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a }
        }))
      },
      ...markets2027.map(eventJson)
    ]
  };
}

function replaceMarked(html, name, inner) {
  const start = `<!-- ${name} -->`;
  const end = `<!-- /${name} -->`;
  const re = new RegExp(`${start}[\\s\\S]*?${end}`);
  if (!re.test(html)) return html;
  return html.replace(re, `${start}${inner}${end}`);
}

function write(file, contents) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, contents);
}

function sitemapXml() {
  const urls = PUBLIC_PAGES.map((page) => `  <url>
    <loc>${SITE}${page.path === '/' ? '/' : page.path}</loc>
    <lastmod>${LASTMOD}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

function robotsTxt() {
  const agents = [
    '*',
    'Googlebot',
    'Bingbot',
    'GPTBot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'PerplexityBot',
    'ClaudeBot',
    'Claude-SearchBot',
    'Google-Extended',
    'Applebot'
  ];
  const blocks = agents.map((agent) => `User-agent: ${agent}\nAllow: /\nDisallow: /admin\nDisallow: /vendor-login\nDisallow: /vendors/\nDisallow: /platform\nDisallow: /analytics\nDisallow: /signup`).join('\n\n');
  return `${blocks}

Sitemap: ${SITE}/sitemap.xml
`;
}

function fairmapRobotsTxt() {
  return `User-agent: *
Allow: /
Disallow: /admin
Disallow: /platform
Disallow: /analytics
Disallow: /signup

Sitemap: https://thefairmap.com/sitemap.xml
`;
}

function llmsTxt(markets2027, active) {
  const dates = markets2027.map((m) => `- ${m.rangeWithYears} (Thursday ${m.openDate} through Sunday ${m.closeDate}; first Monday ${m.firstMonday})`).join('\n');
  return `# Visit First Monday

> Trip-planning guide for First Monday Trade Days, the large monthly market in Canton, Texas.

First Monday Trade Days is held Thursday through Sunday before the first Monday of each month. The market is never open on Monday. It runs rain or shine. Admission is free.

## Key facts

- Location: Canton, Texas. Lewis First Monday visitor address: 701 N Trade Days Blvd, Canton, TX 75103.
- Getting there: take I-20 Exit 527 / Highway 19 for the closest, cheapest $5 parking.
- Size: 450+ acres, 5,000+ vendors, up to 100,000 guests.
- Dogs: leashed, non-aggressive dogs allowed.
- Golf carts: not allowed. Scooters are available to rent. Wear good walking shoes.
- RV: over 200 RV full hook-ups.
- Map: free interactive map at ${SITE}/map with keyword search, restrooms, food, ATMs, and live location.
- Current or next market as of the latest site build: ${active.countdownTitle.replace(/^(This|Next) Market: /, '')}.

## 2027 market dates

The January 2027 market opens Thursday, December 31, 2026 and closes Sunday, January 3, 2027.

${dates}

## Key pages

- [Home](${SITE}/): overview, dates, FAQ, and trip planning
- [Market dates](${SITE}/dates-first-monday): Thursday–Sunday schedule
- [Shop](${SITE}/shop-at-first-monday): what to hunt for
- [Sell](${SITE}/sell-at-first-monday): vendor path
- [Stay](${SITE}/stay): lodging and RV
- [Parking](${SITE}/freeparking): Exit 527 and $5 Lewis-side lots
- [Lewis parking](${SITE}/lewis-first-monday-parking): Lewis $5 lots and address
- [Map](${SITE}/map): interactive vendor map
- [App download](${SITE}/app-download): First Monday Finder app
- [Story](${SITE}/the-story-of-first-monday): history of the market
- [Blog](${SITE}/blog): planning articles
- [Full summary](${SITE}/llms-full.txt)
`;
}

function llmsFullTxt(markets2027, active) {
  const faq = FAQ.map((item) => `### ${item.q}\n\n${item.a}`).join('\n\n');
  return `${llmsTxt(markets2027, active)}
## FAQ

${faq}

## Hours

Gates open Thursday at 8:00 a.m. America/Chicago. The grounds close Sunday at 4:00 p.m. America/Chicago. The market is never open on Monday.
`;
}

function datesListHtml(markets2027) {
  const items = markets2027.map((m) => `          <li><strong>${m.rangeWithYears}</strong> — Thursday ${marketDates.formatLong(m.open)} through Sunday ${marketDates.formatLong(m.close)}. First Monday is ${marketDates.formatLong(m.monday)}.</li>`).join('\n');
  return `
        <ol class="market-date-list">
${items}
        </ol>
`;
}

function apply() {
  const now = new Date();
  const markets2027 = marketsForYear(2027);
  const active = activeMarket(now);

  write(path.join(publicDir, 'data', 'vfm-2027-markets.json'), `${JSON.stringify({
    source: 'Thursday through Sunday before the first Monday of each month. Never on Monday. Gates open Thursday 8:00 and close Sunday 16:00 America/Chicago.',
    generatedFrom: 'public/vfm-market-dates.js',
    year: 2027,
    markets: markets2027.map((m) => ({
      id: m.id,
      firstMonday: m.firstMonday,
      openDate: m.openDate,
      closeDate: m.closeDate,
      range: m.rangeWithYears,
      timezone: m.timezone
    }))
  }, null, 2)}\n`);

  write(path.join(publicDir, 'vfm-robots.txt'), robotsTxt());
  write(path.join(publicDir, 'fairmap-robots.txt'), fairmapRobotsTxt());
  write(path.join(publicDir, 'vfm-sitemap.xml'), sitemapXml());
  write(path.join(publicDir, 'fairmap-sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://thefairmap.com/</loc>
    <lastmod>${LASTMOD}</lastmod>
  </url>
</urlset>
`);
  write(path.join(publicDir, 'llms.txt'), llmsTxt(markets2027, active));
  write(path.join(publicDir, 'llms-full.txt'), llmsFullTxt(markets2027, active));
  write(path.join(publicDir, 'vfm-llms.txt'), llmsTxt(markets2027, active));
  write(path.join(publicDir, 'vfm-llms-full.txt'), llmsFullTxt(markets2027, active));

  const homePath = path.join(publicDir, 'vfm-home.html');
  let home = fs.readFileSync(homePath, 'utf8');
  home = replaceMarked(home, 'VFM_COUNTDOWN_FALLBACK', active.countdownTitle);
  home = replaceMarked(
    home,
    'VFM_HOME_MARKET',
    `${active.openNow ? 'This market' : 'Next market'}: ${active.rangeWithYear}.`
  );
  home = replaceMarked(
    home,
    'VFM_JSONLD',
    `\n  <script type="application/ld+json">\n${JSON.stringify(homepageGraph(markets2027), null, 2)}\n  </script>\n  `
  );
  fs.writeFileSync(homePath, home);

  const datesPath = path.join(publicDir, 'dates-first-monday.html');
  let datesHtml = fs.readFileSync(datesPath, 'utf8');
  datesHtml = replaceMarked(datesHtml, 'VFM_UPCOMING_MARKET', active.datesText);
  datesHtml = replaceMarked(datesHtml, 'VFM_2027_DATES', datesListHtml(markets2027));
  fs.writeFileSync(datesPath, datesHtml);

  console.log('apply-vfm-seo: ok', {
    active: active.countdownTitle,
    markets: markets2027.length,
    pages: PUBLIC_PAGES.length
  });
}

if (require.main === module) apply();

module.exports = { apply, marketsForYear, activeMarket, FAQ, PUBLIC_PAGES };
