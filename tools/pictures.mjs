// Takes the site's pictures from the site itself. Needs "npm install" in tools/ once.
//   node tools/pictures.mjs project <id>...       card still and link preview of a project (cpq, construction, ...)
//   node tools/pictures.mjs home                  link preview of the home page: headline and hero drawing
//   node tools/pictures.mjs offer                 the two cover pictures of the demo in #offer
//   node tools/pictures.mjs bot                   the two bot pictures, from tools/bot-card.html, and the link preview of Sippurim.html
//   node tools/pictures.mjs scenes <id> <folder>  every scene, wide and phone, to look at before publishing
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, launch, openPage, projects, serve, wait } from './browser.mjs';

// The still is the end of the last scene, except here (counted from 0).
const STILL_SCENE = { construction: 0, supplysignal: 0 };

const [command, ...args] = process.argv.slice(2);
const files = projects();
const COMMANDS = ['project', 'home', 'offer', 'bot', 'scenes'];
const ids = command === 'project' ? args : command === 'scenes' ? args.slice(0, 1) : [];
const unknown = ids.filter((id) => !Object.hasOwn(files, id));
if (!COMMANDS.includes(command) || unknown.length || (ids.length === 0 && /project|scenes/.test(command)) || (command === 'scenes' && !args[1])) {
  console.error(`Use: node tools/pictures.mjs ${COMMANDS.join(' | ')}. Projects: ${Object.keys(files).join(', ')}`);
  process.exit(1);
}

const site = await serve(), browser = await launch();
const save = async (target, path, options = {}) => { await target.screenshot({ path: join(ROOT, path), ...(path.endsWith('.webp') && { type: 'webp', quality: 88 }), ...options }); console.log('saved', path); };
const loaded = (page) => page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].filter((i) => i.loading !== 'lazy').map((i) => i.decode().catch(() => 0))); });   // a lazy picture off screen never loads

const openProject = async (id, w, dpr) => {
  const page = await openPage(browser, site.base, { w, calm: true, dpr });
  await page.goto(`${site.base}/#project-${id}`);
  await page.waitForSelector('.mk-dot');
  await loaded(page);
  await wait(250);
  return page;
};
const showScene = (page, n) => page.evaluate((i) => [...document.querySelectorAll('.mk-dot')].at(i).click(), n);

const FRAME = `html { scrollbar-gutter: auto !important; } body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #fff; }
  .lg { position: absolute; left: 72px; top: 50px; } .g { position: absolute; inset: 0; }`;
const LOGO = '<img class="lg" src="/images/logo.svg" width="203" height="60">';

// a link preview: logo, label, title and sentence on the left, the still on the right
const preview = async (id, { label, title, text, css = '' }) => {
  const page = await openPage(browser, site.base, { w: 1200, h: 630, calm: true });
  await page.goto(site.base + '/projects/');
  await page.evaluate((frame, logo, id, label, title, text, css) => {
    document.body.innerHTML = `<style>${frame}
      .g { background: linear-gradient(90deg, var(--rule) 1px, transparent 1px) 40px 0 / 112px 112px, linear-gradient(var(--rule) 1px, transparent 1px) 0 40px / 112px 112px; opacity: .7; }
      .tx { position: absolute; left: 72px; top: 190px; width: 480px; } .tx h1 { margin: 0; font-size: 54px; line-height: 1.08; } .tx .mono { margin-bottom: 16px; font-size: 16px; }
      .tx p:last-child { margin-top: 20px; color: var(--soft); font-size: 25px; line-height: 1.4; }
      .im { position: absolute; left: 600px; top: 72px; width: 680px; border: 1px solid var(--line); border-radius: 14px; box-shadow: 0 30px 60px -30px rgba(15, 23, 42, .35); } ${css}</style>
      <div class="g"></div>${logo}<div class="tx"><p class="mono"></p><h1></h1><p></p></div><img class="im" src="/images/stills/${id}.webp">`;
    const [a, b] = document.querySelectorAll('.tx p');
    a.textContent = label; document.querySelector('.tx h1').textContent = title; b.textContent = text;
  }, FRAME, LOGO, id, label, title, text, css);
  await loaded(page);
  await wait(150);
  await save(page, `images/og/${id}.png`);
  await page.close();
};

if (command === 'project') {
  for (const id of ids) {
    let page = await openProject(id, 1440, 1.5);
    await page.addStyleTag({ content: '.mk-view { border: 0 !important; border-radius: 0 !important; }' });
    await showScene(page, STILL_SCENE[id] ?? -1);
    await wait(250);
    await save(await page.$('.mk-view'), `images/stills/${id}.webp`);
    await page.close();

    page = await openPage(browser, site.base, { calm: true });
    await page.goto(`${site.base}/projects/${files[id]}.html`);
    const texts = await page.evaluate(() => ({
      label: document.querySelector('.page p.mono').lastChild.textContent.replace(/^\s*\/\s*/, '').replace(' · my own product', ''),
      title: document.querySelector('.page h1').textContent, text: document.querySelector('.page .lead').textContent,
    }));
    await page.close();
    await preview(id, texts);
  }
}

if (command === 'home') {
  const page = await openPage(browser, site.base, { w: 1200, h: 630, calm: true });
  await page.goto(site.base + '/');
  await wait(300);
  await page.evaluate((frame, logo) => {
    const em = document.querySelector('.hero h1 em'), second = em.textContent.trim();
    em.remove();
    const first = document.querySelector('.hero h1').textContent.trim(), drawing = document.querySelector('.stack').outerHTML;
    const grid = getComputedStyle(document.querySelector('.hero'), '::before').backgroundImage;
    document.body.innerHTML = `<style>${frame}
      .g { background: ${grid} 50% 0; mask: radial-gradient(80% 90% at 100% 0, #000 25%, transparent); }
      h1 { position: absolute; left: 72px; top: 178px; width: 500px; font-size: 66px; line-height: 1.08; }
      .stack { position: absolute !important; left: 632px; top: 14px; width: 518px !important; max-width: none !important; margin: 0 !important; }</style>
      <div class="g"></div>${logo}<h1>${first} <em>${second}</em></h1>${drawing}`;
  }, FRAME, LOGO);
  await loaded(page);
  await wait(200);
  await save(page, 'images/og/home.png');
}

if (command === 'offer') {
  for (const [name, w, h, dpr, clip] of [['dashboard', 1120, 700, 1.5], ['dashboard-phone', 360, 640, 2, { x: 0, y: 12, width: 360, height: 600 }]]) {
    const page = await openPage(browser, site.base, { w, h, dpr });
    await page.goto(site.base + '/demo/dashboard.html');
    await loaded(page);
    await wait(800);
    await page.evaluate(() => dispatchEvent(new CustomEvent('filmframe', { detail: 20.8 })));   // the film at 20.8 seconds
    await wait(150);
    await save(page, `images/stills/${name}.webp`, { quality: 86, ...(clip && { clip }) });
    await page.close();
  }
}

if (command === 'bot') {
  for (const [name, query, w, h, dpr] of [['bot', '', 560, 400, 1.5], ['bot-tall', '?tall', 400, 500, 1.8]]) {
    const page = await openPage(browser, site.base, { w, h, dpr, calm: true });
    await page.goto(site.base + '/tools/bot-card.html' + query);
    await loaded(page);
    await wait(300);
    await save(page, `images/stills/${name}.webp`, { quality: 90 });
    await page.close();
  }
  const page = await openPage(browser, site.base);
  await page.goto(site.base + '/Sippurim.html');
  const meta = (name) => page.$eval(`meta[property="og:${name}"]`, (m) => m.content);
  const texts = { label: 'Telegram', title: await meta('title'), text: (await meta('description')).replace(' в Telegram', ''), css: '.im { top: 115px; width: 560px; }' };   // the whole bot screen
  await page.close();
  await preview('bot', texts);
}

if (command === 'scenes') {
  mkdirSync(args[1], { recursive: true });
  for (const [size, w] of [['wide', 1440], ['phone', 375]]) {
    const page = await openProject(ids[0], w, 1.5), n = await page.$$eval('.mk-dot', (d) => d.length);
    for (let i = 0; i < n; i++) { await showScene(page, i); await wait(80); await (await page.$('.mk-view')).screenshot({ path: join(args[1], `${ids[0]}-${size}-${i + 1}.png`) }); }
    console.log('saved', n, size, 'scenes in', args[1]);
    await page.close();
  }
}

await browser.close();
site.close();
