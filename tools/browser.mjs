// Shared by the picture and check scripts: a small local server for the site and a hidden Chrome.
// Uses the Chrome installed on the computer. If it is not found, set CHROME_PATH to the program file.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import puppeteer from 'puppeteer-core';

export const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
export const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.xml': 'text/xml' };
export const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

// the file behind an address, or null; never outside the repo
export const fileFor = (pathname) => {
  let p = decodeURIComponent(pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = join(ROOT, p);
  return file.startsWith(ROOT + sep) && existsSync(file) && statSync(file).isFile() ? file : null;
};

export const serve = async () => {
  const server = createServer((req, res) => {
    const file = fileFor(req.url.split('?')[0]);
    if (!file) { res.writeHead(404); return res.end(); }
    const type = TYPES[extname(file)] || 'application/octet-stream';
    const headers = { 'content-type': type };
    let body = readFileSync(file);
    if (/text|svg|xml/.test(type)) { body = gzipSync(body); headers['content-encoding'] = 'gzip'; }
    res.writeHead(200, headers);
    res.end(body);
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  return { base: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
};

export const launch = () => puppeteer.launch({ headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }) });

// A page that loads only from the local server, so nothing reaches Google Analytics. calm: reduced motion.
export const openPage = async (browser, base, { w = 1440, h = 900, dpr = 1, calm = false, touch = false } = {}) => {
  const page = await browser.newPage();
  page.problems = [];
  if (calm) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.setRequestInterception(true);
  page.on('request', (r) => (r.url().startsWith(base) || r.url().startsWith('data:') ? r.continue() : r.abort()));
  page.on('pageerror', (e) => page.problems.push(e.message));
  page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('/favicon.ico')) page.problems.push(`${r.status()} ${r.url()}`); });
  await page.setViewport({ width: w, height: h, deviceScaleFactor: dpr, hasTouch: touch, isMobile: touch });
  return page;
};

// { cpq: 'configuration-ai-assistant', ... } as written in home.js
export const projects = () => {
  const block = readFileSync(join(ROOT, 'assets/js/home.js'), 'utf8').match(/const PROJECTS = \{([\s\S]*?)\};/)[1];
  return Object.fromEntries([...block.matchAll(/(\w+): '([^']+)'/g)].map((m) => [m[1], m[2]]));
};

// prints one line per check and ends with an error code if one failed
export const checker = () => {
  let failed = 0;
  return {
    ok: (name, good, note = '') => { if (!good) failed++; console.log(good ? 'ok  ' : 'FAIL', name, note); },
    end: () => { console.log(failed ? `${failed} FAILED` : 'all passed'); process.exitCode = failed ? 1 : 0; },
  };
};
