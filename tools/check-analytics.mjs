// Checks Google Analytics: one visit per page, the five events' names, and silence from a local preview.
// The files are served as https://sippurim.com inside the test browser. Google's script loads for real, but every
// message it tries to send is written down and stopped, so nothing reaches the account. Run: node tools/check-analytics.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { ROOT, TYPES, checker, fileFor, launch, serve, wait } from './browser.mjs';

const { ok, end } = checker(), browser = await launch();
const ID = readFileSync(join(ROOT, 'index.html'), 'utf8').match(/G-[A-Z0-9]{8,}/)[0];
const open = async (url) => {
  const page = await (await browser.createBrowserContext()).newPage();
  page.sent = []; page.problems = [];
  page.on('pageerror', (e) => page.problems.push(e.message));
  await page.setViewport({ width: 1440, height: 900 });
  await page.setRequestInterception(true);
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.hostname === 'sippurim.com') {
      const file = fileFor(u.pathname);
      return file ? r.respond({ status: 200, contentType: TYPES[extname(file)] || 'application/octet-stream', body: readFileSync(file) }) : r.respond({ status: 404, body: '' });
    }
    if (u.pathname.endsWith('/collect')) {
      const names = [u.searchParams.get('en'), ...(r.postData() || '').split('\n').map((l) => new URLSearchParams(l).get('en'))].filter(Boolean);
      page.sent.push(...names.map((name) => ({ name, id: u.searchParams.get('tid'), from: u.searchParams.get('dl') || '' })));
      return r.respond({ status: 204, headers: { 'access-control-allow-origin': 'https://sippurim.com', 'access-control-allow-credentials': 'true' } });
    }
    if (/cal\.com|wa\.me/.test(u.hostname)) return r.abort();
    r.continue();
  });
  await page.goto(url, { waitUntil: 'load' });
  await wait(3500);
  return page;
};

// pages that forward (no tag on purpose) are left out
const own = readdirSync(join(ROOT, 'projects')).filter((f) => !readFileSync(join(ROOT, 'projects', f), 'utf8').includes('http-equiv="refresh"'));
for (const path of ['/', '/Sippurim.html', '/Pricing.html', '/Refund.html', '/Privacy.html', '/Terms.html', '/demo/dashboard.html', ...own.map((f) => '/projects/' + f)]) {
  const page = await open('https://sippurim.com' + path);
  ok(`one visit: ${path}`, page.sent.filter((s) => s.name === 'page_view').length === 1 && page.sent.every((s) => s.id === ID) && !page.problems.length, page.problems.join(' | '));
  if (path === '/') {
    await page.click('#work .card');
    await wait(1500);
    await page.evaluate(() => {
      document.querySelector('#project-close').click();
      document.querySelectorAll('[data-book], a[href*="wa.me/"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
      document.querySelector('[data-book="hero"]').click();
      document.querySelector('a[href*="wa.me/"]').click();
      document.querySelector('a.demo').click();
    });
    await wait(8000);
    for (const name of ['project_open', 'booking_click', 'whatsapp_click', 'demo_open']) ok(`event ${name}`, page.sent.some((s) => s.name === name));
    ok('the demo inside the page adds no visit', !page.sent.some((s) => s.from.includes('/demo/')));
  }
  await page.close();
}

const site = await serve(), page = await browser.newPage();
let sent = 0;
await page.setRequestInterception(true);
page.on('request', (r) => { if (new URL(r.url()).pathname.endsWith('/collect')) { sent++; return r.abort(); } r.continue(); });
await page.goto(site.base + '/');
await wait(3500);
ok('a local preview sends nothing', sent === 0);
await browser.close();
site.close();
end();
