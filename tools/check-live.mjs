// Checks sippurim.com after a push: every page and picture is the one in this folder, loads well and fits the screen.
// Google Analytics is blocked, so nothing is counted, and nothing is booked. Run: node tools/check-live.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, checker, launch, projects, wait } from './browser.mjs';

const SITE = 'https://sippurim.com', { ok, end } = checker(), files = projects(), browser = await launch(), fresh = () => '?v=' + Date.now();
const list = (folder, pattern) => readdirSync(join(ROOT, folder)).filter((f) => pattern.test(f)).map((f) => `${folder}/${f}`);

// 1. the same files
const text = (b) => b.toString('utf8').replace(/\r\n/g, '\n');
const all = [...list('.', /\.html$|^favicon\./), 'sitemap.xml', 'robots.txt', ...list('projects', /\.html$/), ...list('share', /\.html$/), 'demo/dashboard.html', ...list('assets/css', /^(home|mockups|site)\.css$/),
  'assets/js/home.js', ...list('assets/js/mockups', /\.js$/), ...list('images', /^logo/), ...list('images/logos', /./), ...list('images/stills', /./), ...list('images/og', /./)].map((f) => f.replace(/^\.\//, ''));
const differ = [];
for (const f of all) {
  const res = await fetch(`${SITE}/${f}${fresh()}`), live = Buffer.from(await res.arrayBuffer()), local = readFileSync(join(ROOT, f));
  if (!res.ok || !(/\.(html|xml|txt|css|js|svg)$/.test(f) ? text(live) === text(local) : live.equals(local))) differ.push(`${f} (${res.status})`);
}
ok(`${all.length} files are the same as here`, !differ.length, differ.join(', '));
for (const f of ['CLAUDE.md', 'tools/check.mjs']) ok(`${f} is not on the site`, (await fetch(`${SITE}/${f}`)).status === 404);

// 2. the pages load
const open = async (path, w) => {
  const page = await browser.newPage();
  page.problems = [];
  page.on('pageerror', (e) => page.problems.push(e.message));
  page.on('response', (r) => { if (r.status() >= 400) page.problems.push(`${r.status()} ${r.url()}`); });
  const cdp = await page.createCDPSession();
  await cdp.send('Network.enable');
  await cdp.send('Network.setBlockedURLs', { urls: ['*googletagmanager.com*', '*google-analytics.com*'] });
  await page.setViewport({ width: w, height: 900 });
  await page.goto(SITE + path, { waitUntil: 'load', timeout: 60000 });
  return page;
};
for (const path of ['/', '/projects/', ...Object.values(files).map((f) => `/projects/${f}.html`), '/Sippurim.html', '/Pricing.html', '/Refund.html', '/Privacy.html', '/Terms.html']) for (const w of [1440, 375]) {
  const page = await open(path, w);
  const r = await page.evaluate(async () => {
    const pictures = [...document.images];
    pictures.forEach((i) => { i.loading = 'eager'; });
    await Promise.all(pictures.map((i) => i.decode().catch(() => 0)));
    return { over: document.documentElement.scrollWidth - document.documentElement.clientWidth, broken: pictures.filter((i) => !i.naturalWidth).length };
  });
  ok(`${path} at ${w}`, r.over <= 0 && !r.broken && !page.problems.length, [r.over > 0 && 'scrolls sideways', r.broken && `${r.broken} broken pictures`, ...page.problems].filter(Boolean).join(' | '));
  await page.close();
}

// 3. an animation and the calendar open
let page = await open('/', 1440);
await page.click('#work .card');
ok('a project opens', await page.waitForSelector('#project[open] .mk-dot', { timeout: 20000 }).then(() => true, () => false));
await page.close();
page = await open('/', 1440);
const calendar = await page.$eval('[data-book="hero"]', (a) => { a.removeAttribute('target'); return a.href; });
await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 60000 }).catch(() => 0), page.click('[data-book="hero"]')]);
await wait(2500);
ok('the booking button opens the calendar', page.url().startsWith(calendar) && /30 ?m/i.test(await page.evaluate(() => document.body.innerText)), page.url());

await browser.close();
end();
