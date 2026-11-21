#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════
   BUILD-SEO — keeps every crawler-facing file in sync with
   data/insights.js (the single source of truth for articles).

   Run after publishing or editing an insight:
       node scripts/build-seo.mjs            # everything
       node scripts/build-seo.mjs --no-images  # skip OG image rendering

   What it writes
   ──────────────
   • insights/<id>.html   SEO <head> block (canonical, Open Graph,
                          Twitter, BlogPosting + Breadcrumb JSON-LD)
                          between <!-- seo:head:start/end -->
   • index.html           static article cards (crawlable without JS)
   • insights.html        static article cards + Blog JSON-LD
   • sitemap.xml          all public pages + published articles
   • llms.txt             "Insights" section between markers
   • llms-full.txt        full plain-text site + article content for AI agents
   • assets/og/*.png      1200×630 social preview images (needs Chrome)

   Optional fields per insight in data/insights.js:
     updated: 'YYYY-MM-DD'   → dateModified / sitemap lastmod
═══════════════════════════════════════════════════════════════ */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://lucagiacomelli.github.io/';
const AUTHOR = 'Luca Giacomelli';
const ROLE = 'AI Transformation Consultant & Architect';
const SKIP_IMAGES = process.argv.includes('--no-images');

const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const wr = (p, s) => {
  const full = path.join(ROOT, p);
  const before = fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : null;
  if (before === s) return;
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, s);
  console.log('  updated', p);
};

const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const unesc = (s = '') =>
  s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
   .replace(/&quot;/g, '"').replace(/&#39;|&#x27;|&rsquo;|&lsquo;/g, "'").replace(/&ldquo;|&rdquo;/g, '"')
   .replace(/&mdash;/g, '—').replace(/&ndash;/g, '–').replace(/&times;/g, '×').replace(/&euro;/g, '€')
   .replace(/&pound;/g, '£').replace(/&hellip;/g, '…').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n));

/** Replace the text between two markers (markers kept). */
function between(src, start, end, content, file) {
  const a = src.indexOf(start), b = src.indexOf(end);
  if (a < 0 || b < a) throw new Error(`Markers ${start} … ${end} not found in ${file}`);
  return src.slice(0, a + start.length) + content + src.slice(b);
}

/* ── Load data ─────────────────────────────────────────────────── */

const { INSIGHTS } = new Function(rd('data/insights.js') + '; return { INSIGHTS };')();
const render = new Function(
  rd('js/render-insights.js') + '; return { homepageCardHTML, listingCardHTML };'
)();
const published = INSIGHTS.map((i) => ({ ...i, isLocked: false }));

const absUrl = (rel) => SITE + rel.replace(/^\//, '');
const ogPath = (id) => `assets/og/${id}.png`;

function gitDate(file) {
  try {
    return execFileSync('git', ['log', '-1', '--format=%cs', '--', file], { cwd: ROOT }).toString().trim() || null;
  } catch { return null; }
}

/* ── 1. OG images (Chrome headless) ─────────────────────────────── */

function findChrome() {
  const c = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ].filter(Boolean);
  return c.find((p) => fs.existsSync(p));
}

function ogCardHTML({ eyebrow, title, footer }) {
  const size = title.length > 90 ? 52 : title.length > 60 ? 60 : 72;
  return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
  html,body{margin:0;width:1200px;height:630px;background:#fff;font-family:Inter,Helvetica,Arial,sans-serif;color:#111}
  .c{box-sizing:border-box;width:1200px;height:630px;padding:72px 80px;display:flex;flex-direction:column;justify-content:space-between;
     background:radial-gradient(900px 500px at 105% -10%,rgba(29,78,216,.14),transparent 60%),#fff;border-bottom:12px solid #1D4ED8}
  .e{font-size:22px;font-weight:500;letter-spacing:.12em;text-transform:uppercase;color:#1D4ED8}
  .t{font-size:${size}px;line-height:1.12;font-weight:600;letter-spacing:-.02em;max-width:1040px}
  .f{display:flex;justify-content:space-between;align-items:center;font-size:24px;color:#444}
  .f b{color:#111;font-weight:600}
</style></head><body><div class="c">
  <div class="e">${esc(eyebrow)}</div>
  <div class="t">${esc(title)}</div>
  <div class="f"><span><b>${AUTHOR}</b> · ${esc(ROLE)}</span><span>${esc(footer)}</span></div>
</div></body></html>`;
}

function renderOgImages() {
  if (SKIP_IMAGES) return;
  const chrome = findChrome();
  if (!chrome) { console.warn('  ! Chrome not found — skipping OG images (set CHROME_PATH)'); return; }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'og-'));
  const cards = [
    { id: 'home', eyebrow: 'AI Transformation · London', title: 'AI that shows up in the P&L. AI agents in production for companies and investors.', footer: 'lucagiacomelli.github.io' },
    { id: 'insights', eyebrow: 'Insights · AI × Business', title: 'AI news, translated into strategy and engineering reality.', footer: 'lucagiacomelli.github.io' },
    ...published.map((i) => ({ id: i.id, eyebrow: `Insight · ${i.tagLabel}`, title: i.title, footer: i.dateDisplay })),
  ];
  fs.mkdirSync(path.join(ROOT, 'assets/og'), { recursive: true });
  for (const card of cards) {
    const out = path.join(ROOT, ogPath(card.id));
    const html = path.join(tmp, card.id + '.html');
    const sig = JSON.stringify(card);
    const sigFile = path.join(ROOT, 'assets/og', `.${card.id}.sig`);
    if (fs.existsSync(out) && fs.existsSync(sigFile) && fs.readFileSync(sigFile, 'utf8') === sig) continue;
    fs.writeFileSync(html, ogCardHTML(card));
    execFileSync(chrome, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
      '--window-size=1200,630', '--virtual-time-budget=4000', `--screenshot=${out}`, 'file://' + html,
    ], { stdio: 'ignore' });
    fs.writeFileSync(sigFile, sig);
    console.log('  rendered', ogPath(card.id));
  }
  fs.rmSync(tmp, { recursive: true, force: true });
}

/* ── 2. Article <head> blocks ──────────────────────────────────── */

const STRIP_IN_HEAD = [
  /[ \t]*<!--\s*(Canonical|Open Graph|Twitter Card)\s*-->\n?/g,
  /[ \t]*<!--\s*<meta (property|name)="(og|twitter):[^>]*>\s*-->\n?/g,
  /[ \t]*<meta name="(author|robots)"[^>]*>\n?/g,
  /[ \t]*<link rel="canonical"[^>]*>\n?/g,
  /[ \t]*<meta property="(og|article):[^"]*"[^>]*>\n?/g,
  /[ \t]*<meta name="twitter:[^"]*"[^>]*>\n?/g,
];

function articleHead(i, desc, keywords) {
  const url = absUrl(i.url);
  const img = absUrl(ogPath(i.id));
  const modified = i.updated || i.date;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': url + '#article',
        headline: i.title.length > 110 ? i.title.slice(0, 107) + '…' : i.title,
        name: i.title,
        description: desc,
        image: [img],
        datePublished: i.date,
        dateModified: modified,
        inLanguage: 'en',
        articleSection: i.tagLabel,
        ...(keywords ? { keywords } : {}),
        isAccessibleForFree: true,
        url,
        mainEntityOfPage: url,
        author: { '@type': 'Person', '@id': SITE + '#person', name: AUTHOR, url: SITE, jobTitle: ROLE },
        publisher: { '@type': 'Person', '@id': SITE + '#person', name: AUTHOR, url: SITE },
        isPartOf: { '@type': 'Blog', '@id': SITE + 'insights.html#blog', name: 'Insights · AI × Business' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
          { '@type': 'ListItem', position: 2, name: 'Insights', item: SITE + 'insights.html' },
          { '@type': 'ListItem', position: 3, name: i.title, item: url },
        ],
      },
    ],
  };
  const t = esc(i.title), d = esc(desc);
  return `
  <meta name="author" content="${AUTHOR}" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="${url}" />
  <meta property="og:type" content="article" />
  <meta property="og:url" content="${url}" />
  <meta property="og:site_name" content="${AUTHOR}" />
  <meta property="og:locale" content="en_GB" />
  <meta property="og:title" content="${t}" />
  <meta property="og:description" content="${d}" />
  <meta property="og:image" content="${img}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${t}" />
  <meta property="article:published_time" content="${i.date}" />
  <meta property="article:modified_time" content="${modified}" />
  <meta property="article:author" content="${SITE}" />
  <meta property="article:section" content="${esc(i.tagLabel)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${t}" />
  <meta name="twitter:description" content="${d}" />
  <meta name="twitter:image" content="${img}" />
  <script type="application/ld+json">
${JSON.stringify(ld, null, 2).replace(/</g, '\\u003c')}
  </script>
  `;
}

function updateArticles() {
  const texts = [];
  for (const i of published) {
    const file = i.url;
    let html = rd(file);
    const headEnd = html.indexOf('</head>');
    let head = html.slice(0, headEnd);
    const rest = html.slice(headEnd);

    const desc = unesc((head.match(/<meta name="description" content="([^"]*)"/) || [])[1] || i.excerpt);
    const keywords = unesc((head.match(/<meta name="keywords" content="([^"]*)"/) || [])[1] || '');

    head = head.replace(/[ \t]*<!-- seo:head:start[^>]*-->[\s\S]*?<!-- seo:head:end -->\n?/g, '');
    for (const re of STRIP_IN_HEAD) head = head.replace(re, '');
    head = head.replace(/\n{3,}/g, '\n\n');

    const block = `  <!-- seo:head:start (generated by scripts/build-seo.mjs — do not edit) -->${articleHead(i, desc, keywords)}<!-- seo:head:end -->\n`;
    const anchor = head.match(/[ \t]*<meta name="description"[^>]*>\n/);
    if (!anchor) throw new Error(`No meta description in ${file}`);
    head = head.replace(anchor[0], anchor[0] + block);
    wr(file, head + rest);
    texts.push({ i, desc, body: articleText(html) });
  }
  return texts;
}

/* ── 3. HTML → plain text for llms-full.txt ────────────────────── */

function htmlToText(h) {
  return unesc(
    h.replace(/<(h[1-6])([^>]*)>([\s\S]*?)<\/\1>/gi, (_, t, a, c) => `<${t}${a}>${c.replace(/<br\s*\/?>/gi, ' ').replace(/\s+/g, ' ').trim()}</${t}>`)
     .replace(/<(script|style|svg|canvas|select|button|noscript|template)[\s\S]*?<\/\1>/gi, '')
     .replace(/<input[^>]*>/gi, '')
     .replace(/<h1[^>]*>/gi, '\n\n# ').replace(/<h2[^>]*>/gi, '\n\n## ').replace(/<h3[^>]*>/gi, '\n\n### ')
     .replace(/<h4[^>]*>/gi, '\n\n#### ').replace(/<\/h[1-6]>/gi, '\n')
     .replace(/<li[^>]*>/gi, '\n- ').replace(/<br\s*\/?>/gi, '\n')
     .replace(/<\/(p|div|section|blockquote|tr|ul|ol|table|header)>/gi, '\n')
     .replace(/<a [^>]*href="(https?:[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, u, t) => `${t} (${u})`)
     .replace(/<[^>]+>/g, '')
  ).replace(/[ \t]+/g, ' ').replace(/\n[ \t]+/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

function articleText(html) {
  const s = html.search(/<header class="article-header"/);
  let e = html.search(/<div class="article-footer-cta"/);
  if (e < 0) e = html.search(/<footer/);
  return htmlToText(html.slice(s < 0 ? 0 : s, e < 0 ? undefined : e))
    .replace(/^\s*# [^\n]*\n/, '') // drop H1 — title is printed separately
    // Interactive widgets flatten into stray numbers and labels: keep only
    // headings, list items and lines long enough to be real prose.
    .split('\n')
    .filter((l) => !l.trim() || /^(#|- )/.test(l) || l.trim().length >= 40 || /[.?!:"”]$/.test(l.trim()))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n');
}

/* ── 4. Static cards + listing JSON-LD ─────────────────────────── */

function updateListings() {
  const homeCards = published.slice(0, 3).map((i, n) => render.homepageCardHTML(i, n + 1)).join('');
  let index = rd('index.html');
  index = between(index, '<!-- seo:cards:start -->', '<!-- seo:cards:end -->', homeCards + '\n      ', 'index.html');

  // FAQPage JSON-LD mirrors the visible FAQ section, so the two never drift apart.
  const faqs = [...index.matchAll(/<details class="faq-item">\s*<summary>([\s\S]*?)<\/summary>\s*<div class="faq-answer">([\s\S]*?)<\/div>\s*<\/details>/g)]
    .map(([, q, a]) => ({
      '@type': 'Question',
      name: htmlToText(q).replace(/^#+ /, ''),
      acceptedAnswer: { '@type': 'Answer', text: htmlToText(a) },
    }));
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', '@id': SITE + '#faq', mainEntity: faqs };
  index = between(index, '<!-- seo:faq:start -->', '<!-- seo:faq:end -->',
    `\n  <script type="application/ld+json">\n${JSON.stringify(faqLd, null, 2).replace(/</g, '\\u003c')}\n  </script>\n  `, 'index.html');
  wr('index.html', index);

  const listCards = published.map(render.listingCardHTML).join('');
  let list = rd('insights.html');
  list = between(list, '<!-- seo:cards:start -->', '<!-- seo:cards:end -->', listCards + '\n    ', 'insights.html');
  list = list.replace(/(id="results-count">)[^<]*/, `$1${published.length} insights`);
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': SITE + 'insights.html#blog',
        url: SITE + 'insights.html',
        name: 'Insights · AI × Business',
        description: 'AI news translated into business strategy and engineering reality, by AI transformation consultant Luca Giacomelli.',
        inLanguage: 'en',
        author: { '@type': 'Person', '@id': SITE + '#person', name: AUTHOR, url: SITE },
        blogPost: published.map((i) => ({
          '@type': 'BlogPosting', '@id': absUrl(i.url) + '#article', headline: i.title,
          url: absUrl(i.url), datePublished: i.date, description: i.excerpt,
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
          { '@type': 'ListItem', position: 2, name: 'Insights', item: SITE + 'insights.html' },
        ],
      },
    ],
  };
  list = between(list, '<!-- seo:jsonld:start -->', '<!-- seo:jsonld:end -->',
    `\n  <script type="application/ld+json">\n${JSON.stringify(ld, null, 2).replace(/</g, '\\u003c')}\n  </script>\n  `, 'insights.html');
  wr('insights.html', list);
}

/* ── 5. sitemap.xml ────────────────────────────────────────────── */

function updateSitemap() {
  const newest = published.map((i) => i.updated || i.date).sort().pop();
  const maxDate = (...d) => d.filter(Boolean).sort().pop();
  const urls = [
    { loc: SITE, lastmod: maxDate(gitDate('index.html'), newest), freq: 'weekly', pri: '1.0', img: absUrl(ogPath('home')) },
    { loc: SITE + 'insights.html', lastmod: maxDate(gitDate('insights.html'), newest), freq: 'weekly', pri: '0.9', img: absUrl(ogPath('insights')) },
    ...published.map((i) => ({ loc: absUrl(i.url), lastmod: i.updated || i.date, freq: 'monthly', pri: '0.8', img: absUrl(ogPath(i.id)) })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Generated by scripts/build-seo.mjs — do not edit by hand -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map((u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.freq}</changefreq>
    <priority>${u.pri}</priority>
    <image:image><image:loc>${u.img}</image:loc></image:image>
  </url>`).join('\n')}
</urlset>
`;
  wr('sitemap.xml', xml);
}

/* ── 6. llms.txt + llms-full.txt ───────────────────────────────── */

function updateLlms(texts) {
  const list = published
    .map((i) => `- [${i.title}](${absUrl(i.url)}): ${i.excerpt} (${i.tagLabel}, ${i.dateDisplay})`)
    .join('\n');
  let llms = rd('llms.txt');
  llms = between(llms, '<!-- insights:start -->', '<!-- insights:end -->', `\n${list}\n`, 'llms.txt');
  wr('llms.txt', llms);

  const home = htmlToText(
    rd('index.html').replace(/[\s\S]*?<body[^>]*>/, '')
      .replace(/<nav[\s\S]*?<\/nav>/, '')
      .replace(/<div class="ticker-wrap">[\s\S]*?<\/div>\s*<\/div>/g, '')
      .replace(/<section id="insights"[\s\S]*?<\/section>/, '')
      .replace(/<div class="hero-ambient"[\s\S]*?<div class="hero-inner">/, '<div>')
      .replace(/<div class="scroll-hint">[\s\S]*?<\/span>\s*<\/div>/, '')
      .replace(/<footer[\s\S]*$/, '')
  );
  const full = `# ${AUTHOR} · ${ROLE} — full site content

> Complete plain-text version of ${SITE} for AI assistants and LLM-based search.
> Summary and index: ${SITE}llms.txt · Sitemap: ${SITE}sitemap.xml
> Generated from the site source; the HTML pages are canonical.

${llms.replace(/^# .*\n+(> .*\n+)?/, '').replace(/<!--.*?-->\n?/g, '').trim()}

---

# Homepage content (${SITE})

${home}

---

# Articles

${texts.map(({ i, desc, body }) => `## ${i.title}

URL: ${absUrl(i.url)}
Author: ${AUTHOR}
Published: ${i.date} · Section: ${i.tagLabel} · ${i.readTime}
Summary: ${desc}

${body.replace(/^(#{1,3}) /gm, '#$1 ')}
`).join('\n---\n\n')}`;
  wr('llms-full.txt', full.replace(/\n{3,}/g, '\n\n') + '\n');
}

/* ── Run ──────────────────────────────────────────────────────── */

console.log('build-seo: ' + published.length + ' published insights');
renderOgImages();
const texts = updateArticles();
updateListings();
updateSitemap();
updateLlms(texts);
console.log('done.');
