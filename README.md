# pos-website

The marketing site. Plain HTML and CSS — no build step.

- `index.html` — the home page.
- `guide.html` — the walkthrough: every screen, step by step, with pictures.
- `i18n.js` — the English / தமிழ் switch and all the Tamil text. English lives in the HTML; each
  translatable element has `data-t="key"` and its Tamil is under that key in `i18n.js`. A missing
  key just stays in English. `?lang=ta` opens a page in Tamil (handy for WhatsApp links).
- `img/` — screenshots from two demo shops, in the light theme.

## Before going live

- **Product name** — "Kanakku" is a placeholder. Find and replace it in `index.html`, `guide.html` and `i18n.js`.
- **WhatsApp number** — replace `91XXXXXXXXXX` (country code + number, no `+` or spaces) in `index.html` and `guide.html`.
- **Tamil** — have a native speaker read the Tamil in `i18n.js` once.

## Retaking the screenshots

They come from the POS repo's `scripts/site-shots.mjs`, which sets up two demo shops (a grocery,
and RJS Traders with a dummy address and phone numbers), fills them with a week of trade and
captures every screen with headless Edge. The steps are at the top of that file. Point `--out` at
this repo's `img/` folder; the file names stay the same, so the pages need no change.

## Deploy on Cloudflare Pages

Workers & Pages → Create → Pages → Connect to Git → pick this repo.

- Framework preset: **None**
- Build command: *(leave empty)*
- Build output directory: `/`

Every push to `main` redeploys. Add the `.in` domain under Custom domains.

## Preview locally

```
python -m http.server 5500
```

Then open http://localhost:5500 (or http://localhost:5500/guide.html?lang=ta).
