// Writes one readable page per project into projects/, the page with all of them (projects/index.html), and sitemap.xml.
// Run from the repo root after changing a project's texts, the header or the footer: node tools/project-pages.mjs
// The texts come from assets/js/mockups/<id>.js, so the page and the pop-up always say the same.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const SITE = 'https://sippurim.com';
const today = new Date().toLocaleDateString('sv-SE');

// id: file name, page title (under 60 characters), description (under 160), one-line summary (same as on the card)
const PAGES = {
  cpq: ['configuration-ai-assistant', 'Configuration AI assistant on SAP - Roman Shushin', 'An AI assistant that checks product choices against the configuration rules in SAP, suggests options that work and prepares the quote.', 'Sellers configure complex products by the company’s own rules.'],
  sales: ['sales-data-assistant', 'AI sales assistant on Power BI and ERP data - Roman Shushin', 'An AI assistant that answers plain questions from a company’s own ERP and Power BI sales data, and names the source of each answer.', 'Sales managers ask questions instead of waiting for reports.'],
  priority: ['priority-erp-data-warehouse', 'Priority ERP to a SQL data warehouse - Roman Shushin', 'Pipelines that copy data from many companies’ Priority ERP into one SQL warehouse, keep clients apart and check every load.', 'One pipeline feeds reports for many client companies.'],
  construction: ['construction-site-reports', 'AI construction site reports in Hebrew - Roman Shushin', 'A Hebrew AI tool for construction supervisors. It sorts site findings by floor and trade, tracks open issues and puts the report together.', 'Site visits turn into a report the same day.'],
  knowledge: ['netsuite-product-assistant', 'AI product assistant on NetSuite data - Roman Shushin', 'An AI assistant that reads NetSuite item records and product spec sheets, answers in plain words and shows the source document.', 'Sales and support answer product questions in seconds.'],
  supplysignal: ['supplysignal', 'SupplySignal: supplier risk alerts - Roman Shushin', 'SupplySignal watches world news and disaster feeds, matches each event to your suppliers and ranks the affected ones by impact.', 'Know which suppliers a world event hits before they call you.'],
  content: ['n8n-content-factory', 'AI content factory with n8n and Notion - Roman Shushin', 'Fourteen n8n workflows and two AI agents plan, write, illustrate and translate blog and social posts, with approval in Notion.', 'Blog and social posts, planned four weeks ahead in six languages.'],
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const home = readFileSync('index.html', 'utf8').replace(/\r\n/g, '\n');
const cut = (from, to) => { const i = home.indexOf(from), j = home.indexOf(to, i); if (i < 0 || j < 0) throw new Error('not found in index.html: ' + from); return home.slice(i, j + to.length); };
// parts shared with the home page, with links that work from a subfolder
const shared = (html) => html.replace(/href="#/g, 'href="/#').replace(/src="images\//g, 'src="/images/').replace(/ data-book="[^"]*"/g, '').replace(/ class="wrap rise"/g, ' class="wrap"');
const header = shared(cut('<header class="nav">', '</header>'));
const analytics = cut('  <!-- analytics:', '<!-- /analytics -->');
const footer = shared(cut('<footer>', '</footer>'));
const closing = shared(cut('<section id="contact" class="closing">', '</section>'));

const projects = {};
for (const id in PAGES) projects[id] = (await import(pathToFileURL(`assets/js/mockups/${id}.js`))).default;

const shell = ({ title, description, url, type, name, text, image, note, data, main }) => {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
${analytics}
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${url}" />
  <meta name="theme-color" content="#ffffff" />
  <link rel="icon" type="image/svg+xml" href="/images/mark.svg" />
  <meta property="og:type" content="${type}" />
  <meta property="og:site_name" content="Sippurim" />
  <meta property="og:url" content="${url}" />
  <meta property="og:title" content="${esc(name)}" />
  <meta property="og:description" content="${esc(text)}" />
  <meta property="og:image" content="${SITE}/images/og/${image}.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="preload" href="/assets/fonts/manrope-500.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="/assets/fonts/dmsans.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="/assets/css/home.css" />
  <script type="application/ld+json">
${JSON.stringify(data, null, 2)}
  </script>
</head>
<body>
<!-- Written by tools/project-pages.mjs. ${note} -->
<a class="skip" href="#main">Skip to content</a>

${header}

<main id="main">

${main}

${closing}

</main>

${footer}

</body>
</html>
`;
};


const page = (id) => {
  const [file, title, description, summary] = PAGES[id], p = projects[id], url = `${SITE}/projects/${file}.html`;
  const others = Object.keys(PAGES).filter((o) => o !== id);
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Article', headline: p.title, description, url, image: `${SITE}/images/og/${id}.png`, inLanguage: 'en', about: p.label.split(' · ').slice(0, 2), author: { '@type': 'Person', '@id': `${SITE}/#roman`, name: 'Roman Shushin', url: `${SITE}/#about` }, isPartOf: { '@id': `${SITE}/#website` } },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Projects', item: `${SITE}/projects/` }, { '@type': 'ListItem', position: 2, name: p.title, item: url }] },
    ],
  };
  return shell({
    title, description, url, type: 'article', name: p.title, text: summary, image: id, data,
    note: `Change the texts there or in assets/js/mockups/${id}.js.`,
    main: `<article class="page">
  <div class="wrap">
    <p class="mono"><a href="/projects/">Projects</a> / ${esc(p.label)}</p>
    <h1>${esc(p.title)}</h1>
    <p class="lead">${esc(summary)}</p>
    <div class="page-body">
      <div class="page-facts">
        <h2>The situation</h2>
        <p>${esc(p.situation)}</p>
        <h2>What I built</h2>
        <p>${esc(p.built)}</p>
        <h2>What changed</h2>
        <p>${esc(p.changed)}</p>
        <h2>Stack</h2>
        <p>${esc(p.stack)}</p>${p.link ? `\n        <p><a class="link" href="${p.link[0]}" target="_blank" rel="noopener">${esc(p.link[1])}</a></p>` : ''}
      </div>
      <div>
        <a class="page-still" href="/#project-${id}">
          <img src="/images/stills/${id}.webp" width="840" height="600" alt="${esc(p.real ? `${p.title}: supplier list, world map and threats, from the public demo.` : `${p.title}: a screen from the animation, with invented data.`)}" />
          <span class="btn">${p.real ? 'Play the walk-through' : 'Play the animation'}</span>
        </a>
        <h2>How it works, step by step</h2>
        <ol>
${p.scenes.map((s) => `          <li>${esc(s.say)}</li>`).join('\n')}
        </ol>
        <p class="page-note">${p.real ? 'These are real screens from the public demo. The suppliers are well-known companies used as examples. Events and scores are sample data. Map images: Esri, Maxar, Earthstar Geographics.' : 'This is a real project. The names, figures and screens in the animation are invented.'}</p>
      </div>
    </div>
  </div>
</article>

<section class="page-more">
  <div class="wrap">
    <h2>More projects</h2>
    <ul>
${others.map((o) => `      <li><a href="/projects/${PAGES[o][0]}.html"><b>${esc(projects[o].title)}</b><span>${esc(PAGES[o][3])}</span></a></li>`).join('\n')}
    </ul>
  </div>
</section>`,
  });
};

// all projects on one page; the home page shows only the best four
const tag = (label) => (label.includes('my own product') ? ' <small>my own product</small>' : '');
const result = (id) => (projects[id].result ? `\n        <p class="result"><b>${esc(projects[id].result[0])}</b> ${esc(projects[id].result[1])}</p>` : '');
const card = (id) => `      <li><a class="card" href="/projects/${PAGES[id][0]}.html">
        <img src="/images/stills/${id}.webp" alt="" width="840" height="600" loading="lazy" />
        <span class="mono">${esc(projects[id].label.replace(' · my own product', ''))}</span>
        <h2>${esc(projects[id].title)}${tag(projects[id].label)}</h2>
        <p>${esc(PAGES[id][3])}</p>${result(id)}
        <span class="more">Read about it</span>
      </a></li>`;
const LIST = ['AI projects on SAP, NetSuite and Priority - Roman Shushin', 'Eight projects by Roman Shushin: quoting on SAP, answers from NetSuite and Power BI data, a Priority ERP warehouse, Hebrew site reports and supplier alerts.'];
const list = () => shell({
  title: LIST[0], description: LIST[1], url: `${SITE}/projects/`, type: 'website', name: 'Projects by Roman Shushin', text: 'AI on the data a company already has.', image: 'home',
  note: 'Change the texts there.',
  data: {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Projects', url: `${SITE}/projects/`, description: LIST[1], isPartOf: { '@id': `${SITE}/#website` },
    mainEntity: { '@type': 'ItemList', itemListElement: Object.keys(PAGES).map((id, i) => ({ '@type': 'ListItem', position: i + 1, name: projects[id].title, url: `${SITE}/projects/${PAGES[id][0]}.html` })) },
  },
  main: `<section class="page">
  <div class="wrap">
    <p class="mono"><a href="/">Home</a> / Projects</p>
    <h1>Projects</h1>
    <p class="lead">AI on the data a company already has. Each page says what the problem was, what I built and what changed.</p>
    <ul class="cards">
${Object.keys(PAGES).map(card).join('\n')}
      <li class="wide"><a class="card" href="/Sippurim.html">
        <picture>
          <source media="(min-width: 1081px)" srcset="/images/stills/bot-tall.webp" width="720" height="900" />
          <img src="/images/stills/bot.webp" alt="" width="840" height="600" loading="lazy" />
        </picture>
        <span class="mono">Language learning · Telegram</span>
        <h2>Sippurim Bot <small>my own product</small></h2>
        <p>Learn Hebrew from 350 Israeli songs, with side-by-side texts, a dictionary and audio.</p>
        <span class="more">See the bot</span>
      </a></li>
    </ul>
  </div>
</section>`,
});

// a page keeps its date in the sitemap until its content changes
const oldMap = existsSync('sitemap.xml') ? readFileSync('sitemap.xml', 'utf8') : '';
const dates = Object.fromEntries([...oldMap.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)/g)].map((m) => [m[1], m[2]]));
mkdirSync('projects', { recursive: true });
const write = (path, url, html) => {
  const before = existsSync(path) ? readFileSync(path, 'utf8').replace(/\r\n/g, '\n') : '';
  if (before !== html) { writeFileSync(path, html); dates[url] = today; console.log('written', path); }
};
for (const [title, description] of [LIST, ...Object.values(PAGES).map((p) => p.slice(1))]) {
  if (title.length > 60 || description.length > 160) throw new Error(`${title}: title ${title.length}, description ${description.length}`);
}
for (const id in PAGES) {
  const [file, , , summary] = PAGES[id];
  if (home.includes(`data-project="${id}"`) && !(home.includes(`<p>${summary}</p>${result(id)}`) && home.includes(`href="projects/${file}.html"`))) throw new Error(`${id}: the card in index.html does not match`);
  write(`projects/${file}.html`, `${SITE}/projects/${file}.html`, page(id));
}
write('projects/index.html', `${SITE}/projects/`, list());
// old addresses of renamed pages: a small page that forwards to the new one, kept out of the sitemap
const MOVED = { 'sap-cpq-assistant': 'cpq' };
for (const [old, id] of Object.entries(MOVED)) {
  const to = `/projects/${PAGES[id][0]}.html`;
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${esc(projects[id].title)} - Roman Shushin</title>
  <meta name="robots" content="noindex" />
  <link rel="canonical" href="${SITE}${to}" />
  <meta http-equiv="refresh" content="0; url=${to}" />
  <script>location.replace('${to}' + location.hash);</script>
</head>
<body>
<!-- Written by tools/project-pages.mjs: this page moved. -->
<p><a href="${to}">${esc(projects[id].title)}</a></p>
</body>
</html>
`;
  const path = `projects/${old}.html`;
  if ((existsSync(path) ? readFileSync(path, 'utf8').replace(/\r\n/g, '\n') : '') !== html) { writeFileSync(path, html); console.log('written', path); }
}
const urls = ['/', '/projects/', ...Object.values(PAGES).map(([f]) => `/projects/${f}.html`), '/Sippurim.html', '/Pricing.html', '/Refund.html', '/Privacy.html', '/Terms.html'];
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${dates[SITE + u] || today}</lastmod></url>`).join('\n')}
</urlset>
`);
console.log('sitemap:', urls.length, 'pages');
