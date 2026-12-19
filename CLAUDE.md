# CLAUDE.md – Sippurim site

## Project Overview
Static site at **sippurim.com** serving two distinct purposes from one domain:

1. **Personal practice** – the homepage (`index.html`): Roman Shushin builds AI apps and agents for small and medium businesses, on the data in their ERP. First person, light, diagram-led. Four project cards open a window with an animated mockup; `projects/` lists all eight, including the bot. **SupplySignal** (supplysignal.app, separate codebase) is one of them. It is listed on `projects/` only, not on the home page.
2. **Sippurim Bot product zone** – `Sippurim.html` (Russian-language overview), `Pricing.html`, `Refund.html`, `Privacy.html`, `Terms.html`. This is the original product the domain was registered for: a Telegram bot teaching Hebrew through 350 Israeli songs with parallel texts and a built-in dictionary. €10 one-time payment, lifetime access.

No build step. HTML, CSS and plain ES modules. Edit-and-push.

- Repo: `github.com/rshushin/sippurim` (`rshushin` is the personal GH account – switch via `gh auth status` before pushing; user also has a `romansdata` work account that will fail with "Repository not found" if active).
- Hosting: GitHub Pages, auto-deploy on push to `main`. Custom domain via `CNAME` (sippurim.com). Live in 30–90s after push.

## Two zones (load-bearing distinction)

Keep these separate. They have different audiences, different copy register, and different compliance constraints:

- **Home page** – `index.html`, `assets/css/home.css`, `assets/js/home.js`, `assets/js/mockups/`, `projects/`. English. The bot is the last card on `projects/` and links straight to `Sippurim.html`. **Keep that card, the "See other projects" button and the Privacy link in the footer**: they are the only ways from the home page to the bot's legal pages.
- **Bot zone** – `Sippurim.html` + the four legal pages. Bilingual EN/RU. All copy refers to the bot product. Cross-linked via the pill-shaped `doc-nav` at the top of each page (Overview / Pricing / Refund / Privacy / Terms).

Don't bundle both zones in one PR unless the change is purely shared infra.

## Buying the bot

The site has no checkout. `#buy-now` on `Pricing.html` opens `t.me/Sippurim_Bot?start=pay`, and the bot takes the payment.

Until 2026-12-16 `Pricing.html` also ran a Paddle checkout for links of the form `Pricing.html?_ptxn=<transaction_id>`. It was removed at the owner's request, together with the Paddle mentions in `Privacy.html`. Such a link now shows only the price page, so the bot must not send buyers there. The bot's code is in a separate codebase.

- Don't rename `Pricing.html`: the bot and old messages link to it.
- Keep `Pricing.html`, `Refund.html`, `Privacy.html` and `Terms.html` live at their current URLs with accurate, bilingual content. Buyers must be able to find them: "See other projects" → Sippurim Bot card → `Sippurim.html` → `doc-nav`, or Privacy in the footer → `doc-nav`.
- The payment providers named in `Privacy.html` must match what the bot really uses.
- Never commit payment API keys.

## Home page

- **Tokens** are the custom properties at the top of `home.css`: navy text, cobalt accent `#2754c5`, button `#1e40af`, Manrope headings, DM Sans body, IBM Plex Mono labels, Assistant for Hebrew. Fonts are self-hosted in `assets/fonts/`.
- **Logo** (19 December 2026): the word "sippurim" with a green s (`#79aa10`) that carries a tick. `images/logo.svg` has navy letters for light pages, `images/logo-light.svg` white ones for the bot pages. The letters are outlines of Space Grotesk, so the files need no font. The empty space under the word is on purpose: it keeps the small letters in line with the menu. It stands alone, with no mark or slogan next to it, 48px high in a 72px header and a little smaller on narrow phones. The favicon is the green s alone: `favicon.svg` for all pages, `favicon.ico` and `favicon.png` made from it for old browsers and old addresses.
- **Headings** are one short line, or two lines with the second in `<em>`, which takes the accent. No full stop at the end.
- **Voice**: first person singular, plain sentences under 20 words, headings under 8 words, no superlatives. Don't use: transform, revolutionize, cutting-edge, state-of-the-art, seamless, unlock, leverage, AI-powered solutions, end-to-end, 10x, game-changing, synergy, best-in-class, "use cases", "efficiency gains". Claude appears only as one of the models used; no wording that suggests a partnership. These rules are for text you write. The owner's own wording stands even where it breaks them ("AI-based solutions" in the intro, the label "Typical AI solution for legacy business", the long first sentence in About), so don't correct it.
- **Method** (from the original spec, after Anthropic's announcement of its enterprise services company, never copied from it): show a real scene instead of a claim, treat the client's staff as the experts, name real tasks, say what happens after launch. The scene with the planner and the sales engineer in `#how` carries this, so keep it when shortening the page.
- **Results** come from the owner only, and an estimate is called an estimate. Each is in the project file twice: in `changed` and as `result: [bold part, rest]`. The card in `index.html` repeats it, and `tools/project-pages.mjs` stops if they differ.
- **Order** (from an outside audit, 17 December 2026): top section with one button, four projects ("My past projects"), main offer, reviews, About with the three steps (`#how`), systems, data and questions, contact. The menu has only Projects, About and Book a call. On phones the main offer is a small card. The owner approved the four cards and their order on 19 December 2026: Configuration AI assistant, Product knowledge assistant, Priority ERP to data warehouse, Construction supervision reporter.
- **Booking**: every booking button links to the owner's Cal.com page (30 minutes). The link is in `index.html` three times (`data-book`), and the project pages copy it. There is no email address on the home and project pages, because spam robots read them. The bot's legal pages keep it, since buyers need it.
- **Reviews** (`#reviews`, between the main offer and About): real ones only, word for word, from the owner's Upwork profile, which is linked under them and in the `sameAs` of the page data. The owner's LinkedIn profile (`https://www.linkedin.com/in/roman-shushin`) is in the footer of the home page and project pages and in the same `sameAs`. A review may be shortened to sentences that follow each other, never reworded. No client names without the client's permission, no job titles that name a client, no prices. No review markup for search engines: Google doesn't accept it for reviews about yourself on your own site.
- **Analytics**: Google Analytics, measurement ID `G-PNE84EDLBW`. The same block is in the head of every page except `share/` and the forwarding pages in `projects/`; the project pages get it from `index.html` through the script, the others by hand, so change it in all of them. It sends nothing from a local preview or from the demo inside the home page, allows no advertising use, and sets no analytics cookies in the EEA, the UK and Switzerland. `track()` in `home.js` sends the events `booking_click`, `whatsapp_click`, `demo_open`, `project_open` and `mockup_watched`. Google's terms require the notice in `Privacy.html` (English and Russian) and the link to it in the home footer, so keep both as long as the tag is there.
- **Motion**: whatever starts by itself ends within five seconds. Longer motion would need a pause button again (WCAG 2.2.2). `prefers-reduced-motion` turns everything off.

### Hero drawing

From the bottom: "Your ERP" (logos of SAP, NetSuite, Priority, Odoo, Salesforce), "Checks and approvals" (rows of dots), "How the work really runs" (eight line drawings around the AI, the late supplier in red), and tiles in the air with what the team gets: dashboard, report, answer, draft. Thin lines tie each tile to the place it comes from. `tools/hero-stack.py` draws it all into `index.html` between the `stack` markers, so change the script and run it again instead of editing the SVG. The two callouts beside it are plain HTML in the same block; on phones they show only their first line. Styles are `.stack`, `.note` and `.iso` in `home.css`. The style (fine lines, objects on layers, floating tiles) was inspired by a diagram the owner liked; the drawing itself is our own. `images/og/home.png` shows the same drawing next to the headline, so take it again after a change to either (`node tools/pictures.mjs home`), and change `og:title` with the headline.

The logos are in `images/logos/` and belong to their owners. They show which systems the practice works with, not a partnership; the footer says so for all company and product names and logos. Keep that line as long as the logos are there. The "Systems I work with" strip uses the same folder; Google Cloud and Azure are an icon with the name as text. The career line in About shows the logos of the owner's former employers (Comverse, Alcatel-Lucent, Nokia, Qognify, PwC) from the same folder, with the company name as the alt text, and the site's own logo.

### Main offer

The section after Projects (`#offer`), labelled "Typical AI solution for legacy business" on the page, shows `demo/dashboard.html`: a self-contained mockup with a 32-second intro film. It plays inside the page on wide screens and opens as its own page on phones. It always uses the light theme. All its data is invented. The eight sources are of eight different kinds on purpose: accounting CSV, Slack (North), SMS (West), Excel (Central), scanned PDF (East), email, WhatsApp photos, bank PDF. Their names are the `SHEET`, `ACC`, `MAIL` and `CHAT` constants, and each kind has its own quirks in the data. The cover images are `images/stills/dashboard.webp` (1680x1050) and `dashboard-phone.webp` (720x1200), taken from the film at 20.8 seconds (`node tools/pictures.mjs offer`).

### Project mockups

`assets/js/mockups/player.js` plays a project file; `timeline.js` is the animation engine. Every visual is a function of time, so any frame can be shown on its own. Styles are in `assets/css/mockups.css`. All of it loads only when a project opens.

To add a project:
1. Write `assets/js/mockups/<id>.js` (copy an existing one: texts, scenes with captions, `build`). It is drawn at 560x400, and at 340x460 on phones (`narrow`).
2. Add the id and the file name to `PROJECTS` in `home.js`. Add a card to `index.html` with `href="projects/<file>.html" data-project="<id>"` only if the owner wants it there instead of one of the four.
3. Add a line to `PAGES` in `tools/project-pages.mjs` (file name, page title, description, the card's sentence) and run `node tools/project-pages.mjs`. The order of `PAGES` is the order on `projects/`.
4. Run `node tools/pictures.mjs project <id>`. It saves the still (`images/stills/<id>.webp`, 840x600) and the preview image (`images/og/<id>.png`, 1200x630), with the texts from the project's page. The still is the end of the last scene; for another one, add the project to `STILL_SCENE` in the script. Look at both pictures, and take them again when the animation, title or card sentence changes.

To rename a project's page, change the file name in `PAGES`, in `PROJECTS` and in the card, and add the old name to `MOVED` in `tools/project-pages.mjs`. The script then writes a small `noindex` page at the old address that forwards to the new one. Never just delete an address that was live. If the title changes too, update `share/<id>.html` by hand, if the project has one.

**Project pages** (`projects/*.html`, with `projects/index.html` listing all of them) are written by that script from the same texts as the pop-ups, so don't edit them by hand. Run it again after changing a project's texts or the home page's header, closing section or footer. It also writes `sitemap.xml`. On the home page a click on a card opens the animation; search engines, new tabs and "Open as a page" get the page. The page is the link to paste in LinkedIn or a message, because it carries the project's own preview image. `share/*.html` are the older links for that. They still open the animation; add no new ones.

**Configuration AI assistant** (`cpq.js`) is generic at the owner's request. Keep the label "Manufacturing · SAP", the plain products ("Unit B", modules) and the short stack. Don't add the industry, the kind of machine or more technical detail. Be as careful with the other projects: an industry plus product details can point to a client.

**Content factory** (`content.js`) follows the real system: Notion is the editorial calendar and control panel, the team approves by setting a post's status to Ready or Regenerate, and an n8n workflow publishes the ready posts every morning. The last scene copies the shape of that workflow. Headlines, scores and dates are invented.

**Construction reporter** (`construction.js`) is redrawn from screens of the real Hebrew product, in other colours (dark green, teal, amber) so it does not copy them. Projects, numbers, works and photos are invented, and the app's top bar says so (נתונים בדויים). Its still is the end of the first scene, the dashboard, not the last frame. The interface stays in Hebrew, right to left, because the real one is.

**SupplySignal** (`supplysignal.js`) is the one project shown with real screens, because it is Roman's own product. They come from the public demo at supplysignal.app, which holds sample data, never from a signed-in account. A camera moves over them. To retake them, open the demo at 1400x1000 and two pixels per point, choose Satellite, APAC and the "All" threats. Save the whole screen as `images/supplysignal/map.webp`, open the typhoon for `event.webp` (the area 1040,198 to 1400,948) and click Foxconn for `supplier.webp` (0,44 to 680,948). Keep the DEMO label and the map credit in view. `real: true` in the file changes the wording on its page.

Never put client names, logos, real part numbers, prices or client screenshots in a mockup, card or commit.

### Search engines and AI assistants

- Text must be in the HTML, not only in a script. That is why the project pages exist.
- Page titles say what is done and on which system ("AI for SAP, NetSuite and Priority ERP"), under 60 characters. Descriptions stay under 160.
- Don't make extra pages for variations of the same search. Google treats that as spam. Add a page only for a real project or a real subject.
- No `llms.txt` and no FAQ markup: Google ignores the first and stopped showing FAQ results in May 2026 (its "Optimizing your website for generative AI features" guide says so). The visible questions stay because people read them.
- `demo/dashboard.html`, `share/` and the forwarding pages in `projects/` are `noindex` on purpose, and not in `sitemap.xml`.

## Bot pages

The bot's picture (`images/stills/bot.webp`, and `bot-tall.webp` for the wide card) is a redrawn screen of the real bot. Its source is `tools/bot-card.html`; `node tools/pictures.mjs bot` takes both, and the link preview of `Sippurim.html` (`images/og/bot.png`). The round green picture in it (`tools/bot-avatar.svg`, the site's logo until December 2026) stays as long as the bot has it in Telegram. Don't replace it with a screenshot that shows an artist or cover art.

One stylesheet: **`assets/css/site.css`**, used by the five bot pages only. Dark monochrome, IBM Plex Sans / Space Grotesk / Inter from Google Fonts, pill buttons, `doc-nav` tabs, one breakpoint at 900px. No per-page inline styles.

## File map

```
.
├── index.html              # Home page
├── demo/dashboard.html     # Demo for the main offer
├── projects/               # One page per project, the list, and forwarding pages; written by tools/project-pages.mjs
├── sitemap.xml             # Written by the same script
├── share/                  # Older project links, kept working
├── Sippurim.html           # Bot overview, Russian content
├── Pricing.html            # Bot pricing, button opens the bot
├── Refund.html, Privacy.html, Terms.html   # Bot legal pages, bilingual
├── favicon.svg, .ico, .png # Green s from the logo
├── CNAME                   # sippurim.com → GitHub Pages
├── _config.yml             # Keeps CLAUDE.md and tools/ off the public site
├── .gitignore              # Only tools/node_modules/
├── tools/                  # Scripts, see Scripts below
├── assets/
│   ├── css/home.css, mockups.css   # Home page
│   ├── css/site.css                # Bot pages
│   ├── js/home.js, mockups/        # Home page
│   └── fonts/                      # Self-hosted fonts (all SIL Open Font License)
└── images/
    ├── logo.svg, logo-light.svg   # Logo for light and dark pages
    ├── roman.webp          # Photo in About
    ├── logos/              # Vendor logos (hero, systems strip) and former employers (About)
    ├── stills/, og/        # Project stills and preview images
    └── supplysignal/       # Real screens from the product's public demo
```

**Legacy files** (`assets/css/main.css`, the jQuery files in `assets/js/`, `assets/sass/`, `assets/webfonts/`, `images/banner.jpg`, `images/logo.png` (the old logo), `images/pic*.jpg`, `images/supplysignal-*.png`, and `README.txt` and `LICENSE.txt` of the old page template) are not referenced by any current page. Kept on disk in case external links or search-engine cached pages still reference them. Safe to remove if disk space ever matters, but no upside today.

## Scripts

All are in `tools/` and work on the files in this folder. `npm install` in `tools/` once gets `puppeteer-core`, which drives the Chrome installed on the computer (`CHROME_PATH` if it isn't found). `tools/node_modules/` is in `.gitignore`.

| Command | What it does |
|---|---|
| `python tools/hero-stack.py` | Draws the hero into `index.html` |
| `node tools/project-pages.mjs` | Writes the project pages, the list and `sitemap.xml` |
| `node tools/pictures.mjs project <id>`, `home`, `offer` or `bot` | Takes the stills and preview images again |
| `node tools/pictures.mjs scenes <id> <folder>` | Saves every scene of a project, to look at before showing it |
| `node tools/check.mjs` | Before a push: pop-ups, player, motion, project pages, forwarding, phone, every width |
| `python tools/check-copy.py` | Before a push, after text changes: lists wording that breaks the voice rules |
| `node tools/check-analytics.mjs` | After a change to the analytics block: one visit per page, the events. Nothing reaches the account |
| `node tools/check-live.mjs` | After a push: the live files match this folder, every page loads, the calendar opens. Books nothing |

Commit a retaken picture only if it looks different: the files change by a few bytes every time.

## Contact address

**`roman.shushin@gmail.com`** is the only address on the site: the header button on the bot pages, and bot support, refunds and data deletion in `Refund.html` and `Privacy.html` (both languages). It replaced `info@sippurim.com` on 2026-12-16; keep that mailbox working, because earlier bot customers may still write to it. The WhatsApp number is in two links in `index.html`, in the closing section and the footer, and the project pages copy both.

## Conventions

- **Russian content lives in `Sippurim.html`**. Marketing copy for the bot is RU only. Legal pages are bilingual EN above, `<hr>`, RU below – both must say the same thing.
- **Brand name "Sippurim"** is overloaded: it's both the umbrella brand and the bot product. Context disambiguates. The header brand text always links to `index.html`; the bot is "Sippurim Bot" or "Sippurim – Hebrew Learning Hub" when disambiguation is needed.
- **Homepage anchor links from subpages**: bot pages link back to homepage sections via `index.html#work`, `index.html#about`, `index.html#contact` – keep those IDs on the homepage sections (`#work` is Projects, `#contact` is the closing call to action).

## Deployment

```bash
git add <changed files>
git commit -m "..."
git push origin main
```

A push goes live at once, so run `node tools/check.mjs`, show the owner the change and ask before every commit and push. Afterwards run `node tools/check-live.mjs`; until the new version is out it says the files differ.

GitHub Pages redeploys automatically. Hard refresh (`Ctrl+Shift+R`) to bypass browser cache after a push. Font CDN (Google Fonts) caches aggressively across sessions; new font additions show up immediately for first-time visitors but take a few minutes for return visitors.

**Pre-push check**: `gh auth status` should show `rshushin` as Active. If `romansdata` is active, switch with `gh auth switch --user rshushin` – wrong account fails with "Repository not found" and the message doesn't make the cause obvious.

## Constraints

- No cookie banner and no newsletter. For analytics see Home page.
- Client projects are described anonymously. Client company names must not appear in any committed file, including this one. This repository is public.
