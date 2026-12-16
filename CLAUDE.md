# CLAUDE.md – Sippurim site

## Project Overview
Static site at **sippurim.com** serving two distinct purposes from one domain:

1. **Personal practice** – the homepage (`index.html`): Roman Shushin builds AI on ERP data. First person, light, diagram-led. Six project cards, each opening a window with an animated mockup. **SupplySignal** (supplysignal.app, separate codebase) is one of the six cards, not a feature section.
2. **Sippurim Bot product zone** – `Sippurim.html` (Russian-language overview), `Pricing.html`, `Refund.html`, `Privacy.html`, `Terms.html`. This is the original product the domain was registered for: a Telegram bot teaching Hebrew through 350 Israeli songs with parallel texts and a built-in dictionary. €10 one-time payment, lifetime access.

No build step. HTML, CSS and plain ES modules, plus a little JS in `Pricing.html` for Paddle. Edit-and-push.

- Repo: `github.com/rshushin/sippurim` (`rshushin` is the personal GH account – switch via `gh auth status` before pushing; user also has a `romansdata` work account that will fail with "Repository not found" if active).
- Hosting: GitHub Pages, auto-deploy on push to `main`. Custom domain via `CNAME` (sippurim.com). Live in 30–90s after push.

## Two zones (load-bearing distinction)

Keep these separate. They have different audiences, different copy register, and different compliance constraints:

- **Home page** – `index.html`, `assets/css/home.css`, `assets/js/home.js`, `assets/js/mockups/`, `share/`. English. It mentions the bot only as a small footer link to `Sippurim.html`. **Keep that link**: it is how Paddle reviewers find the legal pages.
- **Bot zone** – `Sippurim.html` + the four legal pages. Bilingual EN/RU. All copy refers to the bot product. Cross-linked via the pill-shaped `doc-nav` at the top of each page (Overview / Pricing / Refund / Privacy / Terms).

Don't bundle both zones in one PR unless the change is purely shared infra.

## Paddle billing (load-bearing – do not break)

The domain was approved by Paddle for the Sippurim Bot product. Live payments flow through `Pricing.html`:

- **Live client token** in the page's inline `<script>`: `live_4120ba8cd45f29fefee63668e39`. Production environment, not sandbox. This is the **client-side** token (like a Stripe publishable key) – designed to be public and already served to every visitor's browser. It can only open a checkout overlay for a `transactionId` minted server-side; it cannot create transactions, read customer data, or move money. The Paddle **API key** (`pdl_live_*` format) lives on the bot's backend, not in this repo, and must never be committed here.
- **Deep-link flow**: the Telegram bot redirects buyers to `Pricing.html?_ptxn=<transaction_id>`. The script reads `_ptxn`, opens `Paddle.Checkout.open({ transactionId })`, and on completion redirects back to `t.me/Sippurim_Bot?start=payment_success`.
- **Fallback**: visitors without `_ptxn` clicking `#buy-now` are bounced to `t.me/Sippurim_Bot?start=pay` so the bot can mint a transaction.

**Things that will break payments – never change without coordinating with the bot codebase**:
- Renaming `Pricing.html` (the bot deep-links to that exact path)
- Changing the Paddle token or environment
- Renaming or removing the `id="buy-now"` element
- Changing the `_ptxn` URL parameter name
- Pointing the success callback at a different URL than `t.me/Sippurim_Bot?start=payment_success`

**For Paddle compliance**: keep `Pricing.html`, `Refund.html`, `Privacy.html`, `Terms.html` live at their current URLs with accurate, bilingual content. They must remain discoverable from somewhere on the site – currently via the homepage footer link "Hebrew learning bot" → `Sippurim.html` → `doc-nav`. Paddle reserves the right to spot-check; if they re-review the domain and can't find the legal pages, the merchant account is at risk.

## Home page

- **Tokens** are the custom properties at the top of `home.css`: navy text, cobalt accent `#2754c5`, button `#1e40af`, Manrope headings, DM Sans body, IBM Plex Mono labels, Assistant for Hebrew. Fonts are self-hosted in `assets/fonts/`.
- **Headings** are two lines; the second goes in `<em>` and takes the accent.
- **Voice**: first person singular, plain sentences under 20 words, headings under 8 words, no superlatives. Don't use: transform, revolutionize, cutting-edge, state-of-the-art, seamless, unlock, leverage, AI-powered solutions, end-to-end, 10x, game-changing, synergy, best-in-class, "use cases", "efficiency gains". Claude appears only as one of the models used; no wording that suggests a partnership.
- **Booking**: set `BOOKING_URL` at the top of `home.js` and every booking button uses it. Until then they open an email to info@sippurim.com.
- **Analytics**: `track()` in `home.js` sends events to Plausible if its script is on the page. The script is not installed.
- **Motion**: "Pause motion" in the footer adds `html.calm`, which turns every animation off. `prefers-reduced-motion` does the same.

### Project mockups

`assets/js/mockups/player.js` plays a project file; `timeline.js` is the animation engine. Every visual is a function of time, so any frame can be shown on its own. Styles are in `assets/css/mockups.css`. All of it loads only when a project opens.

To add a project:
1. Write `assets/js/mockups/<id>.js` (copy an existing one: texts, scenes with captions, `build`). It is drawn at 560x400, and at 340x460 on phones (`narrow`).
2. Add the id to `PROJECTS` in `home.js` and a card to `index.html` linking to `#project-<id>`.
3. Save a still of the last frame as `images/stills/<id>.webp` (840x600) and a preview image as `images/og/<id>.png` (1200x630).
4. Copy a file in `share/` and change its texts. `sippurim.com/share/<id>.html` is the link to paste in LinkedIn or a message: it shows the project's own preview image and then opens the project. Plain `/#project-<id>` links also work, but always show the general preview.

Never put client names, logos, real part numbers, prices or screenshots in a mockup, card or commit.

## Bot pages

One stylesheet: **`assets/css/site.css`**, used by the five bot pages only. Dark monochrome, IBM Plex Sans / Space Grotesk / Inter from Google Fonts, pill buttons, `doc-nav` tabs, one breakpoint at 900px. No per-page inline styles.

## File map

```
.
├── index.html              # Home page
├── share/                  # One page per project, for link previews
├── Sippurim.html           # Bot overview, Russian content
├── Pricing.html            # Bot pricing + live Paddle checkout
├── Refund.html, Privacy.html, Terms.html   # Bot legal pages, bilingual
├── CNAME                   # sippurim.com → GitHub Pages
├── _config.yml             # Keeps CLAUDE.md off the public site
├── assets/
│   ├── css/home.css, mockups.css   # Home page
│   ├── css/site.css                # Bot pages
│   ├── js/home.js, mockups/        # Home page
│   └── fonts/                      # Self-hosted fonts (all SIL Open Font License)
└── images/
    ├── mark.svg            # Logo for the home page (original green)
    ├── roman.webp          # Photo in About
    ├── stills/, og/        # Project stills and preview images
    └── logo.png            # Logo for the bot pages
```

**Legacy files** (`assets/css/main.css`, the jQuery files in `assets/js/`, `assets/sass/`, `assets/webfonts/`, `images/banner.jpg`, `images/pic*.jpg`, `images/supplysignal-*.png`) are not referenced by any current page. Kept on disk in case external links or search-engine cached pages still reference them. Safe to remove if disk space ever matters, but no upside today.

## Contact address

**`info@sippurim.com`** is the only address on the site: booking emails and footer on the home page, the header button on the bot pages, and bot support, refunds and data deletion in `Refund.html` and `Privacy.html`. **Paddle and bot customers expect this address** – don't change it without updating the policy text. No personal Gmail address anywhere.

## Conventions

- **Russian content lives in `Sippurim.html`**. Marketing copy for the bot is RU only (preserves the original product positioning Paddle approved). Legal pages are bilingual EN above, `<hr>`, RU below – both must say the same thing.
- **Brand name "Sippurim"** is overloaded: it's both the umbrella brand and the bot product. Context disambiguates. The header brand text always links to `index.html`; the bot is "Sippurim Bot" or "Sippurim – Hebrew Learning Hub" when disambiguation is needed.
- **Homepage anchor links from subpages**: bot pages link back to homepage sections via `index.html#work`, `index.html#about`, `index.html#contact` – keep those IDs on the homepage sections (`#work` is Projects, `#contact` is the closing call to action).

## Deployment

```bash
git add <changed files>
git commit -m "..."
git push origin main
```

GitHub Pages redeploys automatically. Hard refresh (`Ctrl+Shift+R`) to bypass browser cache after a push. Font CDN (Google Fonts) caches aggressively across sessions; new font additions show up immediately for first-time visitors but take a few minutes for return visitors.

**Pre-push check**: `gh auth status` should show `rshushin` as Active. If `romansdata` is active, switch with `gh auth switch --user rshushin` – wrong account fails with "Repository not found" and the message doesn't make the cause obvious.

## Constraints

- No cookie banner and no newsletter. Analytics, if added, must be cookie-free.
- Client projects are described anonymously. Client company names must not appear in any committed file, including this one. This repository is public.
