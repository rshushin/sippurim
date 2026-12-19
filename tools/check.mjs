// Checks how the site behaves, on the files in this folder. Run before every push: node tools/check.mjs
// Takes about a minute. Needs "npm install" in tools/ once.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, checker, fileFor, launch, openPage, projects, serve, wait } from './browser.mjs';

const { ok, end } = checker(), files = projects(), site = await serve(), browser = await launch(), base = site.base;
const open = async (path, options) => { const page = await openPage(browser, base, options); await page.goto(base + path, { waitUntil: 'load' }); return page; };
const state = (page) => page.evaluate(() => ({
  open: document.querySelector('#project').open, title: document.querySelector('#project-title').textContent, hash: location.hash,
  button: document.querySelector('.mk-btn')?.textContent, dot: [...document.querySelectorAll('.mk-dot')].findIndex((d) => d.hasAttribute('aria-current')),
  focus: document.activeElement?.dataset.project,
}));
const ready = (page) => page.waitForSelector('#project[open] .mk-dot');
const clickDot = (page, i) => page.evaluate((n) => document.querySelectorAll('.mk-dot')[n].click(), i);

// opening and closing a project
let page = await openPage(browser, base);
const asked = [];
page.on('request', (r) => asked.push(r.url()));
await page.goto(base + '/');
await wait(500);
ok('no animation code before a click', !asked.some((u) => u.includes('mockups')));
const cards = await page.$$eval('#work .card[data-project]', (a) => a.map((c) => c.dataset.project));
ok('four cards, all known projects', cards.length === 4 && cards.every((id) => files[id]), cards.join(', '));
for (const id of cards) {
  await page.click(`.card[data-project="${id}"]`);
  await ready(page);
  const a = await state(page);
  await page.keyboard.press('Escape');
  await wait(80);
  const c = await state(page);
  ok(`card ${id} opens, Escape closes, focus returns`, a.open && a.hash === '#project-' + id && a.button === 'Pause' && !c.open && c.hash === '' && c.focus === id);
}
const openFirst = async () => { await page.click('#work .card'); await ready(page); };
await openFirst(); await page.click('#project-close'); await wait(80); ok('X closes', !(await state(page)).open);
await openFirst(); await page.mouse.click(40, 450); await wait(80); ok('a click outside closes', !(await state(page)).open);
await openFirst(); await page.mouse.click(720, 760); ok('a click inside stays', (await state(page)).open);
await page.goBack(); await wait(100); ok('the back button closes', !(await state(page)).open);

// the player
await page.evaluate(() => { location.hash = '#project-sales'; });
await ready(page);
const before = (await state(page)).title;
await page.evaluate(() => { location.hash = '#project-priority'; });
await wait(300);
ok('from one project to another', (await state(page)).title !== before);
const frame = () => page.$eval('.mk-stage', (e) => e.textContent + [...e.querySelectorAll('[style]')].map((x) => x.getAttribute('style')).join());
await wait(1500);
await page.click('.mk-btn');
const held = await frame(); await wait(400);
ok('pause holds the frame', held === await frame() && (await state(page)).button === 'Play');
await page.click('.mk-btn'); await wait(300);
ok('play goes on', held !== await frame());
await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
const hidden = await frame(); await wait(400);
const stillHidden = await frame();
await page.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
await wait(300);
ok('a hidden tab pauses, then goes on', hidden === stillHidden && hidden !== await frame());
await clickDot(page, 3); await wait(60);
ok('a dot jumps to its scene', (await state(page)).dot === 3);
let looped = false;
for (const from = Date.now(); !looped && Date.now() - from < 20000;) { looped = (await state(page)).dot === 0; await wait(100); }
ok('starts again after the end', looped);
await clickDot(page, 2); await page.evaluate(() => document.querySelectorAll('.mk-btn')[1].click()); await wait(50);
ok('replay starts over', (await state(page)).dot === 0);
await page.close();

// motion, booking, address
page = await open('/');
const moving = () => page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
const early = await moving(); await wait(5200);
ok('the top moves at first and is still after five seconds', early > 0 && await moving() === 0);
for (const section of ['#work', '#offer', '#reviews', '#about', '#how', '#contact']) { await page.evaluate((s) => document.querySelector(s).scrollIntoView({ behavior: 'instant' }), section); await wait(300); }
await wait(5200);
ok('the rest is still after five seconds', await moving() === 0);
const booking = await page.$$eval('[data-book]', (a) => a.map((x) => x.href));
ok('three booking buttons, one calendar', booking.length === 3 && new Set(booking).size === 1 && booking[0].startsWith('https://cal.com/'), booking[0]);
await page.close();
const html = (path) => readFileSync(join(ROOT, path), 'utf8');
for (const path of ['index.html', 'projects/index.html', ...Object.values(files).map((f) => `projects/${f}.html`)]) if (/[\w.]+@[\w-]+\.\w+/.test(html(path).replace(/"@\w+"/g, ''))) ok(`no email address in ${path}`, false);
for (const m of html('index.html').matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { let fine = true; try { JSON.parse(m[1]); } catch { fine = false; } ok('the page data for search engines can be read', fine); }

// every project: direct link, reduced motion, its own page
for (const id of Object.keys(files)) {
  page = await open(`/#project-${id}`, { calm: true });
  await ready(page);
  const a = await state(page), captions = await page.evaluate(() => [...document.querySelectorAll('.mk-dot')].map((d) => { d.click(); return document.querySelector('.mk-caption').textContent; }));
  ok(`${id}: direct link, waits with reduced motion, a caption per scene`, a.button === 'Play' && new Set(captions).size === captions.length && !page.problems.length, page.problems.join(' | '));
  ok(`${id}: has its own page`, !!fileFor(`/projects/${files[id]}.html`));
  await page.close();
}
for (const url of [...html('sitemap.xml').matchAll(/<loc>https:\/\/sippurim\.com([^<]*)</g)].map((m) => m[1])) if (!fileFor(url)) ok(`in the sitemap but missing: ${url}`, false);
for (const [old, id] of [...html('tools/project-pages.mjs').match(/const MOVED = \{([^}]*)\}/)[1].matchAll(/'([^']+)': '(\w+)'/g)].map((m) => m.slice(1))) {
  page = await open(`/projects/${old}.html`);
  await page.waitForFunction((to) => location.pathname === to, { timeout: 5000 }, `/projects/${files[id]}.html`).then(() => ok(`old address ${old} forwards`, true), () => ok(`old address ${old} forwards`, false));
  await page.close();
}
page = await open('/share/cpq.html'); await ready(page);
ok('a share page opens its project', (await state(page)).hash === '#project-cpq');
await page.close();

// phone
page = await open('/#project-construction', { w: 375, h: 740, touch: true });
await ready(page); await wait(600);
const box = await page.evaluate(() => { const d = document.querySelector('#project'), r = d.getBoundingClientRect(); return [r.x, r.y, r.width, r.height, d.scrollWidth - d.clientWidth].join(); });
ok('phone: a project fills the screen', box === '0,0,375,740,0', box);
const cdp = await page.createCDPSession(), touch = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 180, y }] });
const swipe = async (to) => { await touch('touchStart', 60); for (let y = 80; y <= to; y += 20) await touch('touchMove', y); await touch('touchEnd'); await wait(100); };
await swipe(120); ok('phone: a short swipe stays', (await state(page)).open);
await swipe(300); ok('phone: a swipe down closes', !(await state(page)).open);
await page.click('.menu summary'); await wait(100); await page.click('.menu nav a[href="#work"]'); await wait(1600);
ok('phone: the menu goes to Projects and closes', await page.evaluate(() => !document.querySelector('.menu').open && Math.abs(document.querySelector('#work').getBoundingClientRect().top) < 140));
await page.close();

// every width, and the links from the bot pages
for (const w of [320, 375, 414, 768, 1024, 1280, 1920]) for (const path of ['/', '/projects/']) {
  page = await open(path, { w, h: 800, calm: true });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok(`no sideways scroll: ${path} at ${w}`, over <= 0 && !page.problems.length, page.problems.join(' | '));
  await page.close();
}
for (const id of ['work', 'about', 'contact']) {
  page = await open(`/index.html#${id}`); await wait(400);
  ok(`the bot pages' link to #${id} works`, await page.evaluate((i) => !!document.getElementById(i) && scrollY > 500, id));
  await page.close();
}

await browser.close();
site.close();
end();
