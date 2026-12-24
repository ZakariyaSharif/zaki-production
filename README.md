# Zaki Production: website

A fast, single-page site for wedding and event photography and videography in Ghent. It's plain HTML, CSS and JS with no build step and no framework. Open `index.html` in a browser to preview. To publish, upload the folder to any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages, or a regular web host).

```
index.html              ← page structure & English text
privacy.html            ← GDPR privacy policy (template, review it)
assets/js/config.js     ← ★ contact, prices, form, videos, analytics IDs, business info
assets/js/i18n.js       ← Dutch + Somali translations
assets/js/main.js       ← behaviour (no need to edit)
assets/css/styles.css   ← design; brand colours/fonts at the top (:root)
assets/img/             ← logos, favicon, OG image, placeholders/
assets/video/           ← put hero.mp4 / hero.webm here
```

## Before going live: checklist

| What | Where | Notes |
|---|---|---|
| **Prices** | `config.js` → `prices` | The current numbers are **examples only**. Also update the fallback text inside `data-price` spans in `index.html` for no-JS/SEO. |
| **What's included** | `index.html` → `#services` + `i18n.js` (`services.*`) | Edit the English in HTML and the NL/SO in `i18n.js`. |
| **Form email** | `config.js` → `formEndpoint` | Uses FormSubmit → `zakiproduction10@gmail.com`. The form posts in the browser (not AJAX) so confirmation and captcha can complete. **The first submission sends an activation email to that inbox. Click Activate Form once**, otherwise later requests are not delivered. After a successful send, FormSubmit returns the visitor to `?sent=1#contact`. |
| **WhatsApp / email** | `config.js` | `whatsappNumber` must be digits only: `32456541151`. |
| **Company no. / VAT** | `config.js` → `business` + `privacy.html` | Your KBO/BCE number. |
| **Domain** | `index.html` `<head>` (canonical, og:url, og:image, JSON-LD), `robots.txt`, `sitemap.xml` | Currently `https://zakariyasharif.github.io/zaki-production/`. When you get your own domain, find & replace it everywhere. |
| **Google Analytics** | `config.js` → `googleAnalyticsId` | `G-XXXXXXXXXX`. Loads **only after cookie consent**. |
| **Meta Pixel** | `config.js` → `metaPixelId` | Loads only after marketing consent. Leads are tracked as `Lead`. |
| **Testimonials** | `index.html` `#testimonials` + `i18n.js` (`reviews.*`) | Replace with real reviews. |
| **About story** | `index.html` `#about` + `i18n.js` (`about.*`) | |
| **FAQ answers** | `index.html` `#faq` + `i18n.js` (`faq.*`) | Check deposit %, travel radius and delivery times match your contract. |
| **Somali text** | `i18n.js` → `so` | Machine-assisted. Please review. |

## Swapping images

Every placeholder is in `assets/img/placeholders/` and labelled "REPLACE". For each one:

1. Export your photo as **JPG or WebP**, about **1600px** on the long edge, **under 300 KB** (use squoosh.app).
2. Put it in `assets/img/` (for example `assets/img/wedding-graslei.webp`).
3. In `index.html`, change **both** `src="…"` and `data-full="…"` (the lightbox version, which can be larger, e.g. 2400px).
4. Update `width`/`height` to your image's real size (this prevents layout jumps) and write a descriptive `alt`.

| Placeholder | Used for |
|---|---|
| `wedding-0X.svg`, `event-0X.svg` | Portfolio grid (`data-cat="wedding"` or `"event"` sets the filter) |
| `video-0X.svg` | Highlight-reel thumbnails |
| `portrait-zaki.svg` | About section |
| `insta-0X.svg` | Instagram grid (see below) |
| `hero-poster.svg` | Hero still, shown before or instead of the video |

To add a portfolio item, copy an existing `<li class="m-item">…</li>` block.

## Hero video

Save a **10–15 s loop**, 1080p, **no audio**, ideally **under 4 MB**, as:
- `assets/video/hero.mp4` (H.264) and optionally `assets/video/hero.webm`

Compress with HandBrake (Web Optimized, RF 26–28) or:
```bash
ffmpeg -i input.mov -an -vf "scale=1920:-2" -c:v libx264 -crf 28 -preset slow -movflags +faststart hero.mp4
```
Also replace `hero-poster.svg` with a JPG still from the video. The video starts loading only after the page has loaded, and is skipped on data-saver or 2G connections and for visitors who prefer reduced motion.

## Highlight reels (portfolio "Videos")

In `config.js` → `videos`, paste the YouTube or Vimeo ID:
```js
"video-01": { type: "youtube", id: "dQw4w9WgXcQ" },   // youtube.com/watch?v=THIS
"video-03": { type: "vimeo",   id: "123456789" },     // vimeo.com/THIS
"video-02": { type: "file",    id: "assets/video/aftermovie.mp4" }
```
Nothing loads from YouTube or Vimeo until someone clicks play, which keeps the page fast and privacy-friendly.

## Live Instagram feed

Instagram requires a third-party widget for a live feed. The simplest free option is **behold.so**:
1. Connect `@zakiproduction` at behold.so and create a feed.
2. Paste their embed code inside `<div id="insta-live"></div>` in `index.html`.
3. Delete the static `<ul class="insta-grid">` below it.

## Languages

- The English text lives in `index.html`. Dutch (`nl`) and Somali (`so`) are in `assets/js/i18n.js`, matched by `data-i18n="key"`.
- The chosen language is remembered. First visits auto-detect Dutch or Somali from the browser, and `?lang=nl` forces one.
- To add text: put `data-i18n="my.key"` on the element and add `"my.key": "…"` to `nl` and `so`.

## Colours & fonts

At the top of `styles.css`:
```css
--bg: #0B0B0C;  --text: #F3EDE4;  --gold: #C9A96E;
--serif: "Cormorant Garamond"…;  --sans: "Inter"…;
```
To switch to Playfair Display, change the Google Fonts `<link>` in `index.html` and `--serif`.

## Logo

- `assets/img/logo-zp-light.svg`: for dark backgrounds (used on the site)
- `assets/img/logo-zp-dark.svg`: for light backgrounds (print, invoices)
- `assets/img/favicon.svg`, `apple-touch-icon.png`, `og-image.jpg` (1200×630 social preview)

If you have a designed ZP logo file, replace these SVGs and keep the same file names.

## What's built in

- **Performance**: no frameworks (~25 KB JS+CSS total), lazy-loaded images, deferred video, `width`/`height` on every image, and fonts with `display=swap`.
- **SEO**: title, meta description, canonical, hreflang, Open Graph and Twitter cards, `LocalBusiness` JSON-LD, sitemap, robots, and alt text on every image.
- **Accessibility**: skip link, full keyboard navigation (menu, filters, lightbox with focus trap and arrow keys, carousel, FAQ via native `<details>`), visible focus rings, `prefers-reduced-motion`, and AA+ contrast (body text 17:1, muted text 8.6:1, gold 9:1).
- **GDPR**: the cookie banner offers Accept / Reject / Customise, nothing is tracked before consent, consent is re-asked after 6 months, a "Cookie settings" link sits in the footer, the form has a consent checkbox, and there's a privacy policy page.
- **Conversion**: a "Request a quote" button in every section, a sticky "Book now" button, a floating WhatsApp button with a pre-filled message, and package buttons that pre-fill the form. Form submits, WhatsApp clicks and email clicks are tracked as GA4 `generate_lead` / Pixel `Lead` events.
