# Luca Giacomelli Website

Simple static website (HTML/CSS/JS).

## Run locally

From the project root:

```bash
cd /Users/lucagiacomelli/Code/consulting
python3 -m http.server 8080
```

Then open:

- http://localhost:8080/

## Stop the server

Press `Ctrl + C` in the terminal.

## SEO and AI discoverability

After adding or editing an insight (or changing the homepage FAQ), run:

```bash
node scripts/build-seo.mjs              # add --no-images to skip social images
```

It reads `data/insights.js` and regenerates, between `seo:*` markers:

- article `<head>` tags: canonical, Open Graph, Twitter, BlogPosting JSON-LD
- static article cards in `index.html` and `insights.html` (crawlable without JS)
- `FAQPage` JSON-LD from the visible FAQ section
- `sitemap.xml`, the article list in `llms.txt`, and `llms-full.txt`
- 1200×630 social images in `assets/og/` (needs Google Chrome)

Running it twice in a row changes nothing (it's idempotent). Articles commented out of `data/insights.js` are left out of the sitemap and llms files.
